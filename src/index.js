import './style.css';
import { DATA } from './data.js';
import {
  tierRank, parseTags, clean, chance, injuryRoll, spellKind, canCure, hpNote, levelKey, gravity,
  EVENT_KEYS, parseLoss, parseRecovery, knownAdv, applySanity
} from './logic.js';

const { ApplicationV2, HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;
const ID = 'wounds-sanity-mgk';
const t = (k, d) => (d ? game.i18n.format(`WSM.${k}`, d) : game.i18n.localize(`WSM.${k}`));
const set = k => game.settings.get(ID, k);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const isMainGM = () => game.user === game.users.activeGM;
const DMG = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];
const BLEED = ['slashing', 'piercing', 'bludgeoning'];
const TABLE_KEYS = [...DMG.map(d => `injury.${d}`), 'phobias', 'manias', 'episodes', 'zone', 'head'];
const ICON = { injury: 'icons/svg/blood.svg', limb: 'icons/svg/bones.svg', scar: 'icons/svg/bones.svg', trait: 'icons/svg/terror.svg', episode: 'icons/svg/daze.svg', limit: 'icons/svg/skull.svg' };
const rollDie = n => Math.ceil(Math.random() * n);
const roll = async f => (await new Roll(String(f)).evaluate()).total;
const say = (content, actor, whisperGM = false) => ChatMessage.create({
  content: `<div class="wsm-card">${content}</div>`, speaker: ChatMessage.getSpeaker({ actor }),
  ...(whisperGM ? { whisper: game.users.filter(u => u.isGM).map(u => u.id) } : {})
});

/* ---------- tables ---------- */
const getTable = key => {
  const uuid = set('tables')?.[key];
  return (uuid && fromUuidSync(uuid)) || game.tables.find(tb => tb.getFlag(ID, 'key') === key) || null;
};
async function drawResult(key, { formula = null, mod = 0 } = {}, depth = 0) {
  const table = getTable(key);
  if (!table) { ui.notifications.warn(t('NoTable', { key })); return null; }
  const r = await new Roll(formula || table.formula || '1d20').evaluate();
  const ranges = table.results.map(x => x.range);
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
async function createDefaultTables() {
  const folder = await Folder.create({ name: t('FolderName'), type: 'RollTable' });
  const ids = {};
  const make = async (key, def) => {
    const results = def.rows.map(r => ({ type: 'text', name: r.name, description: `<p>${esc(r.text)}</p>${r.tags ? `<p>${esc(r.tags)}</p>` : ''}`, range: r.range, weight: r.range[1] - r.range[0] + 1 }));
    const tb = await RollTable.create({ name: def.name, formula: def.formula ?? '1d20', folder: folder.id, results, description: (def.notes ?? []).map(n => `<p>${esc(n)}</p>`).join(''), flags: { [ID]: { key } } });
    ids[key] = tb.uuid;
  };
  for (const [dmg, def] of Object.entries(DATA.injury)) await make(`injury.${dmg}`, { ...def, name: `${t('InjuryTable')}: ${def.name}` });
  ids['injury.force'] = ids['injury.bludgeoning'];
  for (const k of ['phobias', 'manias', 'episodes', 'zone', 'head']) await make(k, DATA[k]);
  await game.settings.set(ID, 'tables', ids);
  ui.notifications.info(t('TablesCreated'));
}

/* ---------- effects ---------- */
const fx = (actor, kind) => actor.effects.filter(e => e.getFlag(ID, 'kind') && (!kind || [kind].flat().includes(e.getFlag(ID, 'kind'))));
async function addEffect(actor, { kind, name, text, tier = '—', statuses = [], duration = null, data = {} }) {
  let d = {};
  if (duration) {
    const n = await roll(duration.formula);
    d = duration.unit === 'rounds' ? { rounds: n } : { seconds: n * ({ minutes: 60, hours: 3600, days: 86400 })[duration.unit] };
  }
  const [e] = await actor.createEmbeddedDocuments('ActiveEffect', [{
    name, img: ICON[kind], description: text, statuses, duration: d,
    flags: { [ID]: { kind, tier, statuses, ...data } }
  }]);
  return e;
}
const zoneParts = text => Object.fromEntries(clean(text).split('|').map(s => s.trim()).map(s => { const m = s.match(/^([^:]+):\s*(.*)$/); return m ? [m[1].toLowerCase(), m[2]] : [s, s]; }));
async function drawZone() {
  const z = await drawResult('zone');
  if (!z) return null;
  const parts = zoneParts(z.text);
  const pick = (...keys) => keys.map(k => parts[k]).find(Boolean) ?? '';
  // arm/leg: odd zone roll = dominant side
  return { name: z.via ? `${z.via[0].name}: ${z.name}` : `${z.name} (${z.total % 2 ? t('Dominant') : t('Offhand')})`,
    hurt: pick('herido', 'herida', 'hurt', 'injured'), lost: pick('perdido', 'perdida', 'lost'), horrible: pick('cicatriz horrible', 'horrible scar'),
    eye: /ojo|eye/i.test(z.name) };
}

/* ---------- injuries ---------- */
const eligible = a => ({ pc: ['character'], all: ['character', 'npc'], none: [] })[set('injuryTargets')]?.includes(a?.type);

async function applyInjury(actor, { type, crit = false, over = 0 }) {
  const { formula, mod } = injuryRoll({ crit, overflow: over, maxHp: actor.system.attributes.hp.max });
  const d = await drawResult(`injury.${type}`, { formula, mod });
  if (!d) return;
  const lines = [`<h3>${t('InjuryTitle', { name: esc(actor.name) })}</h3>`,
    `<p>${t('Damage')}: <b>${esc(game.i18n.localize(CONFIG.DND5E.damageTypes[type]?.label ?? type))}</b>${crit ? ` · ${t('Crit')}` : ''}${mod ? ` · ${t('Brutal')}` : ''}</p>`,
    ...(d.via ?? []).map(v => `<p>${esc(v.name)} (${v.total}) →</p>`),
    `<p><b>${d.total}: ${esc(d.name)}</b> — ${esc(clean(d.text))}</p>`];
  const tags = d.tags;
  let lost = false, eye = false;
  if (tags.cure !== null) {
    const inj = await addEffect(actor, { kind: 'injury', name: d.name, text: clean(d.text), tier: tags.cure, statuses: tags.statuses, duration: tags.duration,
      data: { disease: tags.disease, spells: tags.spells, scar: tags.scar, horrible: tags.horrible, dmg: type } });
    lines.push(`<p>${t('Cure')}: <b>${esc(tags.cure)}</b></p>`);
    if (tags.exhaustion) {
      const ex = actor.system.attributes.exhaustion ?? 0;
      await actor.update({ 'system.attributes.exhaustion': Math.min(6, ex + tags.exhaustion) });
    }
    if (tags.limb) {
      const z = await drawZone();
      if (z) {
        lost = chance(tags.limb, rollDie);
        eye = lost && z.eye;
        await addEffect(actor, { kind: 'limb', name: `${t('LimbHurt')}: ${z.name}`, text: z.hurt, tier: tags.cure, data: { parent: inj.id } });
        lines.push(`<p>${t('LimbHurt')}: <b>${esc(z.name)}</b> — ${esc(z.hurt)}</p>`);
        if (lost) {
          await addEffect(actor, { kind: 'limb', name: `${t('LimbLost')}: ${z.name}`, text: z.lost, tier: 'Permanente', data: { perm: 'limb' } });
          lines.push(`<p class="wsm-bad">${t('LimbLost')}: <b>${esc(z.name)}</b> — ${esc(z.lost)}</p>`);
          if (BLEED.includes(type)) {
            await addEffect(actor, { kind: 'injury', name: t('Bleeding'), text: t('BleedingText'), tier: 'Leve' });
            lines.push(`<p class="wsm-bad">${t('BleedingText')}</p>`);
          }
        }
      }
    }
  }
  await say(lines.join(''), actor);
  if (lost || eye) await sanityEvent(actor, 3, '', t('ReasonLimb'));
  else if (tierRank(tags.cure) === 4) await sanityEvent(actor, 2, '', t('ReasonCritical'));
}

// Cure one tracked effect (GM side): roll scars, drop child effects.
async function cureEffect(actor, effect, { silent = false } = {}) {
  const f = effect.flags[ID] ?? {};
  const lines = [`<p>${t('Cured', { name: esc(actor.name), effect: esc(effect.name) })}</p>`];
  const horrible = chance(f.horrible, rollDie), scar = horrible || chance(f.scar, rollDie);
  if (scar) {
    const z = await drawZone();
    if (z) {
      await addEffect(actor, horrible
        ? { kind: 'scar', name: `${t('ScarHorrible')}: ${z.name}`, text: z.horrible, tier: 'Permanente', data: { perm: 'scar', zone: z.name } }
        : { kind: 'scar', name: `${t('Scar')}: ${z.name}`, text: t('ScarText'), tier: '—' });
      lines.push(`<p>${horrible ? t('ScarHorrible') : t('Scar')}: <b>${esc(z.name)}</b></p>`);
    }
  }
  if (f.perm === 'scar' && f.zone) await addEffect(actor, { kind: 'scar', name: `${t('Scar')}: ${f.zone}`, text: t('ScarText'), tier: '—' });
  const kids = actor.effects.filter(e => e.getFlag(ID, 'parent') === effect.id).map(e => e.id);
  await actor.deleteEmbeddedDocuments('ActiveEffect', [effect.id, ...kids]);
  if (!silent) await say(lines.join(''), actor);
}

/* ---------- sanity ---------- */
const getSan = a => ({ value: 100, max: 100, low: 100, known: [], counts: {}, restUsed: false, reliefUsed: false, ...(a.getFlag(ID, 'san') ?? {}) });
const saveSan = (a, s) => a.update({ [`flags.${ID}.san`]: s });

async function changeSanity(actor, delta, ctx = {}) {
  if (delta < 0 && !game.user.isGM) return request('sanity', { uuid: actor.uuid, delta, ctx });
  const before = getSan(actor);
  const { state, res } = applySanity(before, delta, ctx);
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
  const cur = fx(actor, 'limit');
  if (value <= 20 && !cur.length) await addEffect(actor, { kind: 'limit', name: t('Limit'), text: t('LimitText') });
  if (value > 20 && cur.length) await actor.deleteEmbeddedDocuments('ActiveEffect', cur.map(e => e.id));
}
// GM: event with WIS save. idx 0..4 (minor..extreme)
async function sanityEvent(actor, idx, horror = '', reason = '') {
  const L = parseLoss(set('lossTable'))[idx];
  if (!L) return;
  const s = getSan(actor);
  const advantage = knownAdv(idx, horror, s.known);
  const rolls = await actor.rollSavingThrow({ ability: 'wis', target: L.dc, advantage }, { configure: false }, {
    data: { flavor: `${t('SanSave')} · ${t(`Event.${EVENT_KEYS[idx]}`)} (CD ${L.dc})${horror ? ` · ${esc(horror)}` : ''}${advantage ? ` · ${t('KnownAdv')}` : ''}` }
  });
  const r = rolls?.[0];
  const ok = r ? (r.isSuccess ?? r.total >= L.dc) : false;
  const loss = ok ? L.ok : L.fail;
  if (loss) await changeSanity(actor, -loss, { horror, reason: reason || t(`Event.${EVENT_KEYS[idx]}`) });
  else await say(`<p>${t('NoLoss', { name: esc(actor.name) })}</p>`, actor);
}

/* ---------- recovery ---------- */
async function recover(actor, what) {
  const R = parseRecovery(set('recovery')), s = getSan(actor);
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
  const item = activity.item;
  if (item?.type !== 'spell') return;
  const kind = spellKind(item.identifier, item.system.activities?.map(a => a.type) ?? [activity.type]);
  const level = (item.system.level ?? 0) + (usage?.scaling || 0), identifier = item.identifier;
  const targets = forced ?? [...game.user.targets].map(tk => tk.actor).filter(Boolean);
  for (const actor of targets) {
    const options = fx(actor, ['injury', 'limb', 'scar']).filter(e => canCure({ kind, level, identifier }, { ...e.flags[ID], tier: e.getFlag(ID, 'tier') }));
    const sanity = kind === 'greater';
    if (!options.length && !sanity) continue;
    const radios = options.map((e, i) => `<label class="wsm-opt"><input type="radio" name="pick" value="${e.id}" ${i ? '' : 'checked'}> ${esc(e.name)} <small>(${esc(e.getFlag(ID, 'tier'))})</small></label>`).join('')
      + (sanity ? `<label class="wsm-opt"><input type="radio" name="pick" value="__san" ${options.length ? '' : 'checked'}> ${t('GreaterSanity', { n: parseRecovery(set('recovery')).greater })}</label>` : '')
      + `<label class="wsm-opt"><input type="radio" name="pick" value=""> ${t('Nothing')}</label>`;
    const pick = await DialogV2.prompt({
      window: { title: t('SpellCure', { name: actor.name }) },
      content: `<p>${t('SpellCureHint', { spell: esc(item.name), level })}</p>${radios}`,
      ok: { label: t('Apply'), callback: (ev, btn) => btn.form.elements.pick.value },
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
  const pcs = only ? [only] : canvas?.ready ? canvas.tokens.controlled.map(tk => tk.actor).filter(Boolean) : [];
  const pool = pcs.length ? pcs : game.actors.filter(a => a.type === 'character' && a.hasPlayerOwner);
  if (!pool.length) return ui.notifications.warn(t('NoTargets'));
  const L = parseLoss(set('lossTable'));
  const known = [...new Set(game.actors.contents.flatMap(a => getSan(a).known))];
  const res = await DialogV2.prompt({
    window: { title: t('EventTitle'), icon: 'fa-solid fa-brain' },
    content: `<div class="wsm-form">
      <label>${t('EventLevel')} <select name="lvl">${EVENT_KEYS.map((k, i) => `<option value="${i}">${t(`Event.${k}`)} (${L[i]?.fail}/${L[i]?.ok}, CD ${L[i]?.dc})</option>`).join('')}</select></label>
      <label>${t('Horror')} <input name="horror" list="wsm-known" placeholder="${t('HorrorHint')}"><datalist id="wsm-known">${known.map(k => `<option value="${esc(k)}">`).join('')}</datalist></label>
      <fieldset><legend>${t('Targets')}</legend>${pool.map(a => `<label class="wsm-opt"><input type="checkbox" name="a" value="${a.uuid}" checked> ${esc(a.name)} (${getSan(a).value})</label>`).join('')}</fieldset></div>`,
    ok: { label: t('Apply'), callback: (ev, btn) => { const f = btn.form.elements; return { lvl: Number(f.lvl.value), horror: f.horror.value.trim(), ids: [...btn.form.querySelectorAll('input[name=a]:checked')].map(i => i.value) }; } },
    rejectClose: false
  });
  if (!res) return;
  for (const uuid of res.ids) { const a = await fromUuid(uuid); if (a) await sanityEvent(a, res.lvl, res.horror); }
}
async function manualInjuryDialog(actor, hit) {
  const type = await DialogV2.prompt({
    window: { title: t('ManualTitle', { name: actor.name }) },
    content: `<p>${t('ManualHint')}</p><select name="type">${DMG.map(d => `<option value="${d}">${esc(game.i18n.localize(CONFIG.DND5E.damageTypes[d]?.label ?? d))}</option>`).join('')}</select>
      <label class="wsm-opt"><input type="checkbox" name="crit" ${hit?.crit ? 'checked' : ''}> ${t('Crit')}</label>`,
    ok: { label: t('Roll'), callback: (ev, btn) => ({ type: btn.form.elements.type.value, crit: btn.form.elements.crit.checked }) },
    rejectClose: false
  });
  if (type) await applyInjury(actor, { ...type, over: hit?.over ?? 0 });
}

class TablesConfig extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: `${ID}-tables`, tag: 'form', classes: [ID],
    window: { title: 'WSM.TablesConfig', icon: 'fa-solid fa-table-list' }, position: { width: 520 },
    form: { handler: TablesConfig.#save, closeOnSubmit: true },
    actions: { recreate: TablesConfig.#recreate }
  };
  static PARTS = { main: { template: `modules/${ID}/templates/tables.hbs` } };
  async _prepareContext() {
    const cur = set('tables') ?? {};
    const tables = game.tables.contents.map(tb => ({ uuid: tb.uuid, name: tb.name }));
    return { rows: TABLE_KEYS.map(key => ({ key, label: t(`Key.${key}`), options: tables.map(o => ({ ...o, sel: o.uuid === (cur[key] ?? getTable(key)?.uuid) })) })) };
  }
  static async #save(ev, form, fd) { await game.settings.set(ID, 'tables', foundry.utils.expandObject(fd.object).t ?? {}); }
  static async #recreate() { await createDefaultTables(); this.render(); }
}

/* ---------- sheet panel ---------- */
function panel(actor) {
  const s = getSan(actor), gm = game.user.isGM, R = parseRecovery(set('recovery'));
  const list = (kinds, title) => {
    const es = fx(actor, kinds);
    return `<div class="wsm-list"><h4>${title}</h4>${es.length ? `<ul>${es.map(e => `<li data-tooltip="${esc(e.description)}"><span>${esc(e.name)}</span>${e.getFlag(ID, 'tier') && e.getFlag(ID, 'tier') !== '—' ? ` <small>${esc(e.getFlag(ID, 'tier'))}</small>` : ''}${gm ? `<a data-wsm="cure" data-id="${e.id}" data-tooltip="${t('Treat')}"><i class="fa-solid fa-kit-medical"></i></a>` : ''}</li>`).join('')}</ul>` : `<p class="wsm-none">—</p>`}</div>`;
  };
  return `<section class="wsm-panel">
    <div class="wsm-head"><b>${t('Sanity')}</b>
      ${gm ? `<input type="number" data-wsm="value" value="${s.value}" min="0" max="${s.max}"> / <input type="number" data-wsm="max" value="${s.max}" min="0" max="100">` : `<span class="wsm-val">${s.value} / ${s.max}</span>`}
      <span class="wsm-lvl">${t(`Level.${levelKey(s.value)}`)}</span></div>
    <div class="wsm-btns">
      <button type="button" data-wsm="relief" ${s.reliefUsed ? 'disabled' : ''} data-tooltip="${t('ReliefHint', { n: R.relief })}">${t('Relief')} +${R.relief}</button>
      ${gm ? `<button type="button" data-wsm="milestone">${t('Milestone')} +${R.milestone}</button><button type="button" data-wsm="therapy">${t('Therapy')} +${R.therapy}</button><button type="button" data-wsm="event" data-tooltip="${t('EventTitle')}"><i class="fa-solid fa-brain"></i></button>` : ''}
    </div>
    ${list(['injury', 'limb', 'scar'], t('Injuries'))}
    ${list(['trait', 'episode', 'limit'], t('Mind'))}
    <div class="wsm-known"><b>${t('Known')}:</b> ${gm ? `<input type="text" data-wsm="known" value="${esc(s.known.join(', '))}" placeholder="${t('KnownHint')}">` : esc(s.known.join(', ') || '—')}</div>
  </section>`;
}
function bindPanel(root, actor) {
  root.querySelectorAll('[data-wsm]').forEach(el => {
    const k = el.dataset.wsm;
    const on = el.tagName === 'INPUT' ? 'change' : 'click';
    el.addEventListener(on, async ev => {
      ev.preventDefault(); ev.stopPropagation();
      const s = getSan(actor);
      if (k === 'value') return changeSanity(actor, Number(el.value) - s.value, { reason: t('Manual') });
      if (k === 'max') return saveSan(actor, { ...s, max: Math.clamp(Number(el.value) || 0, 0, 100), value: Math.min(s.value, Number(el.value) || 0) });
      if (k === 'known') return saveSan(actor, { ...s, known: el.value.split(',').map(x => x.trim()).filter(Boolean) });
      if (k === 'cure') return request('cure', { uuid: actor.uuid, effectId: el.dataset.id });
      if (k === 'event') return eventDialog(actor);
      return game.user.isGM || k === 'relief' ? recover(actor, k) : null;
    });
    if (on === 'change') el.addEventListener('click', ev => ev.stopPropagation());
  });
}
function inject(app, el) {
  const actor = app.document ?? app.actor;
  if (!actor || !['character', 'npc'].includes(actor.type) || !actor.testUserPermission(game.user, 'OBSERVER')) return;
  const root = el instanceof HTMLElement ? el : el?.[0];
  if (!root) return;
  root.querySelector('.wsm-panel')?.remove();
  // dnd5e sheet: end of the left sidebar (below favorites; the death tray overlaps right under the card); Tidy: top of Attributes tab
  const side = root.querySelector('.sidebar[data-application-part=sidebar]');
  const host = side ?? ['[data-tab-contents-for="attributes"]', '.tidy-tab.attributes', '.window-content'].map(q => root.querySelector(q)).find(Boolean);
  if (!host) return;
  host.insertAdjacentHTML(side ? 'beforeend' : 'afterbegin', panel(actor));
  bindPanel(root.querySelector('.wsm-panel'), actor);
}

/* ---------- hooks ---------- */
Hooks.once('init', () => {
  const reg = (k, o) => game.settings.register(ID, k, { scope: 'world', config: true, name: `WSM.Set.${k}.n`, hint: `WSM.Set.${k}.h`, ...o });
  reg('injuryTargets', { type: String, default: 'pc', choices: { pc: 'WSM.Set.injuryTargets.pc', all: 'WSM.Set.injuryTargets.all', none: 'WSM.Set.injuryTargets.none' } });
  reg('manualPrompt', { type: Boolean, default: true });
  reg('lossTable', { type: String, default: '1/0/10;3/1/12;5/2/14;10/5/16;20/10/18' });
  reg('recovery', { type: String, default: '1;1;5;3;10' });
  game.settings.register(ID, 'tables', { scope: 'world', config: false, type: Object, default: {} });
  game.settings.registerMenu(ID, 'tablesMenu', { name: 'WSM.TablesConfig', label: 'WSM.TablesConfigBtn', icon: 'fa-solid fa-table-list', type: TablesConfig, restricted: true });
});

Hooks.once('ready', async () => {
  game.modules.get(ID).api = { applyInjury, sanityEvent, changeSanity, recover, cureEffect, eventDialog, createDefaultTables, drawResult, getSan, spellCure: onSpell };
  game.socket.on(`module.${ID}`, ({ op, args }) => isMainGM() && OPS[op]?.(args));
  if (isMainGM() && !game.tables.some(tb => tb.getFlag(ID, 'key'))) await createDefaultTables();
});

// remember the dominant damage type of this application
Hooks.on('dnd5e.calculateDamage', (actor, damages, options) => {
  const best = [...damages].filter(d => DMG.includes(d.type)).sort((a, b) => b.value - a.value)[0];
  if (best) options[ID] = { type: best.type };
});
Hooks.on('dnd5e.preApplyDamage', (actor, amount, updates, options) => {
  const hp = actor.system.attributes.hp, next = updates['system.attributes.hp.value'];
  if (!eligible(actor) || !(hp.value > 0 && next <= 0)) return;
  const msg = options.origin ?? options.originatingMessage;
  const crit = !!msg?.rolls?.some(r => r.isCritical);
  updates[`flags.${ID}.hit`] = { type: options[ID]?.type ?? null, crit, over: Math.max(0, amount - hp.value - (hp.temp ?? 0)), t: Date.now() };
});
Hooks.on('dnd5e.damageActor', (actor, changes, update) => {
  if (!isMainGM() || !eligible(actor)) return;
  const cur = actor.system.attributes.hp.value, prev = cur - changes.hp;
  if (!(prev > 0 && cur <= 0)) return;
  const hit = foundry.utils.getProperty(update, `flags.${ID}.hit`);
  if (hit?.type) return applyInjury(actor, hit);
  if (set('manualPrompt')) return manualInjuryDialog(actor, hit);
});
Hooks.on('dnd5e.postUseActivity', (activity, usage) => { onSpell(activity, usage); });
Hooks.on('dnd5e.restCompleted', async (actor, result) => {
  if (!result?.longRest || !actor.isOwner) return; // fires only on the resting client
  const s = getSan(actor), R = parseRecovery(set('recovery'));
  await saveSan(actor, { ...s, reliefUsed: false, restUsed: true });
  if (!s.restUsed && R.rest) await changeSanity(actor, R.rest, { reason: t('Rest') });
});
Hooks.on('getSceneControlButtons', controls => {
  const tools = controls.tokens?.tools;
  if (tools) tools[`${ID}-event`] = { name: `${ID}-event`, title: 'WSM.EventTitle', icon: 'fa-solid fa-brain', order: 99, button: true, visible: game.user.isGM, onChange: () => eventDialog() };
});
Hooks.on('renderActorSheetV2', (app, el) => inject(app, el));
// re-render open sheets when our flags/effects change
const rerender = doc => { const a = doc?.parent?.documentName === 'Actor' ? doc.parent : doc; if (a?.sheet?.rendered) a.sheet.render(); };
for (const h of ['createActiveEffect', 'deleteActiveEffect']) Hooks.on(h, e => e.getFlag(ID, 'kind') && rerender(e));
