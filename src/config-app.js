import {
  ABILITY_IDS, DEFAULT_RULES, EVENT_KEYS, STATUS_IDS, TIER_KEYS,
  clean, formatTags, normalizeRules, parseTags, tierKey
} from './logic.js';

const { ApplicationV2, HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;
const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

export function createConfigAppClass({ ID, TABLE_KEYS, t, getRules, getLang, getTable, createDefaultTables, exportTablesBundle, importTablesBundle }) {
  return class WsmConfigApp extends HandlebarsApplicationMixin(ApplicationV2) {
    static DEFAULT_OPTIONS = {
      id: `${ID}-config`,
      tag: 'form',
      classes: [ID, 'wsm-config-window'],
      window: { title: 'WSM.ConfigTitle', icon: 'fa-solid fa-sliders', resizable: true },
      position: { width: 720, height: 640 },
      form: { handler: WsmConfigApp.#onSave, submitOnChange: false, closeOnSubmit: false },
      actions: {
        switchTab: WsmConfigApp.#onSwitchTab,
        recreate: WsmConfigApp.#onRecreate,
        openWebEditor: WsmConfigApp.#onOpenWebEditor,
        editTable: WsmConfigApp.#onEditTable,
        openSheet: WsmConfigApp.#onOpenSheet,
        addRow: WsmConfigApp.#onAddRow,
        deleteRow: WsmConfigApp.#onDeleteRow,
        saveTable: WsmConfigApp.#onSaveTable,
        resetDefaults: WsmConfigApp.#onResetDefaults,
        copyJson: WsmConfigApp.#onCopyJson,
        pasteJson: WsmConfigApp.#onPasteJson,
        exportConfig: WsmConfigApp.#onExportConfig,
        importConfig: WsmConfigApp.#onImportConfig
      }
    };

    static PARTS = {
      main: { template: `modules/${ID}/templates/config.hbs`, root: true }
    };

    activeTab = 'wounds';
    selectedTableUuid = '';
    draftRules = null;
    draftTables = null;
    draftEditor = null;
    defaultLang = null;

    #lang() {
      return this.defaultLang ?? getLang();
    }

    #eventLevelOptions(current) {
      return [
        { value: -1, label: t('Disabled'), selected: current === -1 },
        ...EVENT_KEYS.map((k, i) => ({ value: i, label: t(`Event.${k}`), selected: current === i }))
      ];
    }

    #loadEditorFromTable(uuid) {
      const tb = uuid ? fromUuidSync(uuid) : null;
      if (!tb) return null;
      const rows = [...tb.results].sort((a, b) => (b.range?.[0] ?? 0) - (a.range?.[0] ?? 0)).map(r => {
        const tags = parseTags(r.description);
        const dur = tags.duration ? `${tags.duration.formula} ${tags.duration.unit}` : '';
        const sub = tags.table ? `${tags.table.key}${tags.table.formula ? ` ${tags.table.formula}` : ''}` : '';
        return {
          id: r.id,
          lo: r.range?.[0] ?? 1,
          hi: r.range?.[1] ?? 1,
          name: r.name ?? '',
          text: clean(r.description),
          cure: tags.cure === null ? '' : tierKey(tags.cure),
          statuses: tags.statuses ?? [],
          limb: tags.limb ?? '',
          scar: tags.scar ?? '',
          horrible: tags.horrible ?? '',
          exhaustion: tags.exhaustion ?? 0,
          disease: !!tags.disease,
          duration: dur,
          subtable: sub,
          spells: (tags.spells ?? []).join(', ')
        };
      });
      return { uuid: tb.uuid, name: tb.name, formula: tb.formula ?? '1d20', rows };
    }

    #captureFormState() {
      const form = this.element;
      if (!form) return;
      const fd = new foundry.applications.ux.FormDataExtended(form);
      const raw = foundry.utils.expandObject(fd.object);
      if (raw.rules) {
        const r = { ...raw.rules };
        if (typeof r.thresholdsText === 'string') r.thresholds = r.thresholdsText;
        if (r.loss && !Array.isArray(r.loss)) r.loss = EVENT_KEYS.map((_, i) => r.loss[i] ?? r.loss[String(i)]);
        this.draftRules = normalizeRules(r);
      }
      if (raw.t) this.draftTables = raw.t;
      const langSel = form.querySelector('[data-wsm-lang]');
      if (langSel) this.defaultLang = langSel.value;
      if (this.draftEditor) this.#captureEditorFromDom();
    }

    #captureEditorFromDom() {
      const form = this.element;
      if (!form || !this.draftEditor) return;
      const nameEl = form.querySelector('[data-ed-meta="name"]');
      const formEl = form.querySelector('[data-ed-meta="formula"]');
      if (nameEl) this.draftEditor.name = nameEl.value.trim();
      if (formEl) this.draftEditor.formula = formEl.value.trim() || '1d20';
      const rowEls = form.querySelectorAll('.wsm-ed-row');
      if (!rowEls.length) return;
      this.draftEditor.rows = [...rowEls].map((el, i) => {
        const prev = this.draftEditor.rows[i] ?? {};
        const val = k => el.querySelector(`[data-ed="${k}"]`)?.value ?? '';
        const checked = k => !!el.querySelector(`[data-ed="${k}"]`)?.checked;
        const statuses = [...el.querySelectorAll('[data-ed-status]:checked')].map(c => c.dataset.edStatus);
        return {
          id: prev.id ?? null,
          lo: Number(val('lo')) || 1,
          hi: Number(val('hi')) || 1,
          name: val('name').trim(),
          text: val('text').trim(),
          cure: val('cure'),
          statuses,
          limb: val('limb').trim(),
          scar: val('scar').trim(),
          horrible: val('horrible').trim(),
          exhaustion: Math.max(0, Number(val('exhaustion')) || 0),
          disease: checked('disease'),
          duration: val('duration').trim(),
          subtable: val('subtable').trim(),
          spells: val('spells').trim()
        };
      });
    }

    async _prepareContext() {
      const rules = this.draftRules ?? getRules();
      const curTables = this.draftTables ?? (game.settings.get(ID, 'tables') ?? {});
      const allRollTables = game.tables.contents.map(tb => ({ uuid: tb.uuid, name: tb.name }));
      if (!this.selectedTableUuid) {
        const firstUuid = curTables[TABLE_KEYS[0]] ?? getTable(TABLE_KEYS[0])?.uuid ?? allRollTables[0]?.uuid ?? '';
        this.selectedTableUuid = firstUuid;
      }
      if (!this.draftEditor && this.selectedTableUuid) {
        this.draftEditor = this.#loadEditorFromTable(this.selectedTableUuid);
      }

      const tabs = [
        { id: 'wounds', icon: 'fa-solid fa-heart-crack', label: t('Tab.wounds'), active: this.activeTab === 'wounds' },
        { id: 'sanity', icon: 'fa-solid fa-brain', label: t('Tab.sanity'), active: this.activeTab === 'sanity' },
        { id: 'tables', icon: 'fa-solid fa-table-list', label: t('Tab.tables'), active: this.activeTab === 'tables' },
        { id: 'editor', icon: 'fa-solid fa-pen-to-square', label: t('Tab.editor'), active: this.activeTab === 'editor' }
      ];

      const lang = this.#lang();
      const editor = this.draftEditor ? {
        ...this.draftEditor,
        rows: this.draftEditor.rows.map((r, index) => ({
          ...r,
          index,
          hasTags: !!(r.cure || r.statuses.length || r.limb || r.scar || r.horrible || r.exhaustion || r.disease || r.duration || r.subtable || r.spells),
          cureOptions: [
            { value: '', label: t('Disabled'), selected: r.cure === '' },
            ...TIER_KEYS.map(k => ({ value: k, label: t(`Tier.${k}`), selected: r.cure === k }))
          ],
          statusOptions: STATUS_IDS.map(id => ({ id, label: t(`Status.${id}`), checked: r.statuses.includes(id) }))
        }))
      } : null;

      return {
        tabs,
        isWounds: this.activeTab === 'wounds',
        isSanity: this.activeTab === 'sanity',
        isTables: this.activeTab === 'tables',
        isEditor: this.activeTab === 'editor',
        rules,
        isModLangEn: rules.language === 'en',
        isModLangEs: rules.language === 'es',
        isModLangAuto: rules.language === 'auto',
        thresholdsText: rules.thresholds.join(', '),
        targetOptions: [
          { value: 'pc', label: t('UI.injuryTargetsPc'), selected: rules.injuryTargets === 'pc' },
          { value: 'all', label: t('UI.injuryTargetsAll'), selected: rules.injuryTargets === 'all' },
          { value: 'none', label: t('UI.injuryTargetsNone'), selected: rules.injuryTargets === 'none' }
        ],
        limbSanityOptions: this.#eventLevelOptions(rules.limbSanityLevel),
        critSanityOptions: this.#eventLevelOptions(rules.critSanityLevel),
        knownMaxOptions: this.#eventLevelOptions(rules.knownMaxLevel),
        abilityOptions: ABILITY_IDS.map(a => ({ value: a, label: t(`Ability.${a}`), selected: rules.saveAbility === a })),
        lossRows: EVENT_KEYS.map((k, index) => ({ index, label: t(`Event.${k}`), ...rules.loss[index] })),
        isLangEn: lang === 'en',
        isLangEs: lang === 'es',
        tableRows: TABLE_KEYS.map(key => {
          const picked = curTables[key] ?? getTable(key)?.uuid ?? '';
          return { key, label: t(`Key.${key}`), options: allRollTables.map(o => ({ ...o, sel: o.uuid === picked })) };
        }),
        allTables: allRollTables.map(o => ({ ...o, selected: o.uuid === this.selectedTableUuid })),
        editor
      };
    }

    _onRender() {
      const sel = this.element.querySelector('[data-wsm-editor-select]');
      sel?.addEventListener('change', () => {
        this.#captureFormState();
        this.selectedTableUuid = sel.value;
        this.draftEditor = this.#loadEditorFromTable(this.selectedTableUuid);
        this.render();
      });
      const modLang = this.element.querySelector('[data-wsm-module-lang]');
      modLang?.addEventListener('change', async () => {
        this.#captureFormState();
        const nextLang = modLang.value;
        this.draftRules = normalizeRules({ ...(this.draftRules ?? getRules()), language: nextLang });
        if (game.user.isGM) {
          await game.settings.set(ID, 'rules', normalizeRules({ ...getRules(), language: nextLang }));
        }
        this.render();
        for (const app of foundry.applications.instances.values()) {
          if (app.document?.documentName === 'Actor') app.render();
        }
      });
    }

    static #onSwitchTab(ev, target) {
      const tab = target.dataset.tab;
      if (!tab) return;
      this.activeTab = tab;
      this.element.querySelectorAll('.wsm-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
      this.element.querySelectorAll('.wsm-pane').forEach(p => p.classList.toggle('active', p.dataset.pane === tab));
    }

    static async #onSave(ev, form, fd) {
      if (!game.user.isGM) return;
      const raw = foundry.utils.expandObject(fd.object);
      const r = { ...(raw.rules ?? {}) };
      if (typeof r.thresholdsText === 'string') r.thresholds = r.thresholdsText;
      if (r.loss && !Array.isArray(r.loss)) r.loss = EVENT_KEYS.map((_, i) => r.loss[i] ?? r.loss[String(i)]);
      const rules = normalizeRules(r);
      await game.settings.set(ID, 'rules', rules);
      if (raw.t) await game.settings.set(ID, 'tables', raw.t);
      this.draftRules = rules;
      this.draftTables = raw.t ?? this.draftTables;
      ui.notifications.info(t('ConfigSaved'));
      for (const app of foundry.applications.instances.values()) {
        if (app.document?.documentName === 'Actor') app.render();
      }
    }

    static async #onRecreate() {
      if (!game.user.isGM) return;
      this.#captureFormState();
      const lang = this.#lang();
      const langName = lang === 'es' ? 'Español' : 'English';
      const ok = await DialogV2.confirm({
        window: { title: t('UI.recreate') },
        content: `<p>${t('RecreateConfirm', { lang: langName, folder: t('FolderName') })}</p>`,
        rejectClose: false
      });
      if (!ok) return;
      await createDefaultTables(lang, { replace: true });
      this.draftTables = null;
      this.draftEditor = null;
      this.selectedTableUuid = '';
      this.render();
    }

    static async #onOpenWebEditor() {
      this.#captureFormState();
      const inputEl = this.element.querySelector('input[name="rules.studioUrl"]');
      let raw = (inputEl?.value ?? this.draftRules?.studioUrl ?? getRules().studioUrl ?? '').trim();
      if (!raw) {
        const entered = await DialogV2.prompt({
          window: { title: t('UI.openWebEditor'), icon: 'fa-solid fa-up-right-from-square' },
          content: `<p>${t('UI.studioUrlPrompt')}</p><input type="url" name="url" placeholder="${t('UI.studioUrlPlaceholder')}" autofocus>`,
          ok: { label: t('UI.openWebEditor'), callback: (ev, btn) => btn.form.elements.url.value.trim() },
          rejectClose: false
        });
        if (!entered) return;
        raw = entered;
      }
      let safeUrl = '';
      try {
        const u = new URL(raw);
        if (u.protocol === 'http:' || u.protocol === 'https:') safeUrl = u.href;
      } catch { /* invalid */ }
      if (!safeUrl) return ui.notifications.warn(t('UI.studioUrlInvalid'));
      if (game.user.isGM && safeUrl !== getRules().studioUrl) {
        const next = normalizeRules({ ...(this.draftRules ?? getRules()), studioUrl: safeUrl });
        await game.settings.set(ID, 'rules', next);
        this.draftRules = next;
        if (inputEl) inputEl.value = safeUrl;
      }
      const target = new URL(safeUrl);
      if (game.world?.id && !target.searchParams.has('world')) {
        target.searchParams.set('world', game.world.id);
        if (game.world.title) target.searchParams.set('name', game.world.title);
      }
      window.open(target.href, '_blank', 'noopener,noreferrer');
    }

    static #onEditTable(ev, target) {
      this.#captureFormState();
      const key = target.dataset.key;
      const select = this.element.querySelector(`select[name="t.${key}"]`);
      const uuid = select?.value || getTable(key)?.uuid || '';
      if (!uuid) return ui.notifications.warn(t('TableNotFound'));
      this.selectedTableUuid = uuid;
      this.draftEditor = this.#loadEditorFromTable(uuid);
      this.activeTab = 'editor';
      this.render();
    }

    static #onOpenSheet(ev, target) {
      const key = target.dataset.key;
      const select = this.element.querySelector(`select[name="t.${key}"]`);
      const tb = (select?.value && fromUuidSync(select.value)) || getTable(key);
      if (!tb) return ui.notifications.warn(t('TableNotFound'));
      tb.sheet.render(true);
    }

    static #onAddRow() {
      this.#captureFormState();
      if (!this.draftEditor) return;
      const rows = this.draftEditor.rows;
      const nextVal = rows.length ? Math.max(...rows.map(r => r.hi)) + 1 : 1;
      rows.push({
        id: null, lo: nextVal, hi: nextVal, name: '', text: '',
        cure: '', statuses: [], limb: '', scar: '', horrible: '',
        exhaustion: 0, disease: false, duration: '', subtable: '', spells: ''
      });
      this.render();
    }

    static #onDeleteRow(ev, target) {
      this.#captureFormState();
      if (!this.draftEditor) return;
      const idx = Number(target.dataset.index);
      if (Number.isInteger(idx) && idx >= 0 && idx < this.draftEditor.rows.length) {
        this.draftEditor.rows.splice(idx, 1);
        this.render();
      }
    }

    static async #onSaveTable() {
      if (!game.user.isGM) return;
      this.#captureFormState();
      const ed = this.draftEditor;
      const tb = ed?.uuid ? fromUuidSync(ed.uuid) : null;
      if (!tb) return ui.notifications.warn(t('TableNotFound'));
      const lang = getLang();
      const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
      const docs = ed.rows.map(r => {
        const lo = Math.min(r.lo, r.hi), hi = Math.max(r.lo, r.hi);
        const dur = r.duration ? parseTags(`[Duration: ${r.duration}]`).duration : null;
        const subParts = r.subtable.split(/\s+/).filter(Boolean);
        const tagStr = formatTags({
          cure: r.cure || null,
          statuses: r.statuses,
          limb: r.limb || null,
          scar: r.scar || null,
          horrible: r.horrible || null,
          exhaustion: r.exhaustion,
          disease: r.disease,
          duration: dur,
          table: subParts[0] ? { key: subParts[0], formula: subParts[1] ?? null } : null,
          spells: r.spells ? r.spells.split(',').map(s => s.trim().toLowerCase()).filter(Boolean) : []
        }, lang);
        const description = `${r.text ? `<p>${esc(r.text)}</p>` : ''}${tagStr ? `<p>${esc(tagStr)}</p>` : ''}`;
        return {
          type: 'text',
          name: r.name || '—',
          description,
          range: [lo, hi],
          weight: Math.max(1, hi - lo + 1)
        };
      });
      await tb.update({ name: ed.name || tb.name, formula: ed.formula || '1d20' });
      const existingIds = tb.results.map(x => x.id);
      if (existingIds.length) await tb.deleteEmbeddedDocuments('TableResult', existingIds);
      if (docs.length) await tb.createEmbeddedDocuments('TableResult', docs);
      this.draftEditor = this.#loadEditorFromTable(tb.uuid);
      ui.notifications.info(t('TableSaved', { name: tb.name }));
      this.render();
    }

    static async #onResetDefaults() {
      if (!game.user.isGM) return;
      const ok = await DialogV2.confirm({
        window: { title: t('UI.resetDefaults') },
        content: `<p>${t('ConfigResetConfirm')}</p>`,
        rejectClose: false
      });
      if (!ok) return;
      const fresh = normalizeRules(DEFAULT_RULES);
      await game.settings.set(ID, 'rules', fresh);
      this.draftRules = fresh;
      ui.notifications.info(t('ConfigReset'));
      this.render();
    }

    async #applyJsonText(text) {
      if (!text || text.length > MAX_IMPORT_BYTES) return ui.notifications.error(t('ConfigImportError'));
      try {
        const parsed = JSON.parse(text);
        const src = parsed?.rules && typeof parsed.rules === 'object' ? parsed.rules : (!parsed?.tables ? parsed : null);
        if (src && typeof src === 'object') {
          this.draftRules = normalizeRules(src);
          ui.notifications.info(t('ConfigImported'));
        }
        if (parsed?.tables && typeof parsed.tables === 'object' && game.user.isGM) {
          const count = await importTablesBundle(parsed.tables);
          this.draftTables = null;
          this.draftEditor = null;
          ui.notifications.info(t('TablesImported', { n: count }));
        } else if (!src) {
          throw new Error('invalid');
        }
        this.render();
      } catch {
        ui.notifications.error(t('ConfigImportError'));
      }
    }

    static async #onCopyJson() {
      this.#captureFormState();
      const payload = JSON.stringify({
        version: 2,
        rules: this.draftRules ?? getRules(),
        tables: exportTablesBundle()
      }, null, 2);
      try {
        await navigator.clipboard.writeText(payload);
        ui.notifications.info(t('UI.copiedJson'));
      } catch {
        WsmConfigApp.#onExportConfig.call(this);
      }
    }

    static async #onPasteJson() {
      let text = '';
      try { text = (await navigator.clipboard.readText()).trim(); } catch { /* clipboard read blocked */ }
      if (!text || !text.startsWith('{')) {
        const entered = await DialogV2.prompt({
          window: { title: t('UI.pasteJson'), icon: 'fa-solid fa-paste' },
          content: `<p>${t('UI.pasteJsonHint')}</p><textarea name="json" rows="8" style="width:100%;font-family:monospace;"></textarea>`,
          ok: { label: t('Apply'), callback: (ev, btn) => btn.form.elements.json.value.trim() },
          rejectClose: false
        });
        if (!entered) return;
        text = entered;
      }
      await this.#applyJsonText(text);
    }

    static #onExportConfig() {
      this.#captureFormState();
      const payload = JSON.stringify({
        version: 2,
        rules: this.draftRules ?? getRules(),
        tables: exportTablesBundle()
      }, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${ID}-bundle.json`;
      a.click();
      URL.revokeObjectURL(url);
      ui.notifications.info(t('ConfigExported'));
    }

    static #onImportConfig() {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,application/json';
      input.addEventListener('change', async () => {
        const file = input.files?.[0];
        if (!file || file.size > MAX_IMPORT_BYTES) return ui.notifications.error(t('ConfigImportError'));
        await this.#applyJsonText(await file.text());
      });
      input.click();
    }
  };
}
