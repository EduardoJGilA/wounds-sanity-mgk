import './style.css';
import { getDefaultData } from './data.js';
import {
  DEFAULT_RULES, EVENT_KEYS,
  applySanity, canCure, chance, clean, gravity, hpNote, injuryRoll, knownAdv,
  levelKey, normalizeRules, parseChatCommand, parseLoss, parseRecovery, parseTags,
  spellKind, stripHtml, tierKey, tierRank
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
  speaker: actor ? ChatMessage.getSpeaker({ actor }) : ChatMessage.getSpeaker(),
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
  if (!rules.sanityEnabled) return false;
  const L = rules.loss[idx];
  if (!L) return false;
  const s = getSan(actor);
  const advantage = knownAdv(idx, horror, s.known, rules);
  const rolls = await actor.rollSavingThrow(
    { ability: rules.saveAbility, target: L.dc, ...(advantage ? { advantage: true } : {}) },
    { configure: false },
    { data: { flavor: `${t('SanSave')} · ${t(`Event.${EVENT_KEYS[idx]}`)} (${t('DC')} ${L.dc})${horror ? ` · ${esc(horror)}` : ''}${advantage ? ` · ${t('KnownAdv')}` : ''}` } }
  );
  const r = rolls?.[0];
  if (!r) return false;
  const ok = r.isSuccess ?? r.total >= L.dc;
  const loss = ok ? L.ok : L.fail;
  if (loss) await changeSanity(actor, -loss, { horror, reason: reason || t(`Event.${EVENT_KEYS[idx]}`) });
  else await say(`<p>${t('NoLoss', { name: esc(actor.name) })}</p>`, actor);
  return true;
}

/* ---------- recovery ---------- */
async function recover(actor, what, customAmount = null) {
  const rules = getRules();
  if (!rules.sanityEnabled) return false;
  const R = rules.recovery, s = getSan(actor);
  const amt = customAmount ?? R[what] ?? 0;
  if (what === 'relief') {
    if (s.reliefUsed) { ui.notifications.warn(t('ReliefUsed')); return false; }
    await saveSan(actor, { ...s, reliefUsed: true });
    await changeSanity(actor, amt, { reason: t('Relief') });
    return true;
  }
  if (what === 'milestone') {
    await saveSan(actor, { ...s, restUsed: false });
    await changeSanity(actor, amt, { reason: t('Milestone') });
    return true;
  }
  if (what === 'therapy') { await changeSanity(actor, amt, { reason: t('Therapy') }); return true; }
  if (what === 'greater') { await changeSanity(actor, amt, { reason: t('Greater') }); return true; }
  return false;
}

/* ---------- interactive chat cards & slash commands ---------- */
function renderCardHtml(card) {
  const claimed = card.claimed ?? [];
  const claimedLine = claimed.length
    ? `<div class="wsm-chat-claimed"><i class="fa-solid fa-check"></i> ${esc(t('Chat.Claimed', { names: claimed.map(c => c.name).join(', ') }))}</div>`
    : '';
  if (card.kind === 'sanity') {
    const rules = getRules();
    const L = rules.loss[card.level] ?? rules.loss[0];
    const lvlLabel = t(`Event.${EVENT_KEYS[card.level] ?? 'minor'}`);
    const abLabel = rules.saveAbility.toUpperCase();
    const meta = t('Chat.SaveMeta', { ability: abLabel, dc: t('DC'), target: L.dc, fail: L.fail, ok: L.ok });
    return `<div class="wsm-chat-card wsm-chat-sanity">
      <div class="wsm-chat-head">
        <i class="fa-solid fa-brain"></i>
        <span class="wsm-chat-title">${esc(t('Chat.SaveTitle', { level: lvlLabel }))}</span>
        <span class="wsm-chat-badge">${esc(abLabel)} ${esc(t('DC'))} ${L.dc}</span>
      </div>
      <p class="wsm-chat-desc">${esc(meta)}${card.horror ? ` · <b>${esc(card.horror)}</b>` : ''}</p>
      <div class="wsm-chat-actions">
        <button type="button" class="wsm-chat-btn wsm-chat-primary" data-wsm-card-action="claim"><i class="fa-solid fa-dice-d20"></i> ${esc(t('Chat.SaveBtn'))}</button>
        <button type="button" class="wsm-chat-btn wsm-chat-gm" data-wsm-card-action="selected"><i class="fa-solid fa-users"></i> ${esc(t('Chat.ApplySelected'))}</button>
      </div>
      ${claimedLine}
    </div>`;
  }
  const metaMap = {
    therapy: { icon: 'fa-solid fa-hand-holding-heart', title: t('Chat.TherapyTitle'), desc: t('Chat.TherapyDesc', { n: card.amount }), btn: t('Chat.TherapyBtn', { n: card.amount }) },
    milestone: { icon: 'fa-solid fa-award', title: t('Chat.MilestoneTitle'), desc: t('Chat.MilestoneDesc', { n: card.amount }), btn: t('Chat.MilestoneBtn', { n: card.amount }) },
    relief: { icon: 'fa-solid fa-mug-hot', title: t('Chat.ReliefTitle'), desc: t('Chat.ReliefDesc', { n: card.amount }), btn: t('Chat.ReliefBtn', { n: card.amount }) }
  }[card.kind];
  if (!metaMap) return '';
  return `<div class="wsm-chat-card wsm-chat-${esc(card.kind)}">
    <div class="wsm-chat-head">
      <i class="${metaMap.icon}"></i>
      <span class="wsm-chat-title">${esc(metaMap.title)}</span>
      <span class="wsm-chat-badge">+${card.amount}</span>
    </div>
    <p class="wsm-chat-desc">${esc(metaMap.desc)}</p>
    <div class="wsm-chat-actions">
      <button type="button" class="wsm-chat-btn wsm-chat-primary" data-wsm-card-action="claim"><i class="${metaMap.icon}"></i> ${esc(metaMap.btn)}</button>
      <button type="button" class="wsm-chat-btn wsm-chat-gm" data-wsm-card-action="selected"><i class="fa-solid fa-users"></i> ${esc(t('Chat.ApplySelected'))}</button>
    </div>
    ${claimedLine}
  </div>`;
}

async function postActionCard(card) {
  const payload = { claimed: [], ...card };
  return ChatMessage.create({
    content: renderCardHtml(payload),
    speaker: ChatMessage.getSpeaker(),
    flags: { [ID]: { card: payload } }
  });
}

async function markCardClaimed(messageId, actorUuid, actorName) {
  const msg = game.messages.get(messageId);
  const card = msg?.getFlag(ID, 'card');
  if (!card) return;
  const claimed = [...(card.claimed ?? [])];
  if (!claimed.some(c => c.uuid === actorUuid)) claimed.push({ uuid: actorUuid, name: actorName });
  const next = { ...card, claimed };
  await msg.update({ content: renderCardHtml(next), [`flags.${ID}.card`]: next });
}

function resolveClickActor() {
  const controlled = canvas?.ready ? canvas.tokens.controlled.map(tk => tk.actor).filter(Boolean) : [];
  if (controlled.length) return controlled[0];
  if (game.user.character) return game.user.character;
  return null;
}

async function handleCardClick(message, mode) {
  const card = message.getFlag(ID, 'card');
  if (!card) return;
  let actors = [];
  if (mode === 'selected') {
    if (!game.user.isGM) return;
    actors = canvas?.ready ? canvas.tokens.controlled.map(tk => tk.actor).filter(Boolean) : [];
  } else {
    const a = resolveClickActor();
    if (a) actors = [a];
  }
  if (!actors.length) return ui.notifications.warn(t('Chat.NoActor'));
  for (const actor of actors) {
    if (!game.user.isGM && !actor.isOwner) continue;
    if ((card.claimed ?? []).some(c => c.uuid === actor.uuid)) {
      ui.notifications.warn(t('Chat.AlreadyClaimed', { name: actor.name }));
      continue;
    }
    if (card.kind === 'sanity') {
      const ok = await sanityEvent(actor, card.level, card.horror ?? '');
      if (ok) request('markClaimed', { messageId: message.id, actorUuid: actor.uuid, actorName: actor.name });
    } else {
      request('claimCard', { messageId: message.id, actorUuid: actor.uuid });
    }
  }
}

async function handleChatCommand(parsed) {
  const rules = getRules();
  if (parsed.cmd === 'help') {
    await ChatMessage.create({
      content: `<div class="wsm-chat-card"><div class="wsm-chat-head"><i class="fa-solid fa-terminal"></i><span class="wsm-chat-title">${esc(t('Chat.HelpTitle'))}</span></div><p class="wsm-chat-desc"><code>${esc(t('Chat.HelpBody'))}</code></p></div>`,
      whisper: [game.user.id]
    });
    return;
  }
  if (parsed.cmd === 'therapy' || parsed.cmd === 'milestone') {
    if (!game.user.isGM) return ui.notifications.warn(t('Chat.GMOnly'));
    const amount = parsed.amount ?? rules.recovery[parsed.cmd];
    return postActionCard({ kind: parsed.cmd, amount });
  }
  if (parsed.cmd === 'relief') {
    const amount = parsed.amount ?? rules.recovery.relief;
    if (game.user.isGM) return postActionCard({ kind: 'relief', amount });
    const a = resolveClickActor();
    if (!a) return ui.notifications.warn(t('Chat.NoActor'));
    return recover(a, 'relief', amount);
  }
  if (parsed.cmd === 'sanity') {
    if (!game.user.isGM) return ui.notifications.warn(t('Chat.GMOnly'));
    if (parsed.level === null) return eventDialog();
    return postActionCard({ kind: 'sanity', level: parsed.level, horror: parsed.horror ?? '' });
  }
  if (parsed.cmd === 'wound') {
    if (!game.user.isGM) return ui.notifications.warn(t('Chat.GMOnly'));
    const targets = canvas?.ready ? canvas.tokens.controlled.map(tk => tk.actor).filter(Boolean) : [];
    if (!targets.length) return ui.notifications.warn(t('Chat.NoActor'));
    if (parsed.type) {
      for (const a of targets) await applyInjury(a, { type: parsed.type });
      return;
    }
    return manualInjuryDialog(targets[0]);
  }
}

/* ---------- socket (players -> GM) ---------- */
const OPS = {
  async sanity({ uuid, delta, ctx }) { const a = await fromUuid(uuid); if (a) await changeSanity(a, delta, ctx); },
  async cure({ uuid, effectId }) { const a = await fromUuid(uuid), e = a?.effects.get(effectId); if (e?.getFlag(ID, 'kind')) await cureEffect(a, e); },
  async recover({ uuid, what, amount }) { const a = await fromUuid(uuid); if (a) await recover(a, what, amount); },
  async claimCard({ messageId, actorUuid }) {
    const msg = game.messages.get(messageId), card = msg?.getFlag(ID, 'card');
    const a = await fromUuid(actorUuid);
    if (!card || !a || (card.claimed ?? []).some(c => c.uuid === actorUuid)) return;
    const ok = await recover(a, card.kind, card.amount);
    if (ok) await markCardClaimed(messageId, a.uuid, a.name);
  },
  async markClaimed({ messageId, actorUuid, actorName }) { await markCardClaimed(messageId, actorUuid, actorName); }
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

/* ---------- Sanity & Wounds Quick Inspector (on clicking SAN stat) ---------- */
async function openSanityInspector(actor) {
  const rules = getRules();
  const s = getSan(actor), gm = game.user.isGM, owner = actor.isOwner || gm, R = rules.recovery;
  const wounds = fx(actor, ['injury', 'limb', 'scar']);
  const mind = fx(actor, ['trait', 'episode', 'limit']);
  const renderList = (items, title) => `<div class="wsm-insp-group"><h4>${esc(title)}</h4>${
    items.length
      ? `<ul>${items.map(e => `<li data-tooltip="${esc(stripHtml(e.description))}"><span>${esc(e.name)}</span>${tierKey(e.getFlag(ID, 'tier')) !== 'none' ? `<small>${esc(tierLabel(e.getFlag(ID, 'tier')))}</small>` : ''}${gm ? `<button type="button" class="wsm-mini-btn" data-wsm-cure="${esc(e.id)}" data-tooltip="${esc(t('Treat'))}"><i class="fa-solid fa-kit-medical"></i></button>` : ''}</li>`).join('')}</ul>`
      : `<p class="wsm-none">—</p>`
  }</div>`;

  const content = `<div class="wsm-insp">
    ${rules.sanityEnabled ? `
      <div class="wsm-insp-stat">
        <div class="wsm-insp-nums">
          ${gm
            ? `<label>${esc(t('SanCurrent'))}<input type="number" name="val" value="${s.value}" min="0" max="${s.max}"></label>
               <label>${esc(t('SanMax'))}<input type="number" name="max" value="${s.max}" min="0" max="100"></label>`
            : `<span class="wsm-insp-big">${s.value} <small>/ ${s.max}</small></span>`}
        </div>
        <span class="wsm-insp-state">${esc(t(`Level.${levelKey(s.value)}`))}</span>
      </div>
      <div class="wsm-insp-actions">
        ${R.relief > 0 ? `<button type="button" data-wsm-act="relief" ${!owner || s.reliefUsed ? 'disabled' : ''} data-tooltip="${esc(t('ReliefHint', { n: R.relief }))}"><i class="fa-solid fa-mug-hot"></i> ${esc(t('Relief'))} +${R.relief}</button>` : ''}
        ${gm ? `<button type="button" data-wsm-act="event"><i class="fa-solid fa-brain"></i> ${esc(t('EventTitle'))}</button>` : ''}
        ${gm && rules.woundsEnabled ? `<button type="button" data-wsm-act="wound"><i class="fa-solid fa-heart-crack"></i> ${esc(t('Injuries'))}</button>` : ''}
      </div>
      <label class="wsm-insp-known">${esc(t('Known'))}
        ${gm
          ? `<input type="text" name="known" value="${esc(s.known.join(', '))}" placeholder="${esc(t('KnownHint'))}">`
          : `<span class="wsm-insp-known-val">${esc(s.known.join(', ') || '—')}</span>`}
      </label>
    ` : ''}
    ${rules.woundsEnabled ? renderList(wounds, t('Injuries')) : ''}
    ${rules.sanityEnabled ? renderList(mind, t('Mind')) : ''}
  </div>`;

  const res = await DialogV2.prompt({
    window: { title: t('SanInspector', { name: actor.name }), icon: 'fa-solid fa-brain' },
    content,
    ok: {
      label: gm ? t('Save') : t('Cancel'),
      callback: (ev, btn) => {
        if (!gm) return null;
        const f = btn.form.elements;
        return {
          val: f.val ? Number(f.val.value) : null,
          max: f.max ? Number(f.max.value) : null,
          known: f.known ? f.known.value : null
        };
      }
    },
    render: (ev, dialog) => {
      const root = dialog.element;
      root.querySelectorAll('[data-wsm-cure]').forEach(b => b.addEventListener('click', async e => {
        e.preventDefault();
        await request('cure', { uuid: actor.uuid, effectId: b.dataset.wsmCure });
        b.closest('li')?.remove();
      }));
      root.querySelector('[data-wsm-act="relief"]')?.addEventListener('click', async e => {
        e.preventDefault();
        if (await recover(actor, 'relief')) dialog.close();
      });
      root.querySelector('[data-wsm-act="event"]')?.addEventListener('click', e => {
        e.preventDefault();
        dialog.close();
        eventDialog(actor);
      });
      root.querySelector('[data-wsm-act="wound"]')?.addEventListener('click', e => {
        e.preventDefault();
        dialog.close();
        manualInjuryDialog(actor);
      });
    },
    rejectClose: false
  });

  if (!res || !gm) return;
  const cur = getSan(actor);
  const newMax = res.max !== null ? Math.clamp(res.max || 0, 0, 100) : cur.max;
  const newKnown = res.known !== null ? res.known.split(',').map(x => x.trim()).filter(Boolean) : cur.known;
  const clampedCur = Math.min(cur.value, newMax);
  await saveSan(actor, { ...cur, max: newMax, value: clampedCur, known: newKnown });
  if (res.val !== null && res.val !== clampedCur) {
    await changeSanity(actor, res.val - clampedCur, { reason: t('Manual') });
  } else {
    await syncLimit(actor, clampedCur);
  }
}

/* ---------- safe DOM sheet integration (Native SAN ability card + compact chips) ---------- */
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

const sanTone = (val, max) => {
  const pct = max > 0 ? (val / max) * 100 : 0;
  return pct <= 20 ? 'critical' : pct <= 40 ? 'low' : pct <= 60 ? 'mid' : 'ok';
};

function buildSanityTooltip(actor, s) {
  const lvl = t(`Level.${levelKey(s.value)}`);
  const lines = [`${t('Sanity')}: ${s.value} / ${s.max} (${lvl})`];
  if (s.known.length) lines.push(`${t('Known')}: ${s.known.join(', ')}`);
  const mind = fx(actor, ['trait', 'episode', 'limit']);
  if (mind.length) lines.push(`${t('Mind')}: ${mind.map(e => e.name).join(', ')}`);
  lines.push(t('SanCardHint'));
  return lines.join('\n');
}

function populateSanBadge(card, actor, s, editable) {
  const gm = game.user.isGM;
  const open = ev => { ev.preventDefault(); ev.stopPropagation(); openSanityInspector(actor); };
  card.classList.add('wsm-san-badge');
  card.dataset.wsmTone = sanTone(s.value, s.max);
  card.dataset.tooltip = buildSanityTooltip(actor, s);

  const label = dom('a', { class: 'label wsm-san-label', role: 'button', text: t('SanAbbr'), on: { click: open } });
  const mod = dom('div', { class: 'mod wsm-san-val', text: String(s.value), on: { click: open } });
  const score = editable && gm
    ? dom('div', { class: 'score wsm-san-score' },
        dom('input', {
          type: 'text', inputmode: 'numeric', class: 'uninput', value: String(s.value),
          on: {
            click: ev => ev.stopPropagation(),
            change: ev => {
              ev.stopPropagation();
              const n = Number(ev.currentTarget.value);
              if (Number.isFinite(n)) changeSanity(actor, n - getSan(actor).value, { reason: t('Manual') });
            }
          }
        })
      )
    : dom('div', { class: 'score wsm-san-score', text: `/${s.max}`, on: { click: open } });

  card.replaceChildren(label, mod, score);
}

function injectSanityStat(root, actor, editable) {
  const s = getSan(actor);
  // 1. Official dnd5e Character Sheet (.ability-scores)
  const abSection = root.querySelector('section.ability-scores');
  if (abSection) {
    abSection.querySelector('[data-wsm-san="1"]')?.remove();
    const nativeSan = abSection.querySelector('.ability-score[data-ability="san"]');
    if (nativeSan) {
      populateSanBadge(nativeSan, actor, s, editable);
      return true;
    }
    const topRow = abSection.querySelector('.rows .top');
    if (topRow) {
      if (abSection.classList.contains('optional-ability-0')) {
        abSection.classList.replace('optional-ability-0', 'optional-ability-1');
        root.querySelector('.sheet-header > .left')?.classList.add('optional-ability-1');
      }
      const badge = dom('div', { class: 'ability-score flipped', dataset: { ability: 'san', wsmSan: '1' } });
      populateSanBadge(badge, actor, s, editable);
      topRow.append(badge);
      return true;
    }
  }

  // 2. Tidy5e or NPC sheet with native [data-ability="san"]
  const anySan = root.querySelector('.ability-scores [data-ability="san"], .abilities [data-ability="san"], .ability-score[data-ability="san"]');
  if (anySan) {
    populateSanBadge(anySan, actor, s, editable);
    return true;
  }

  // 3. Fallback compact stat tile for Tidy5e / NPC / custom sheets
  root.querySelector('.wsm-san-tile')?.remove();
  const abHost = ['.abilities-container', '.ability-scores', '.abilities', '.sidebar[data-application-part=sidebar]'].map(q => root.querySelector(q)).find(Boolean);
  if (!abHost) return false;
  const tile = dom('button', {
    type: 'button',
    class: 'wsm-san-tile',
    dataset: { wsmTone: sanTone(s.value, s.max), tooltip: buildSanityTooltip(actor, s) },
    on: { click: ev => { ev.preventDefault(); ev.stopPropagation(); openSanityInspector(actor); } }
  },
    dom('span', { class: 'wsm-san-tile-lbl', text: t('SanAbbr') }),
    dom('span', { class: 'wsm-san-tile-val', text: `${s.value}/${s.max}` })
  );
  abHost.append(tile);
  return true;
}

function injectStatusChips(root, actor) {
  root.querySelector('.wsm-strip')?.remove();
  const rules = getRules();
  const wounds = rules.woundsEnabled ? fx(actor, ['injury', 'limb', 'scar']) : [];
  const mind = rules.sanityEnabled ? fx(actor, ['trait', 'episode', 'limit']) : [];
  if (!wounds.length && !mind.length) return;

  const gm = game.user.isGM;
  const mkChip = (e, cls, iconCls) => {
    const tk = tierKey(e.getFlag(ID, 'tier'));
    return dom('li', { class: `wsm-pill ${cls}`, dataset: { tooltip: stripHtml(e.description) } },
      dom('i', { class: iconCls }),
      dom('span', { class: 'wsm-pill-name', text: e.name }),
      tk !== 'none' ? dom('small', { class: 'wsm-pill-tier', text: tierLabel(tk) }) : null,
      gm ? dom('button', {
        type: 'button', class: 'wsm-pill-cure', dataset: { tooltip: t('Treat') },
        on: { click: ev => { ev.preventDefault(); ev.stopPropagation(); request('cure', { uuid: actor.uuid, effectId: e.id }); } }
      }, dom('i', { class: 'fa-solid fa-kit-medical' })) : null
    );
  };

  const strip = dom('div', { class: 'wsm-strip' },
    dom('ul', { class: 'wsm-pills' }, [
      ...wounds.map(e => mkChip(e, 'wsm-pill-wound', 'fa-solid fa-heart-crack')),
      ...mind.map(e => mkChip(e, 'wsm-pill-mind', 'fa-solid fa-brain'))
    ])
  );
  const side = root.querySelector('.sidebar[data-application-part=sidebar]');
  const host = side ?? ['[data-tab-contents-for="attributes"]', '.tidy-tab.attributes', '.window-content'].map(q => root.querySelector(q)).find(Boolean);
  if (!host) return;
  if (side) host.append(strip);
  else host.prepend(strip);
}

function inject(app, el) {
  const actor = app.document ?? app.actor;
  if (!actor || !['character', 'npc'].includes(actor.type) || !actor.testUserPermission(game.user, 'OBSERVER')) return;
  const root = el instanceof HTMLElement ? el : el?.[0];
  if (!root) return;
  const rules = getRules();
  const editable = Boolean(app.isEditMode || app._mode === 2);
  if (rules.sanityEnabled && (actor.type === 'character' || actor.getFlag(ID, 'san'))) {
    injectSanityStat(root, actor, editable);
  }
  injectStatusChips(root, actor);
}

const WsmConfigApp = createConfigAppClass({ ID, TABLE_KEYS, t, getRules, getTable, createDefaultTables });

/* ---------- hooks ---------- */
Hooks.once('init', () => {
  game.settings.register(ID, 'rules', { scope: 'world', config: false, type: Object, default: DEFAULT_RULES });
  game.settings.register(ID, 'tables', { scope: 'world', config: false, type: Object, default: {} });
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
    manualInjuryDialog, openSanityInspector, postActionCard, createDefaultTables,
    drawResult, getSan, getRules, spellCure: onSpell, openConfig: () => new WsmConfigApp().render(true)
  };
  game.socket.on(`module.${ID}`, ({ op, args }) => isMainGM() && OPS[op]?.(args));

  // Optional autocomplete integration if _chatcommands module is active
  if (game.chatCommands?.register) {
    const cmds = [
      ['/therapy', 'WSM.Chat.TherapyTitle', true], ['/terapia', 'WSM.Chat.TherapyTitle', true],
      ['/milestone', 'WSM.Chat.MilestoneTitle', true], ['/hito', 'WSM.Chat.MilestoneTitle', true],
      ['/relief', 'WSM.Chat.ReliefTitle', false], ['/alivio', 'WSM.Chat.ReliefTitle', false],
      ['/sanity', 'WSM.EventTitle', true], ['/cordura', 'WSM.EventTitle', true],
      ['/wound', 'WSM.Injuries', true], ['/herida', 'WSM.Injuries', true],
      ['/wsmhelp', 'WSM.Chat.HelpTitle', false]
    ];
    for (const [name, descKey, gmOnly] of cmds) {
      try {
        game.chatCommands.register({
          name,
          module: ID,
          description: game.i18n.localize(descKey),
          icon: '<i class="fa-solid fa-brain"></i>',
          requiredRole: gmOnly ? 'GAMEMASTER' : 'NONE',
          callback: (chat, params) => {
            const parsed = parseChatCommand(`${name} ${params ?? ''}`);
            if (parsed) handleChatCommand(parsed);
            return {};
          }
        });
      } catch { /* ignore if already registered */ }
    }
  }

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

// Slash chat commands (works with or without _chatcommands)
Hooks.on('chatMessage', (chatLog, messageText) => {
  if (game.chatCommands?.register) return; // handled by _chatcommands callback
  const parsed = parseChatCommand(messageText);
  if (!parsed) return;
  handleChatCommand(parsed);
  return false;
});

// Wire interactive buttons on WSM chat cards (Foundry v14 native HTMLElement)
Hooks.on('renderChatMessageHTML', (message, html) => {
  if (!message.getFlag(ID, 'card')) return;
  const gm = game.user.isGM;
  html.querySelectorAll('.wsm-chat-gm').forEach(b => { if (!gm) b.remove(); });
  html.querySelectorAll('[data-wsm-card-action]').forEach(btn => {
    btn.addEventListener('click', ev => {
      ev.preventDefault();
      handleCardClick(message, btn.dataset.wsmCardAction);
    });
  });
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
