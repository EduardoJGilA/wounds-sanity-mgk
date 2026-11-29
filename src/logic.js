// Pure rules (no Foundry globals) — tested by test.mjs.

export const TIERS = ['—', 'Leve', 'Media', 'Grave', 'Crítica', 'Permanente'];
const TIER_ALIAS = { minor: 1, leve: 1, moderate: 2, media: 2, serious: 3, grave: 3, critical: 4, 'crítica': 4, critica: 4, permanent: 5, permanente: 5 };
export const tierRank = t => TIER_ALIAS[String(t ?? '').trim().toLowerCase()] ?? 0;

// es/en condition words -> dnd5e status ids
const STATUS = {
  cegado: 'blinded', blinded: 'blinded', ensordecido: 'deafened', deafened: 'deafened', envenenado: 'poisoned', poisoned: 'poisoned',
  paralizado: 'paralyzed', paralyzed: 'paralyzed', aturdido: 'stunned', stunned: 'stunned', incapacitado: 'incapacitated', incapacitated: 'incapacitated',
  propenso: 'prone', prone: 'prone', apresado: 'restrained', restringido: 'restrained', restrained: 'restrained', inconsciente: 'unconscious',
  unconscious: 'unconscious', asustado: 'frightened', frightened: 'frightened', agarrado: 'grappled', grappled: 'grappled', petrificado: 'petrified', petrified: 'petrified'
};
export const statusId = w => STATUS[String(w).trim().toLowerCase()] ?? null;

export const stripHtml = s => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

// Markers inside a table result text: [Cura: Media] [Estados: cegado, envenenado] [Miembro: 1d8] [Cicatriz: 1d10]
// [Cicatriz horrible: segura|1d4] [Tabla: injury.fire 2d6] [Hechizo: calm-emotions] [Agotamiento: 1] [Enfermedad] [Duración: 2d6 rondas]
// English keys work too (Cure, Statuses, Limb, Scar, Horrible scar, Table, Spell, Exhaustion, Disease, Duration).
export function parseTags(text) {
  const t = stripHtml(text), out = { cure: null, statuses: [], limb: null, scar: null, horrible: null, table: null, spells: [], exhaustion: 0, disease: false, duration: null };
  for (const [, rawK, rawV = ''] of t.matchAll(/\[\s*([^\]:]+?)\s*(?::\s*([^\]]*))?\]/g)) {
    const k = rawK.toLowerCase(), v = rawV.trim();
    if (/^(cura|cure)$/.test(k)) out.cure = v;
    else if (/^(estados?|status(es)?|conditions?)$/.test(k)) out.statuses.push(...v.split(',').map(statusId).filter(Boolean));
    else if (/^(miembro|limb)$/.test(k)) out.limb = v || '1d1';
    else if (/^(cicatriz horrible|horrible scar)$/.test(k)) out.horrible = v || 'segura';
    else if (/^(cicatriz|scar)$/.test(k)) out.scar = v || 'segura';
    else if (/^(tabla|table)$/.test(k)) { const [key, formula] = v.split(/\s+/); out.table = { key, formula: formula || null }; }
    else if (/^(hechizos?|spells?)$/.test(k)) out.spells.push(...v.split(',').map(s => s.trim().toLowerCase()).filter(Boolean));
    else if (/^(agotamiento|exhaustion)$/.test(k)) out.exhaustion = Number(v) || 1;
    else if (/^(enfermedad|disease)$/.test(k)) out.disease = true;
    else if (/^(duraci[oó]n|duration)$/.test(k)) {
      const m = v.match(/^(\S+)\s+(\S+)/);
      if (m) out.duration = { formula: m[1], unit: /^(ronda|round)/i.test(m[2]) ? 'rounds' : /^(hora|hour)/i.test(m[2]) ? 'hours' : /^(d[ií]a|day)/i.test(m[2]) ? 'days' : 'minutes' };
    }
  }
  out.statuses = [...new Set(out.statuses)];
  return out;
}
// Visible text without the markers (for effect descriptions).
export const clean = text => stripHtml(text).replace(/\s*\[[^\]]*\]/g, '').trim();
// "1 en 1dN": true when a 1 is rolled. 'segura' always.
export const chance = (spec, rollDie) => !spec ? false : /^segur|^always/i.test(spec) ? true : rollDie(Number(spec.match(/d(\d+)/)?.[1] ?? 1)) === 1;

// Injury roll: crit -> disadvantage; overflow >= half max HP -> -2. Result clamped to 1..20 by caller.
export const injuryRoll = ({ crit, overflow = 0, maxHp = 0 }) => ({ formula: crit ? '2d20kl' : '1d20', mod: maxHp > 0 && overflow >= maxHp / 2 ? -2 : 0 });

// Spells: what can each kind remove?
const ALIASES = {
  lesser: ['lesser-restoration', 'restauracion-menor', 'restauración-menor'],
  greater: ['greater-restoration', 'restauracion-mayor', 'restauración-mayor'],
  heal: ['heal', 'sanar'],
  regen: ['regenerate', 'regenerar']
};
export function spellKind(identifier, activityTypes = []) {
  const id = String(identifier ?? '').toLowerCase();
  for (const [k, ids] of Object.entries(ALIASES)) if (ids.includes(id)) return k;
  return activityTypes.includes('heal') ? 'hp' : null;
}
const LESSER_STATUS = ['blinded', 'deafened', 'paralyzed', 'poisoned'];
// inj: { tier, statuses, disease, spells, perm: 'blind'|'deaf'|'limb'|'scar'|null }
export function canCure({ kind, level = 0, identifier = '' }, inj) {
  const r = tierRank(inj.tier), id = String(identifier).toLowerCase();
  if (inj.spells?.includes(id)) return true;
  if (r === 5) return kind === 'regen' || (kind === 'heal' && ['blind', 'deaf'].includes(inj.perm));
  if (r === 0) return false;
  if (kind === 'hp') return r <= Math.min(4, Math.max(1, level));
  if (kind === 'lesser') return r <= 2 || (r === 3 && (inj.disease || inj.statuses?.some(s => LESSER_STATUS.includes(s))));
  if (kind === 'greater' || kind === 'heal') return r <= 4;
  return false;
}
// Reminder about healing PG for hp-spells.
export const hpNote = (kind, tier) => kind !== 'hp' ? '' : tierRank(tier) >= 4 ? 'none' : tierRank(tier) >= 2 ? 'half' : '';

// Sanity
export const THRESHOLDS = [80, 60, 40, 20];
export const LEVELS = [[81, 'sane'], [61, 'uneasy'], [41, 'troubled'], [21, 'hallucinating'], [11, 'lost'], [1, 'eroded'], [0, 'mad']];
export const levelKey = v => (LEVELS.find(([min]) => v >= min) ?? LEVELS.at(-1))[1];
export const crossed = (oldLow, value) => THRESHOLDS.filter(T => value <= T && oldLow > T);
export const gravity = T => (T >= 60 ? 'minor' : T >= 40 ? 'strong' : 'major');
export const EVENT_KEYS = ['minor', 'moderate', 'strong', 'severe', 'extreme'];
export const parseLoss = s => String(s).split(';').map(x => { const [fail, ok, dc] = x.split('/').map(Number); return { fail: fail || 0, ok: ok || 0, dc: dc || 10 }; });
export const parseRecovery = s => { const [rest, relief, milestone, therapy, greater] = String(s).split(';').map(Number); return { rest, relief, milestone, therapy, greater }; };
// Known horror grants advantage only up to "strong" (index 2).
export const knownAdv = (eventIdx, horror, known = []) => !!horror && eventIdx <= 2 && known.map(h => h.toLowerCase()).includes(horror.toLowerCase());
export const EPISODE_LOSS = 10;
export const KNOWN_AFTER = 3;
// Apply a sanity change; returns new state + what happened. rng(n) -> 1..n
export function applySanity(state, delta, { horror = '' } = {}) {
  const s = { value: 100, max: 100, low: 100, known: [], counts: {}, ...structuredClone(state) };
  const res = { crossed: [], temporal: false, indefinite: false, newKnown: null, mad: false };
  const old = s.value;
  s.value = Math.max(0, Math.min(s.max, old + delta));
  if (delta < 0) {
    if (old - s.value >= EPISODE_LOSS) res.temporal = true;
    res.crossed = crossed(s.low, s.value);
    if (res.crossed.length) s.low = Math.min(...res.crossed);
    if (res.crossed.includes(20)) { res.indefinite = true; s.max = Math.max(0, s.max - 5); s.value = Math.min(s.value, s.max); }
    const h = horror.trim().toLowerCase();
    if (h) {
      s.counts[h] = (s.counts[h] ?? 0) + 1;
      if (s.counts[h] >= KNOWN_AFTER && !s.known.map(x => x.toLowerCase()).includes(h)) { s.known.push(horror.trim()); res.newKnown = horror.trim(); }
    }
    if (s.value === 0) res.mad = true;
  }
  return { state: s, res };
}
