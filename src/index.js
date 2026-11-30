import './style.css';
import { getDefaultData } from './data.js';
import {
  DEFAULT_RULES, EVENT_KEYS,
  applySanity, canCure, chance, clean, gravity, hpNote, injuryRoll, knownAdv,
  levelKey, normalizeRules, parseLoss, parseRecovery, parseTags, spellKind,
  stripHtml, tierKey, tierRank
} from './logic.js';
import { createConfigAppClass } from './config-app.js';

const { DialogV2 } = foundry.applications.api;
const ID = 'wounds-sanity-mgk';
const t = (k, d) => (d ? game.i18n.format(`WSM.${k}`, d) : game.i18n.localize(`WSM.${k}`));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const isMainGM = () => game.user === game.users.activeGM;
const DMG = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];
const BLEED = ['slashing', 'piercing', 'bludgeoning'];
const TABLE_KEYS = [...DMG.map(d => `injury.${d}`), 'phobias', 'manias', 'episodes', 'zone', 'head'];
const ICON = { injury: 'icons/svg/blood.svg', limb: 'icons/svg/bones.svg', scar: 'icons/svg/bones.svg', trait: 'icons/svg/terror.svg', episode: 'icons/svg/daze.svg', limit: 'icons/svg/skull.svg' };
const rollDie = n => Math.ceil(Math.random() * n);
const roll = async f => (await new Roll(String(f)).evaluate()).total;
const getRules = () => normalizeRules(game.settings.get(ID, 'rules'));
const tierLabel = tier => t(`Tier.${tierKey(tier)}`);

const say = (content, actor, whisperGM = false) => ChatMessage.create({
  content: `<div class="wsm-card">${content}</div>`,
  speaker: ChatMessage.getSpeaker({ actor }),
  ...(whisperGM ? { whisper: game.users.filter(u => u.isGM).map(u => u.id) } : {})
});

/* ---------- tables ---------- */
const getTable = key => {
  const uuid = game.settings.get(ID, 'tables')?.[key];
  return (uuid && fromUuidSync(uuid)) || game.tables.find(tb => tb.getFlag(ID, 'key') === key) || null;
};

async function drawResult(key, { formula = null, mod = 0 } = {}, depth = 0) {
  const table = getTable(key);
  if (!table || !table.results?.size) { ui.notifications.warn(t('NoTable', { key })); return null; }
  const r = await new Roll(formula || table.formula || '1d20').evaluate();
  const ranges = table.results.map(x => x.range).filter(x => Array.isArray(x) && x.length === 2);
  if (!ranges.length) return null;
  const lo = Math.min(...ranges.map(x => x[0])), hi = Math.max(...ranges.map(x => x[1]));
  const total = Math.clamp(r.total + mod, lo, hi);
  const result = table.getResultsForRoll(total)[0];
  if (!result) return null;
  const tags = parseTags(result.description);
  if (tags.table && depth < 3) {
    const sub = await drawResult(tags.table.key, { formula: tags.table.formula }, depth + 1);
    if (sub) return { ...sub, via: [{ name: result.name, roll: r, total }, ...(sub.via ?? [])] };
  }
  return { result, roll: r, total, tags, name: result.name, text: result.description };
}

async function createDefaultTables(lang = null, { replace = false } = {}) {
  const chosen = lang === 'es' ? 'es' : lang === 'en' ? 'en' : (game.i18n.lang === 'es' ? 'es' : 'en');
  const dataset = getDefaultData(chosen);
  const folderName = chosen === 'es' ? 'Heridas y Cordura' : 'Wounds & Sanity';
  const injPrefix = chosen === 'es' ? 'Lesiones' : 'Injuries';

  if (replace) {
    const old = game.tables.filter(tb => tb.getFlag(ID, 'key')).map(tb => tb.id);
    if (old.length) await RollTable.deleteDocuments(old);
  }

  let folder = game.folders.find(f => f.type === 'RollTable' && (f.getFlag(ID, 'defaultFolder') || f.name === folderName));
  if (!folder) {
    folder = await Folder.create({ name: folderName, type: 'RollTable', flags: { [ID]: { defaultFolder: true } } });
  } else if (folder.name !== folderName) {
    await folder.update({ name: folderName });
  }

  const ids = {};
  const make = async (key, def) => {
    const results = def.rows.map(r => ({
      type: 'text',
      name: r.name,
      description: `<p>${esc(r.text)}</p>${r.tags ? `<p>${esc(r.tags)}</p>` : ''}`,
      range: r.range,
      weight: Math.max(1, r.range[1] - r.range[0] + 1)
    }));
    const tb = await RollTable.create({
      name: def.name,
      formula: def.formula ?? '1d20',
      folder: folder.id,
      results,
      description: (def.notes ?? []).map(n => `<p>${esc(n)}</p>`).join(''),
      flags: { [ID]: { key, lang: chosen } }
    });
    ids[key] = tb.uuid;
  };
  for (const [dmg, def] of Object.entries(dataset.injury)) await make(`injury.${dmg}`, { ...def, name: `${injPrefix}: ${def.name}` });
  ids['injury.force'] = ids['injury.bludgeoning'];
  for (const k of ['phobias', 'manias', 'episodes', 'zone', 'head']) await make(k, dataset[k]);
  await game.settings.set(ID, 'tables', ids);
  ui.notifications.info(t('TablesCreated', { lang: chosen === 'es' ? 'Español' : 'English', folder: folderName }));
}

/* ---------- effects ---------- */
const fx = (actor, kind) => actor.effects.filter(e => e.getFlag(ID, 'kind') && (!kind || [kind].flat().includes(e.getFlag(ID, 'kind'))));

async function addEffect(actor, { kind, name, text, tier = 'none', statuses = [], duration = null, data = {} }) {
  let d = {};
  if (duration) {
    const n = await roll(duration.formula);
    d = duration.unit === 'rounds' ? { rounds: n } : { seconds: n * ({ minutes: 60, hours: 3600, days: 86400 })[duration.unit] };
  }
  const [e] = await actor.createEmbeddedDocuments('ActiveEffect', [{
    name, img: ICON[kind], description: text, statuses, duration: d,
    flags: { [ID]: { kind, tier: tierKey(tier), statuses, ...data } }
  }]);
  return e;
}

const zoneParts = text => Object.fromEntries(clean(text).split('|').map(s => s.trim()).map(s => {
  const m = s.match(/^([^:]+):\s*(.*)$/);
  return m ? [m[1].toLowerCase(), m[2]] : [s, s];
}));

async function drawZone() {
  const z = await drawResult('zone');
  if (!z) return null;
  const parts = zoneParts(z.text);
  const pick = (...keys) => keys.map(k => parts[k]).find(Boolean) ?? '';
  return {
    name: z.via ? `${z.via[0].name}: ${z.name}` : `${z.name} (${z.total % 2 ? t('Dominant') : t('Offhand')})`,
    hurt: pick('injured', 'hurt', 'herido', 'herida'),
    lost: pick('lost', 'perdido', 'perdida'),
    horrible: pick('horrible scar', 'cicatriz horrible'),
    eye: /ojo|eye/i.test(z.name)
  };
}

/* ---------- injuries ---------- */
const eligible = a => {
  const r = getRules();
  if (!r.woundsEnabled) return false;
  return ({ pc: ['character'], all: ['character', 'npc'], none: [] })[r.injuryTargets]?.includes(a?.type);
};

async function applyInjury(actor, { type, crit = false, over = 0 }) {
  const rules = getRules();
  const { formula, mod } = injuryRoll({ crit, overflow: over, maxHp: actor.system.attributes.hp.max }, rules);
  const d = await drawResult(`injury.${type}`, { formula, mod });
  if (!d) return;
  const dmgLabel = game.i18n.localize(CONFIG.DND5E.damageTypes[type]?.label ?? type);
  const lines = [
    `<h3>${t('InjuryTitle', { name: esc(actor.name) })}</h3>`,
    `<p>${t('Damage')}: <b>${esc(dmgLabel)}</b>${crit && rules.critDisadvantage ? ` · ${t('Crit')}` : ''}${mod ? ` · ${t('Brutal', { mod })}` : ''}</p>`,
    ...(d.via ?? []).map(v => `<p>${esc(v.name)} (${v.total}) →</p>`),
    `<p><b>${d.total}: ${esc(d.name)}</b> — ${esc(clean(d.text))}</p>`
  ];
  const tags = d.tags;
  let lost = false;
  if (tags.cure !== null) {
    const tk = tierKey(tags.cure);
    const perm = tk === 'permanent' ? (tags.statuses.includes('blinded') ? 'blind' : tags.statuses.includes('deafened') ? 'deaf' : null) : null;
    const inj = await addEffect(actor, {
      kind: 'injury', name: d.name, text: clean(d.text), tier: tk, statuses: tags.statuses, duration: tags.duration,
      data: { disease: tags.disease, spells: tags.spells, scar: tags.scar, horrible: tags.horrible, dmg: type, perm }
    });
    lines.push(`<p>${t('Cure')}: <b>${esc(tierLabel(tk))}</b></p>`);
    if (tags.exhaustion) {
      const ex = actor.system.attributes.exhaustion ?? 0;
      await actor.update({ 'system.attributes.exhaustion': Math.min(6, ex + tags.exhaustion) });
    }
    if (tags.limb) {
      const z = await drawZone();
      if (z) {
        lost = chance(tags.limb, rollDie);
        await addEffect(actor, { kind: 'limb', name: `${t('LimbHurt')}: ${z.name}`, text: z.hurt, tier: tk, data: { parent: inj.id } });
        lines.push(`<p>${t('LimbHurt')}: <b>${esc(z.name)}</b> — ${esc(z.hurt)}</p>`);
        if (lost) {
          await addEffect(actor, { kind: 'limb', name: `${t('LimbLost')}: ${z.name}`, text: z.lost, tier: 'permanent', data: { perm: 'limb' } });
          lines.push(`<p class="wsm-bad">${t('LimbLost')}: <b>${esc(z.name)}</b> — ${esc(z.lost)}</p>`);
          if (BLEED.includes(type)) {
            await addEffect(actor, { kind: 'injury', name: t('Bleeding'), text: t('BleedingText'), tier: 'minor' });
            lines.push(`<p class="wsm-bad">${t('BleedingText')}</p>`);
          }
        }
      }
    }
  }
  await say(lines.join(''), actor);
  if (rules.sanityEnabled) {
    if (lost && rules.limbSanityLevel >= 0) await sanityEvent(actor, rules.limbSanityLevel, '', t('ReasonLimb'));
    else if (tierRank(tags.cure) === 4 && rules.critSanityLevel >= 0) await sanityEvent(actor, rules.critSanityLevel, '', t('ReasonCritical'));
  }
}

async function cureEffect(actor, effect, { silent = false } = {}) {
  const f = effect.flags[ID] ?? {};
  const lines = [`<p>${t('Cured', { name: esc(actor.name), effect: esc(effect.name) })}</p>`];
  const horrible = chance(f.horrible, rollDie), scar = horrible || chance(f.scar, rollDie);
  if (scar) {
    const z = await drawZone();
    if (z) {
      await addEffect(actor, horrible
        ? { kind: 'scar', name: `${t('ScarHorrible')}: ${z.name}`, text: z.horrible, tier: 'permanent', data: { perm: 'scar', zone: z.name } }
        : { kind: 'scar', name: `${t('Scar')}: ${z.name}`, text: t('ScarText'), tier: 'none' });
      lines.push(`<p>${horrible ? t('ScarHorrible') : t('Scar')}: <b>${esc(z.name)}</b></p>`);
    }
  }
  if (f.perm === 'scar' && f.zone) await addEffect(actor, { kind: 'scar', name: `${t('Scar')}: ${f.zone}`, text: t('ScarText'), tier: 'none' });
  const kids = actor.effects.filter(e => e.getFlag(ID, 'parent') === effect.id).map(e => e.id);
  await actor.deleteEmbeddedDocuments('ActiveEffect', [effect.id, ...kids]);
  if (!silent) await say(lines.join(''), actor);
}

/* ---------- sanity ---------- */
const getSan = a => ({ value: 100, max: 100, low: 100, known: [], counts: {}, restUsed: false, reliefUsed: false, ...(a.getFlag(ID, 'san') ?? {}) });
const saveSan = (a, s) => a.update({ [`flags.${ID}.san`]: s });

async function changeSanity(actor, delta, ctx = {}) {
  const rules = getRules();
  if (!rules.sanityEnabled) return;
  if (delta < 0 && !game.user.isGM) return request('sanity', { uuid: actor.uuid, delta, ctx });
  const before = getSan(actor);
  const { state, res } = applySanity(before, delta, ctx, rules);
  await saveSan(actor, { ...before, ...state });
  const lines = [`<p>${t('SanChange', { name: esc(actor.name), from: before.value, to: state.value, max: state.max })}${ctx.reason ? ` — ${esc(ctx.reason)}` : ''}</p>`];
  for (const T of res.crossed) lines.push(await addTrait(actor, T));
  if (res.indefinite) lines.push(`<p class="wsm-bad">${t('MaxDown', { max: state.max })}</p>`, await addEpisode(actor, 'indefinite'));
  if (res.temporal) lines.push(await addEpisode(actor, 'temporal'));
  if (res.newKnown) lines.push(`<p>${t('NewKnown', { horror: esc(res.newKnown) })}</p>`);
  await syncLimit(actor, state.value);
  await say(lines.join(''), actor);
  if (res.mad) await say(`<p class="wsm-bad">${t('Mad', { name: esc(actor.name) })}</p>`, actor, true);
}

async function addTrait(actor, T) {
  const g = gravity(T), kind = (await roll('1d2')) === 1 ? 'phobias' : 'manias';
  const d = await drawResult(kind);
  if (!d) return '';
  const label = `${t(kind === 'phobias' ? 'Phobia' : 'Mania')} (${t(`Grav.${g}`)})`;
  const text = `${clean(d.text)} — ${t(`GravText.${kind}.${g}`)}`;
  await addEffect(actor, { kind: 'trait', name: `${label}: ${d.name}`, text, data: { gravity: g, threshold: T } });
  return `<p>${t('Crossed', { T })}: <b>${esc(label)}: ${esc(d.name)}</b> — ${esc(text)}</p>`;
}

async function addEpisode(actor, mode) {
  const d = await drawResult('episodes');
  if (!d) return '';
  const duration = mode === 'temporal' ? { formula: '1d10', unit: 'rounds' } : { formula: '1d4', unit: 'days' };
  await addEffect(actor, { kind: 'episode', name: `${t(`Episode.${mode}`)}: ${d.name}`, text: clean(d.text), statuses: d.tags.statuses, duration });
  return `<p class="wsm-bad">${t(`Episode.${mode}`)}: <b>${esc(d.name)}</b> — ${esc(clean(d.text))}</p>`;
}

async function syncLimit(actor, value) {
  const lim = getRules().limitThreshold;
  const cur = fx(actor, 'limit');
  if (lim > 0 && value <= lim && !cur.length) await addEffect(actor, { kind: 'limit', name: t('Limit'), text: t('LimitText', { t: lim }) });
  if ((lim <= 0 || value > lim) && cur.length) await actor.deleteEmbeddedDocuments('ActiveEffect', cur.map(e => e.id));
}

async function sanityEvent(actor, idx, horror = '', reason = '') {
  const rules = getRules();
  if (!rules.sanityEnabled) return;
  const L = rules.loss[idx];
  if (!L) return;
  const s = getSan(actor);
  const advantage = knownAdv(idx, horror, s.known, rules);
  const rolls = await actor.rollSavingThrow(
    { ability: rules.saveAbility, target: L.dc, ...(advantage ? { advantage: true } : {}) },
    { configure: false },
    { data: { flavor: `${t('SanSave')} · ${t(`Event.${EVENT_KEYS[idx]}`)} (${t('DC')} ${L.dc})${horror ? ` · ${esc(horror)}` : ''}${advantage ? ` · ${t('KnownAdv')}` : ''}` } }
  );
  const r = rolls?.[0];
  if (!r) return;
  const ok = r.isSuccess ?? r.total >= L.dc;
  const loss = ok ? L.ok : L.fail;
  if (loss) await changeSanity(actor, -loss, { horror, reason: reason || t(`Event.${EVENT_KEYS[idx]}`) });
  else await say(`<p>${t('NoLoss', { name: esc(actor.name) })}</p>`, actor);
}

/* ---------- recovery ---------- */
async function recover(actor, what) {
  const rules = getRules();
  if (!rules.sanityEnabled) return;
  const R = rules.recovery, s = getSan(actor);
  if (what === 'relief') {
    if (s.reliefUsed) return ui.notifications.warn(t('ReliefUsed'));
    await saveSan(actor, { ...s, reliefUsed: true });
    return changeSanity(actor, R.relief, { reason: t('Relief') });
  }
  if (what === 'milestone') { await saveSan(actor, { ...s, restUsed: false }); return changeSanity(actor, R.milestone, { reason: t('Milestone') }); }
  if (what === 'therapy') return changeSanity(actor, R.therapy, { reason: t('Therapy') });
  if (what === 'greater') return changeSanity(actor, R.greater, { reason: t('Greater') });
}

/* ---------- socket (players -> GM) ---------- */
const OPS = {
  async sanity({ uuid, delta, ctx }) { const a = await fromUuid(uuid); if (a) await changeSanity(a, delta, ctx); },
  async cure({ uuid, effectId }) { const a = await fromUuid(uuid), e = a?.effects.get(effectId); if (e?.getFlag(ID, 'kind')) await cureEffect(a, e); },
  async recover({ uuid, what }) { const a = await fromUuid(uuid); if (a) await recover(a, what); }
};
function request(op, args) {
  if (game.user.isGM) return OPS[op](args);
  if (!game.users.activeGM) return ui.notifications.warn(t('NoGM'));
  game.socket.emit(`module.${ID}`, { op, args });
}

/* ---------- spells ---------- */
async function onSpell(activity, usage, forced = null) {
  const item = activity?.item;
  if (item?.type !== 'spell') return;
  const rules = getRules();
  const kind = spellKind(item.identifier || item.name, [activity.type]);
  if (!kind && !item.identifier) return;
  const level = (item.system.level ?? 0) + (usage?.scaling || 0);
  const identifier = (item.identifier || item.name || '').toLowerCase();
  const targets = forced ?? [...game.user.targets].map(tk => tk.actor).filter(Boolean);
  for (const actor of targets) {
    const options = rules.woundsEnabled
      ? fx(actor, ['injury', 'limb', 'scar']).filter(e => canCure({ kind, level, identifier }, { ...e.flags[ID], tier: e.getFlag(ID, 'tier') }))
      : [];
    const sanity = kind === 'greater' && rules.sanityEnabled && rules.recovery.greater > 0;
    if (!options.length && !sanity) continue;
    const radios = options.map((e, i) => `<label class="wsm-opt"><input type="radio" name="pick" value="${esc(e.id)}" ${i ? '' : 'checked'}> ${esc(e.name)} <small>(${esc(tierLabel(e.getFlag(ID, 'tier')))})</small></label>`).join('')
      + (sanity ? `<label class="wsm-opt"><input type="radio" name="pick" value="__san" ${options.length ? '' : 'checked'}> ${t('GreaterSanity', { n: rules.recovery.greater })}</label>` : '')
      + `<label class="wsm-opt"><input type="radio" name="pick" value=""> ${t('Nothing')}</label>`;
    const pick = await DialogV2.prompt({
      window: { title: t('SpellCure', { name: actor.name }) },
      content: `<p>${t('SpellCureHint', { spell: esc(item.name), level })}</p>${radios}`,
      ok: { label: t('Apply'), callback: (ev, btn) => new FormData(btn.form).get('pick') },
      rejectClose: false
    });
    if (!pick) continue;
    if (pick === '__san') { request('recover', { uuid: actor.uuid, what: 'greater' }); continue; }
    const e = actor.effects.get(pick), note = hpNote(kind, e?.getFlag(ID, 'tier'));
    request('cure', { uuid: actor.uuid, effectId: pick });
    if (note) ui.notifications.info(t(`HpNote.${note}`));
  }
}

/* ---------- dialogs ---------- */
async function eventDialog(only = null) {
  const rules = getRules();
  if (!rules.sanityEnabled) return;
  const pcs = only ? [only] : canvas?.ready ? canvas.tokens.controlled.map(tk => tk.actor).filter(Boolean) : [];
  const pool = pcs.length ? pcs : game.actors.filter(a => a.type === 'character' && a.hasPlayerOwner);
  if (!pool.length) return ui.notifications.warn(t('NoTargets'));
  const L = rules.loss;
  const known = [...new Set(game.actors.contents.flatMap(a => getSan(a).known))];
  const dcLbl = t('DC');
  const res = await DialogV2.prompt({
    window: { title: t('EventTitle'), icon: 'fa-solid fa-brain' },
    content: `<div class="wsm-form">
      <label>${t('EventLevel')} <select name="lvl">${EVENT_KEYS.map((k, i) => `<option value="${i}">${esc(t(`Event.${k}`))} (${L[i].fail}/${L[i].ok}, ${dcLbl} ${L[i].dc})</option>`).join('')}</select></label>
      <label>${t('Horror')} <input name="horror" list="wsm-known" placeholder="${esc(t('HorrorHint'))}"><datalist id="wsm-known">${known.map(k => `<option value="${esc(k)}">`).join('')}</datalist></label>
      <fieldset><legend>${t('Targets')}</legend>${pool.map(a => `<label class="wsm-opt"><input type="checkbox" name="a" value="${esc(a.uuid)}" checked> ${esc(a.name)} (${getSan(a).value})</label>`).join('')}</fieldset></div>`,
    ok: { label: t('Apply'), callback: (ev, btn) => { const f = btn.form.elements; return { lvl: Number(f.lvl.value), horror: f.horror.value.trim(), ids: [...btn.form.querySelectorAll('input[name="a"]:checked')].map(i => i.value) }; } },
    rejectClose: false
  });
  if (!res) return;
  for (const uuid of res.ids) { const a = await fromUuid(uuid); if (a) await sanityEvent(a, res.lvl, res.horror); }
}

async function manualInjuryDialog(actor, hit = null) {
  const type = await DialogV2.prompt({
    window: { title: t('ManualTitle', { name: actor.name }) },
    content: `<p>${t('ManualHint')}</p><select name="type">${DMG.map(d => `<option value="${d}">${esc(game.i18n.localize(CONFIG.DND5E.damageTypes[d]?.label ?? d))}</option>`).join('')}</select>
      <label class="wsm-opt"><input type="checkbox" name="crit" ${hit?.crit ? 'checked' : ''}> ${t('Crit')}</label>`,
    ok: { label: t('Roll'), callback: (ev, btn) => ({ type: btn.form.elements.type.value, crit: btn.form.elements.crit.checked }) },
    rejectClose: false
  });
  if (type) await applyInjury(actor, { ...type, over: hit?.over ?? 0 });
}

/* ---------- safe DOM sheet panel (zero insertAdjacentHTML) ---------- */
function dom(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v === null || v === undefined) continue;
    if (k === 'text') node.textContent = String(v);
    else if (k === 'class') node.className = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else if (k === 'on') for (const [ev, fn] of Object.entries(v)) node.addEventListener(ev, fn);
    else if (v === true) node.setAttribute(k, '');
    else node.setAttribute(k, String(v));
  }
  for (const ch of children.flat()) {
    if (ch === null || ch === undefined || ch === false) continue;
    node.append(typeof ch === 'string' ? document.createTextNode(ch) : ch);
  }
  return node;
}

function buildPanel(actor) {
  const rules = getRules();
  if (!rules.woundsEnabled && !rules.sanityEnabled) return null;
  const s = getSan(actor), gm = game.user.isGM, owner = actor.isOwner || gm, R = rules.recovery;
  const stop = ev => ev.stopPropagation();

  const buildList = (kinds, title) => {
    const es = fx(actor, kinds);
    const items = es.map(e => {
      const tk = tierKey(e.getFlag(ID, 'tier'));
      const cureBtn = gm ? dom('a', {
        dataset: { tooltip: t('Treat') },
        on: { click: ev => { ev.preventDefault(); ev.stopPropagation(); request('cure', { uuid: actor.uuid, effectId: e.id }); } }
      }, dom('i', { class: 'fa-solid fa-kit-medical' })) : null;
      return dom('li', { dataset: { tooltip: stripHtml(e.description) } },
        dom('span', { text: e.name }),
        tk !== 'none' ? dom('small', { text: ` ${tierLabel(tk)}` }) : null,
        cureBtn
      );
    });
    return dom('div', { class: 'wsm-list' },
      dom('h4', { text: title }),
      es.length ? dom('ul', {}, items) : dom('p', { class: 'wsm-none', text: '—' })
    );
  };

  const parts = [];
  if (rules.sanityEnabled) {
    const valInput = gm
      ? dom('input', {
          type: 'number', value: s.value, min: 0, max: s.max,
          on: { click: stop, change: ev => { ev.stopPropagation(); changeSanity(actor, Number(ev.currentTarget.value) - getSan(actor).value, { reason: t('Manual') }); } }
        })
      : null;
    const maxInput = gm
      ? dom('input', {
          type: 'number', value: s.max, min: 0, max: 100,
          on: {
            click: stop,
            change: async ev => {
              ev.stopPropagation();
              const cur = getSan(actor);
              const newMax = Math.clamp(Number(ev.currentTarget.value) || 0, 0, 100);
              const newVal = Math.min(cur.value, newMax);
              await saveSan(actor, { ...cur, max: newMax, value: newVal });
              await syncLimit(actor, newVal);
            }
          }
        })
      : null;

    parts.push(
      dom('div', { class: 'wsm-head' },
        dom('b', { text: t('Sanity') }),
        gm ? [valInput, ' / ', maxInput] : dom('span', { class: 'wsm-val', text: `${s.value} / ${s.max}` }),
        dom('span', { class: 'wsm-lvl', text: t(`Level.${levelKey(s.value)}`) })
      )
    );

    const btns = [];
    if (R.relief > 0) {
      btns.push(dom('button', {
        type: 'button',
        disabled: !owner || s.reliefUsed,
        dataset: { tooltip: t('ReliefHint', { n: R.relief }) },
        text: `${t('Relief')} +${R.relief}`,
        on: { click: ev => { ev.preventDefault(); ev.stopPropagation(); if (owner) recover(actor, 'relief'); } }
      }));
    }
    if (gm) {
      if (R.milestone > 0) btns.push(dom('button', { type: 'button', text: `${t('Milestone')} +${R.milestone}`, on: { click: ev => { ev.preventDefault(); ev.stopPropagation(); recover(actor, 'milestone'); } } }));
      if (R.therapy > 0) btns.push(dom('button', { type: 'button', text: `${t('Therapy')} +${R.therapy}`, on: { click: ev => { ev.preventDefault(); ev.stopPropagation(); recover(actor, 'therapy'); } } }));
      btns.push(dom('button', {
        type: 'button', dataset: { tooltip: t('EventTitle') },
        on: { click: ev => { ev.preventDefault(); ev.stopPropagation(); eventDialog(actor); } }
      }, dom('i', { class: 'fa-solid fa-brain' })));
    }
    if (gm && rules.woundsEnabled) {
      btns.push(dom('button', {
        type: 'button', dataset: { tooltip: t('ManualTitle', { name: actor.name }) },
        on: { click: ev => { ev.preventDefault(); ev.stopPropagation(); manualInjuryDialog(actor); } }
      }, dom('i', { class: 'fa-solid fa-heart-crack' })));
    }
    if (btns.length) parts.push(dom('div', { class: 'wsm-btns' }, btns));
  } else if (gm && rules.woundsEnabled) {
    parts.push(dom('div', { class: 'wsm-btns' },
      dom('button', {
        type: 'button', dataset: { tooltip: t('ManualTitle', { name: actor.name }) },
        on: { click: ev => { ev.preventDefault(); ev.stopPropagation(); manualInjuryDialog(actor); } }
      }, dom('i', { class: 'fa-solid fa-heart-crack' }), ` ${t('Injuries')}`)
    ));
  }

  if (rules.woundsEnabled) parts.push(buildList(['injury', 'limb', 'scar'], t('Injuries')));
  if (rules.sanityEnabled) {
    parts.push(buildList(['trait', 'episode', 'limit'], t('Mind')));
    parts.push(dom('div', { class: 'wsm-known' },
      dom('b', { text: `${t('Known')}:` }),
      gm
        ? dom('input', {
            type: 'text', value: s.known.join(', '), placeholder: t('KnownHint'),
            on: { click: stop, change: ev => { ev.stopPropagation(); saveSan(actor, { ...getSan(actor), known: ev.currentTarget.value.split(',').map(x => x.trim()).filter(Boolean) }); } }
          })
        : dom('span', { text: s.known.join(', ') || '—' })
    ));
  }
  return dom('section', { class: 'wsm-panel' }, parts);
}

function inject(app, el) {
  const actor = app.document ?? app.actor;
  if (!actor || !['character', 'npc'].includes(actor.type) || !actor.testUserPermission(game.user, 'OBSERVER')) return;
  const root = el instanceof HTMLElement ? el : el?.[0];
  if (!root) return;
  root.querySelector('.wsm-panel')?.remove();
  const node = buildPanel(actor);
  if (!node) return;
  const side = root.querySelector('.sidebar[data-application-part=sidebar]');
  const host = side ?? ['[data-tab-contents-for="attributes"]', '.tidy-tab.attributes', '.window-content'].map(q => root.querySelector(q)).find(Boolean);
  if (!host) return;
  if (side) host.append(node);
  else host.prepend(node);
}

const WsmConfigApp = createConfigAppClass({ ID, TABLE_KEYS, t, getRules, getTable, createDefaultTables });

/* ---------- hooks ---------- */
Hooks.once('init', () => {
  game.settings.register(ID, 'rules', { scope: 'world', config: false, type: Object, default: DEFAULT_RULES });
  game.settings.register(ID, 'tables', { scope: 'world', config: false, type: Object, default: {} });
  // Hidden legacy keys for seamless migration from v1.0.0
  game.settings.register(ID, 'injuryTargets', { scope: 'world', config: false, type: String, default: '' });
  game.settings.register(ID, 'manualPrompt', { scope: 'world', config: false, type: Boolean, default: true });
  game.settings.register(ID, 'lossTable', { scope: 'world', config: false, type: String, default: '' });
  game.settings.register(ID, 'recovery', { scope: 'world', config: false, type: String, default: '' });
  game.settings.register(ID, 'migratedV2', { scope: 'world', config: false, type: Boolean, default: false });

  game.settings.registerMenu(ID, 'configMenu', {
    name: 'WSM.ConfigTitle',
    label: 'WSM.ConfigBtn',
    icon: 'fa-solid fa-sliders',
    type: WsmConfigApp,
    restricted: true
  });
});

Hooks.once('ready', async () => {
  game.modules.get(ID).api = {
    applyInjury, sanityEvent, changeSanity, recover, cureEffect, eventDialog,
    manualInjuryDialog, createDefaultTables, drawResult, getSan, getRules,
    spellCure: onSpell, openConfig: () => new WsmConfigApp().render(true)
  };
  game.socket.on(`module.${ID}`, ({ op, args }) => isMainGM() && OPS[op]?.(args));

  if (isMainGM() && !game.settings.get(ID, 'migratedV2')) {
    const legacy = {};
    const lt = game.settings.get(ID, 'lossTable');
    const rec = game.settings.get(ID, 'recovery');
    const tgt = game.settings.get(ID, 'injuryTargets');
    if (lt) legacy.loss = parseLoss(lt);
    if (rec) legacy.recovery = parseRecovery(rec);
    if (tgt) legacy.injuryTargets = tgt;
    if (Object.keys(legacy).length) {
      await game.settings.set(ID, 'rules', normalizeRules({ ...game.settings.get(ID, 'rules'), ...legacy }));
    }
    await game.settings.set(ID, 'migratedV2', true);
  }

  if (isMainGM() && !game.tables.some(tb => tb.getFlag(ID, 'key'))) {
    await createDefaultTables();
  }
});

// Track dominant positive damage type
Hooks.on('dnd5e.calculateDamage', (actor, damages, options) => {
  const best = [...damages].filter(d => d.value > 0 && DMG.includes(d.type)).sort((a, b) => b.value - a.value)[0];
  if (best) options[ID] = { type: best.type };
});

// Record damage context on drop to 0 HP
Hooks.on('dnd5e.preApplyDamage', (actor, amount, updates, options) => {
  const hp = actor.system.attributes.hp, next = updates['system.attributes.hp.value'];
  if (amount <= 0 || !eligible(actor) || !(hp.value > 0 && next <= 0)) return;
  const rawMsg = options.origin ?? options.originatingMessage;
  const msg = typeof rawMsg === 'string' ? (game.messages.get(rawMsg) ?? fromUuidSync(rawMsg)) : rawMsg;
  const crit = !!msg?.rolls?.some(r => r.isCritical);
  updates[`flags.${ID}.hit`] = {
    type: options[ID]?.type ?? null,
    crit,
    over: Math.max(0, amount - hp.value - (hp.temp ?? 0)),
    t: Date.now()
  };
});

// Catch manual HP edits dropping from >0 to <=0 too
Hooks.on('preUpdateActor', (actor, changed) => {
  if (!eligible(actor) || !foundry.utils.hasProperty(changed, 'system.attributes.hp.value')) return;
  const prev = actor.system.attributes.hp.value;
  const next = foundry.utils.getProperty(changed, 'system.attributes.hp.value');
  if (prev > 0 && next <= 0 && !foundry.utils.hasProperty(changed, `flags.${ID}.hit`)) {
    foundry.utils.setProperty(changed, `flags.${ID}.hit`, { type: null, crit: false, over: 0, t: Date.now() });
  }
});

// Resolve injury on activeGM regardless of which client applied damage or edited HP
Hooks.on('updateActor', (actor, changed) => {
  if (!isMainGM() || !eligible(actor)) return;
  const hit = foundry.utils.getProperty(changed, `flags.${ID}.hit`);
  if (!hit) return;
  if (hit.type) return applyInjury(actor, hit);
  if (getRules().manualPrompt) return manualInjuryDialog(actor, hit);
});

Hooks.on('dnd5e.postUseActivity', (activity, usage) => { onSpell(activity, usage); });

Hooks.on('dnd5e.restCompleted', async (actor, result) => {
  const isLong = result?.longRest || result?.type === 'long';
  if (!isLong || !actor.isOwner) return;
  const rules = getRules();
  if (!rules.sanityEnabled) return;
  const s = getSan(actor), R = rules.recovery;
  await saveSan(actor, { ...s, reliefUsed: false, restUsed: true });
  if (!s.restUsed && R.rest > 0) await changeSanity(actor, R.rest, { reason: t('Rest') });
});

Hooks.on('getSceneControlButtons', controls => {
  const tools = controls.tokens?.tools;
  if (!tools) return;
  tools[`${ID}-event`] = {
    name: `${ID}-event`, title: 'WSM.EventTitle', icon: 'fa-solid fa-brain',
    order: 98, button: true, visible: game.user.isGM && getRules().sanityEnabled,
    onChange: () => eventDialog()
  };
  tools[`${ID}-config`] = {
    name: `${ID}-config`, title: 'WSM.ConfigTitle', icon: 'fa-solid fa-sliders',
    order: 99, button: true, visible: game.user.isGM,
    onChange: () => new WsmConfigApp().render(true)
  };
});

Hooks.on('renderActorSheetV2', (app, el) => inject(app, el));

const rerender = doc => {
  const a = doc?.parent?.documentName === 'Actor' ? doc.parent : doc;
  if (a?.sheet?.rendered) a.sheet.render();
};
for (const h of ['createActiveEffect', 'updateActiveEffect', 'deleteActiveEffect']) {
  Hooks.on(h, e => e.getFlag(ID, 'kind') && rerender(e));
}
