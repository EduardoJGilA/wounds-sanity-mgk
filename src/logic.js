// Pure rules & data helpers (no Foundry globals) — tested by test.mjs.

export const TIER_KEYS = ['none', 'minor', 'moderate', 'serious', 'critical', 'permanent'];
const TIER_ALIAS = {
  '': 'none', '—': 'none', '-': 'none', none: 'none', ninguna: 'none',
  minor: 'minor', leve: 'minor',
  moderate: 'moderate', media: 'moderate',
  serious: 'serious', grave: 'serious',
  critical: 'critical', 'crítica': 'critical', critica: 'critical',
  permanent: 'permanent', permanente: 'permanent'
};
export const tierKey = t => TIER_ALIAS[String(t ?? '').trim().toLowerCase()] ?? 'none';
export const tierRank = t => TIER_KEYS.indexOf(tierKey(t));

export const TIER_LABEL = {
  en: { none: '—', minor: 'Minor', moderate: 'Moderate', serious: 'Serious', critical: 'Critical', permanent: 'Permanent' },
  es: { none: '—', minor: 'Leve', moderate: 'Media', serious: 'Grave', critical: 'Crítica', permanent: 'Permanente' }
};

export const STATUS_IDS = [
  'blinded', 'deafened', 'frightened', 'grappled', 'incapacitated',
  'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'stunned', 'unconscious'
];

// es/en condition words -> dnd5e status ids
const STATUS = {
  cegado: 'blinded', blinded: 'blinded',
  ensordecido: 'deafened', deafened: 'deafened',
  envenenado: 'poisoned', poisoned: 'poisoned',
  paralizado: 'paralyzed', paralyzed: 'paralyzed',
  aturdido: 'stunned', stunned: 'stunned',
  incapacitado: 'incapacitated', incapacitated: 'incapacitated',
  propenso: 'prone', prone: 'prone',
  apresado: 'restrained', restringido: 'restrained', restrained: 'restrained',
  inconsciente: 'unconscious', unconscious: 'unconscious',
  asustado: 'frightened', frightened: 'frightened',
  agarrado: 'grappled', grappled: 'grappled',
  petrificado: 'petrified', petrified: 'petrified'
};
export const statusId = w => STATUS[String(w).trim().toLowerCase()] ?? null;

export const EVENT_KEYS = ['minor', 'moderate', 'strong', 'severe', 'extreme'];
export const ABILITY_IDS = ['wis', 'cha', 'int', 'con', 'str', 'dex'];
export const DEFAULT_LOSS = [
  { fail: 1, ok: 0, dc: 10 },
  { fail: 3, ok: 1, dc: 12 },
  { fail: 5, ok: 2, dc: 14 },
  { fail: 10, ok: 5, dc: 16 },
  { fail: 20, ok: 10, dc: 18 }
];
export const DEFAULT_RECOVERY = { rest: 1, relief: 1, milestone: 5, therapy: 3, greater: 10 };
export const DEFAULT_RULES = {
  language: 'en', // 'en' | 'es' | 'auto'
  studioUrl: 'https://codex.mgkysm.dpdns.org/wounds-sanity',
  woundsEnabled: true,
  injuryTargets: 'pc', // 'pc' | 'all' | 'none'
  playerRollsInjury: true,
  autoCureSpell: true,
  manualPrompt: true,
  critDisadvantage: true,
  brutalThresholdPct: 50,
  brutalMod: -2,
  limbSanityLevel: 3, // EVENT_KEYS index, -1 = disabled
  critSanityLevel: 2, // EVENT_KEYS index, -1 = disabled
  sanityEnabled: true,
  saveAbility: 'wis',
  loss: DEFAULT_LOSS,
  recovery: DEFAULT_RECOVERY,
  thresholds: [80, 60, 40, 20],
  episodeLoss: 10,
  indefiniteMaxPenalty: 5,
  knownAfter: 3,
  knownMaxLevel: 2,
  limitThreshold: 20
};

const clampNum = (v, lo, hi, fb) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.trunc(n))) : fb;
};

export function normalizeRules(raw = {}) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const lossSrc = Array.isArray(r.loss) ? r.loss : typeof r.loss === 'string' ? parseLoss(r.loss) : DEFAULT_LOSS;
  const loss = DEFAULT_LOSS.map((d, i) => ({
    fail: clampNum(lossSrc[i]?.fail, 0, 100, d.fail),
    ok: clampNum(lossSrc[i]?.ok, 0, 100, d.ok),
    dc: clampNum(lossSrc[i]?.dc, 1, 40, d.dc)
  }));
  const recSrc = r.recovery && typeof r.recovery === 'object' ? r.recovery : typeof r.recovery === 'string' ? parseRecovery(r.recovery) : DEFAULT_RECOVERY;
  const recovery = Object.fromEntries(
    Object.entries(DEFAULT_RECOVERY).map(([k, d]) => [k, clampNum(recSrc[k], 0, 100, d)])
  );
  const thrRaw = Array.isArray(r.thresholds) ? r.thresholds
    : typeof r.thresholds === 'string' ? r.thresholds.split(/[,;\s]+/).filter(Boolean).map(Number)
    : DEFAULT_RULES.thresholds;
  const thresholds = [...new Set(thrRaw.map(Number).filter(n => Number.isFinite(n) && n >= 1 && n <= 99).map(Math.trunc))].sort((a, b) => b - a);
  let studioUrl = DEFAULT_RULES.studioUrl;
  if (typeof r.studioUrl === 'string') {
    const trimmed = r.studioUrl.trim();
    if (!trimmed) {
      studioUrl = DEFAULT_RULES.studioUrl;
    } else {
      try {
        const u = new URL(trimmed);
        if (u.protocol === 'http:' || u.protocol === 'https:') studioUrl = u.href;
      } catch { /* fallback to default */ }
    }
  }
  return {
    language: ['en', 'es', 'auto'].includes(r.language) ? r.language : DEFAULT_RULES.language,
    studioUrl,
    woundsEnabled: r.woundsEnabled !== undefined ? !!r.woundsEnabled : DEFAULT_RULES.woundsEnabled,
    injuryTargets: ['pc', 'all', 'none'].includes(r.injuryTargets) ? r.injuryTargets : DEFAULT_RULES.injuryTargets,
    playerRollsInjury: r.playerRollsInjury !== undefined ? !!r.playerRollsInjury : DEFAULT_RULES.playerRollsInjury,
    autoCureSpell: r.autoCureSpell !== undefined ? !!r.autoCureSpell : DEFAULT_RULES.autoCureSpell,
    manualPrompt: r.manualPrompt !== undefined ? !!r.manualPrompt : DEFAULT_RULES.manualPrompt,
    critDisadvantage: r.critDisadvantage !== undefined ? !!r.critDisadvantage : DEFAULT_RULES.critDisadvantage,
    brutalThresholdPct: clampNum(r.brutalThresholdPct, 0, 500, DEFAULT_RULES.brutalThresholdPct),
    brutalMod: clampNum(r.brutalMod, -20, 20, DEFAULT_RULES.brutalMod),
    limbSanityLevel: clampNum(r.limbSanityLevel, -1, 4, DEFAULT_RULES.limbSanityLevel),
    critSanityLevel: clampNum(r.critSanityLevel, -1, 4, DEFAULT_RULES.critSanityLevel),
    sanityEnabled: r.sanityEnabled !== undefined ? !!r.sanityEnabled : DEFAULT_RULES.sanityEnabled,
    saveAbility: ABILITY_IDS.includes(r.saveAbility) ? r.saveAbility : DEFAULT_RULES.saveAbility,
    loss,
    recovery,
    thresholds: thresholds.length ? thresholds : [...DEFAULT_RULES.thresholds],
    episodeLoss: clampNum(r.episodeLoss, 1, 100, DEFAULT_RULES.episodeLoss),
    indefiniteMaxPenalty: clampNum(r.indefiniteMaxPenalty, 0, 50, DEFAULT_RULES.indefiniteMaxPenalty),
    knownAfter: clampNum(r.knownAfter, 1, 50, DEFAULT_RULES.knownAfter),
    knownMaxLevel: clampNum(r.knownMaxLevel, -1, 4, DEFAULT_RULES.knownMaxLevel),
    limitThreshold: clampNum(r.limitThreshold, 0, 99, DEFAULT_RULES.limitThreshold)
  };
}

export const stripHtml = s => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

// Markers inside a table result text (English or Spanish):
// [Cure: Moderate] [Statuses: blinded, poisoned] [Limb: 1d8] [Scar: 1d10]
// [Horrible scar: always|1d4] [Table: injury.fire 2d6] [Spell: calm-emotions] [Exhaustion: 1] [Disease] [Duration: 2d6 rounds]
export function parseTags(text) {
  const t = stripHtml(text);
  const out = { cure: null, statuses: [], limb: null, scar: null, horrible: null, table: null, spells: [], exhaustion: 0, disease: false, duration: null };
  for (const [, rawK, rawV = ''] of t.matchAll(/\[\s*([^\]:]+?)\s*(?::\s*([^\]]*))?\]/g)) {
    const k = rawK.toLowerCase(), v = rawV.trim();
    if (/^(cura|cure)$/.test(k)) out.cure = v;
    else if (/^(estados?|status(es)?|conditions?)$/.test(k)) out.statuses.push(...v.split(',').map(statusId).filter(Boolean));
    else if (/^(miembro|limb)$/.test(k)) out.limb = v || '1d1';
    else if (/^(cicatriz horrible|horrible scar)$/.test(k)) out.horrible = v || 'always';
    else if (/^(cicatriz|scar)$/.test(k)) out.scar = v || 'always';
    else if (/^(tabla|table)$/.test(k)) { const [key, formula] = v.split(/\s+/); if (key) out.table = { key, formula: formula || null }; }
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

export function formatTags(tags, lang = 'en') {
  if (!tags) return '';
  const es = lang === 'es';
  const parts = [];
  if (tags.cure !== null && tags.cure !== undefined && String(tags.cure).trim() !== '') {
    const k = tierKey(tags.cure);
    const lbl = TIER_LABEL[es ? 'es' : 'en'][k] ?? tags.cure;
    parts.push(`[${es ? 'Cura' : 'Cure'}: ${lbl}]`);
  }
  if (tags.statuses?.length) parts.push(`[${es ? 'Estados' : 'Statuses'}: ${tags.statuses.join(', ')}]`);
  if (tags.limb) parts.push(`[${es ? 'Miembro' : 'Limb'}: ${tags.limb}]`);
  if (tags.scar) parts.push(`[${es ? 'Cicatriz' : 'Scar'}: ${tags.scar}]`);
  if (tags.horrible) parts.push(`[${es ? 'Cicatriz horrible' : 'Horrible scar'}: ${tags.horrible}]`);
  if (tags.table?.key) parts.push(`[${es ? 'Tabla' : 'Table'}: ${tags.table.key}${tags.table.formula ? ` ${tags.table.formula}` : ''}]`);
  if (tags.spells?.length) parts.push(`[${es ? 'Hechizo' : 'Spell'}: ${tags.spells.join(', ')}]`);
  if (Number(tags.exhaustion) > 0) parts.push(`[${es ? 'Agotamiento' : 'Exhaustion'}: ${Number(tags.exhaustion)}]`);
  if (tags.disease) parts.push(`[${es ? 'Enfermedad' : 'Disease'}]`);
  if (tags.duration?.formula) {
    const uMap = es ? { rounds: 'rondas', minutes: 'minutos', hours: 'horas', days: 'días' } : { rounds: 'rounds', minutes: 'minutes', hours: 'hours', days: 'days' };
    parts.push(`[${es ? 'Duración' : 'Duration'}: ${tags.duration.formula} ${uMap[tags.duration.unit] ?? tags.duration.unit}]`);
  }
  return parts.join(' ');
}

// Visible text without markers (for effect descriptions).
export const clean = text => stripHtml(text).replace(/\s*\[[^\]]*\]/g, '').trim();

// Extract a rollable duration from tags first, then natural-language EN/ES text (e.g. "1d6 days", "4d12 horas", "2d6 rondas").
export function extractDuration(text, tags = null) {
  if (tags?.duration?.formula) return tags.duration;
  const body = clean(text);
  const m = body.match(/\b(\d+d\d+(?:\s*[+-]\s*\d+)?)\s+(rounds?|rondas?|minutes?|minutos?|hours?|horas?|days?|d[ií]as?)\b/i);
  if (!m) return null;
  const u = m[2].toLowerCase();
  const unit = /^(round|ronda)/.test(u) ? 'rounds'
    : /^(hour|hora)/.test(u) ? 'hours'
    : /^(day|d[ií]a)/.test(u) ? 'days'
    : 'minutes';
  return { formula: m[1].replace(/\s+/g, ''), unit };
}

// Format remaining calendar seconds using calendar unit lengths (supports Simple Calendar custom day lengths).
export function formatRemainingTime(remainingSec, { minute = 60, hour = 3600, day = 86400 } = {}) {
  if (!Number.isFinite(remainingSec) || remainingSec <= 0) return null;
  if (remainingSec >= day) return { value: Math.ceil(remainingSec / day), unit: 'days' };
  if (remainingSec >= hour) return { value: Math.ceil(remainingSec / hour), unit: 'hours' };
  return { value: Math.max(1, Math.ceil(remainingSec / minute)), unit: 'minutes' };
}

// "1 in 1dN": true when a 1 is rolled. 'always'/'segura' always true.
export const chance = (spec, rollDie) => !spec ? false : /^segur|^always/i.test(spec) ? true : rollDie(Number(spec.match(/d(\d+)/)?.[1] ?? 1)) === 1;

export function parseChanceDie(spec) {
  if (!spec) return null;
  const s = String(spec).trim();
  if (!s) return null;
  if (/^segur|^always/i.test(s)) return { always: true, formula: null, sides: 1 };
  const m = s.match(/(\d*)d(\d+)/i);
  if (!m) return null;
  const sides = Math.max(2, Number(m[2]));
  return { always: false, formula: `${m[1] || '1'}d${sides}`, sides };
}

export function extractMedicineDc(text) {
  const body = clean(text);
  const m = body.match(/(?:medicin[ae]|kit)[^.\n]{0,28}?\b(?:dc|cd)\s*(\d+)/i)
    ?? body.match(/\b(?:dc|cd)\s*(\d+)\s*(?:medicin[ae])/i);
  if (!m) return null;
  const dc = Number(m[1]);
  return Number.isFinite(dc) && dc >= 5 && dc <= 30 ? dc : null;
}

// Native dnd5e ActiveEffect.changes for mechanical body-zone effects (mode 1 = MULTIPLY, mode 2 = ADD).
export function zoneChanges(zoneName, mode) {
  const n = String(zoneName ?? '').toLowerCase();
  if (/leg|pierna/.test(n)) {
    if (mode === 'hurt') return [{ key: 'system.attributes.movement.walk', mode: 2, value: '-10' }];
    if (mode === 'lost') return [{ key: 'system.attributes.movement.walk', mode: 1, value: '0.5' }];
  }
  return [];
}

// Pick the last positive valid damage type (e.g. fire + slashing -> slashing).
export function pickDamageType(damages, validTypes) {
  if (!Array.isArray(damages)) return null;
  const matches = damages.filter(d => d && validTypes.includes(String(d.type ?? '').toLowerCase()) && (d.value === undefined || Number(d.value) > 0));
  return matches.length ? String(matches.at(-1).type).toLowerCase() : null;
}

// Injury roll: crit -> disadvantage (if enabled); overflow >= threshold% max HP -> brutalMod.
export function injuryRoll({ crit = false, overflow = 0, maxHp = 0 }, rules = DEFAULT_RULES) {
  const formula = crit && rules.critDisadvantage ? '2d20kl' : '1d20';
  const pct = rules.brutalThresholdPct ?? 50;
  const mod = pct > 0 && maxHp > 0 && overflow >= (maxHp * pct) / 100 ? (rules.brutalMod ?? -2) : 0;
  return { formula, mod };
}

// Spells: what can each kind remove?
const slugify = s => String(s ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ALIASES = {
  lesser: ['lesser-restoration', 'restauracion-menor'],
  greater: ['greater-restoration', 'restauracion-mayor'],
  heal: ['heal', 'sanar', 'curacion'],
  regen: ['regenerate', 'regenerar', 'regeneracion']
};
export function spellKind(identifier, activityTypes = []) {
  const id = slugify(identifier);
  for (const [k, ids] of Object.entries(ALIASES)) if (ids.includes(id)) return k;
  return activityTypes.includes('heal') ? 'hp' : null;
}
const LESSER_STATUS = ['blinded', 'deafened', 'paralyzed', 'poisoned'];

// inj: { tier, statuses, disease, spells, perm: 'blind'|'deaf'|'limb'|'scar'|null }
export function canCure({ kind, level = 0, identifier = '', name = '' }, inj) {
  const r = tierRank(inj.tier);
  const candidates = [slugify(identifier), slugify(name)].filter(Boolean);
  if (inj.spells?.some(sp => candidates.includes(slugify(sp)))) return true;
  if (r === 5) {
    const blindOrDeaf = ['blind', 'deaf'].includes(inj.perm) || inj.statuses?.some(s => s === 'blinded' || s === 'deafened');
    return kind === 'regen' || (kind === 'heal' && blindOrDeaf);
  }
  if (r === 0) return false;
  if (kind === 'hp') return r <= Math.min(4, Math.max(1, level));
  if (kind === 'lesser') return r <= 2 || (r === 3 && (inj.disease || inj.statuses?.some(s => LESSER_STATUS.includes(s))));
  if (kind === 'greater' || kind === 'heal') return r <= 4;
  return false;
}
export const hpNote = (kind, tier) => kind !== 'hp' ? '' : tierRank(tier) >= 4 ? 'none' : tierRank(tier) >= 2 ? 'half' : '';

// Structured cure requirements mirroring canCure() for chat cards, tooltips, and inspector.
export function describeCure(inj = {}) {
  const tier = tierKey(inj.tier);
  const r = TIER_KEYS.indexOf(tier);
  const customSpells = [...new Set((inj.spells ?? []).map(s => slugify(s)).filter(Boolean))];
  if (r === 0) return { tier, hpLevel: 0, hpPenalty: '', lesser: false, greater: false, heal: false, regen: false, customSpells };
  if (r === 1) return { tier, hpLevel: 1, hpPenalty: '', lesser: true, greater: false, heal: false, regen: false, customSpells };
  if (r === 2) return { tier, hpLevel: 2, hpPenalty: 'half', lesser: true, greater: false, heal: false, regen: false, customSpells };
  if (r === 3) {
    const lesser = !!(inj.disease || inj.statuses?.some(s => LESSER_STATUS.includes(s)));
    return { tier, hpLevel: 3, hpPenalty: 'half', lesser, greater: true, heal: true, regen: false, customSpells };
  }
  if (r === 4) return { tier, hpLevel: 4, hpPenalty: 'none', lesser: false, greater: true, heal: true, regen: false, customSpells };
  const blindOrDeaf = ['blind', 'deaf'].includes(inj.perm) || !!inj.statuses?.some(s => s === 'blinded' || s === 'deafened');
  return { tier, hpLevel: 0, hpPenalty: '', lesser: false, greater: false, heal: blindOrDeaf, regen: true, customSpells };
}

// Sanity
export const THRESHOLDS = DEFAULT_RULES.thresholds;
export const LEVELS = [[81, 'sane'], [61, 'uneasy'], [41, 'troubled'], [21, 'hallucinating'], [11, 'lost'], [1, 'eroded'], [0, 'mad']];
export const levelKey = v => (LEVELS.find(([min]) => v >= min) ?? LEVELS.at(-1))[1];
export const crossed = (oldLow, value, thresholds = THRESHOLDS) => thresholds.filter(T => value <= T && oldLow > T);
export const gravity = T => (T >= 60 ? 'minor' : T >= 40 ? 'strong' : 'major');
export const parseLoss = s => String(s).split(';').map(x => { const [fail, ok, dc] = x.split('/').map(Number); return { fail: fail || 0, ok: ok || 0, dc: dc || 10 }; });
export const parseRecovery = s => { const [rest, relief, milestone, therapy, greater] = String(s).split(';').map(Number); return { rest: rest || 0, relief: relief || 0, milestone: milestone || 0, therapy: therapy || 0, greater: greater || 0 }; };
export const knownAdv = (eventIdx, horror, known = [], rules = DEFAULT_RULES) =>
  !!horror && eventIdx <= (rules.knownMaxLevel ?? 2) && known.map(h => h.toLowerCase()).includes(horror.toLowerCase());
export const EPISODE_LOSS = DEFAULT_RULES.episodeLoss;
export const KNOWN_AFTER = DEFAULT_RULES.knownAfter;

export function applySanity(state, delta, { horror = '' } = {}, rules = DEFAULT_RULES) {
  const s = { value: 100, max: 100, low: 100, known: [], counts: {}, ...structuredClone(state) };
  const res = { crossed: [], temporal: false, indefinite: false, newKnown: null, mad: false };
  const old = s.value;
  s.value = Math.max(0, Math.min(s.max, old + delta));
  if (delta < 0) {
    const epLoss = rules.episodeLoss ?? EPISODE_LOSS;
    const thr = rules.thresholds?.length ? rules.thresholds : THRESHOLDS;
    const lowestThr = Math.min(...thr);
    const maxPen = rules.indefiniteMaxPenalty ?? 5;
    const knowN = rules.knownAfter ?? KNOWN_AFTER;
    if (old - s.value >= epLoss) res.temporal = true;
    res.crossed = crossed(s.low, s.value, thr);
    if (res.crossed.length) s.low = Math.min(...res.crossed);
    if (res.crossed.includes(lowestThr)) {
      res.indefinite = true;
      s.max = Math.max(0, s.max - maxPen);
      s.value = Math.min(s.value, s.max);
    }
    const h = horror.trim().toLowerCase();
    if (h) {
      s.counts[h] = (s.counts[h] ?? 0) + 1;
      if (s.counts[h] >= knowN && !s.known.map(x => x.toLowerCase()).includes(h)) {
        s.known.push(horror.trim());
        res.newKnown = horror.trim();
      }
    }
    if (s.value === 0) res.mad = true;
  }
  return { state: s, res };
}

// Slash chat commands (EN primary + ES aliases)
const CMD_MAP = {
  therapy: 'therapy', terapia: 'therapy',
  milestone: 'milestone', hito: 'milestone',
  relief: 'relief', alivio: 'relief',
  sanity: 'sanity', cordura: 'sanity',
  wound: 'wound', herida: 'wound',
  wsmhelp: 'help'
};
const EVENT_ALIAS = {
  '1': 0, minor: 0, leve: 0,
  '2': 1, moderate: 1, moderado: 1,
  '3': 2, strong: 2, fuerte: 2,
  '4': 3, severe: 3, severo: 3,
  '5': 4, extreme: 4, extremo: 4
};
const DMG_ALIAS = {
  acid: 'acid', acido: 'acid', 'ácido': 'acid',
  bludgeoning: 'bludgeoning', contundente: 'bludgeoning',
  cold: 'cold', frio: 'cold', 'frío': 'cold',
  fire: 'fire', fuego: 'fire',
  force: 'force', fuerza: 'force',
  lightning: 'lightning', relampago: 'lightning', 'relámpago': 'lightning', rayo: 'lightning',
  necrotic: 'necrotic', necrotico: 'necrotic', 'necrótico': 'necrotic',
  piercing: 'piercing', perforante: 'piercing',
  poison: 'poison', veneno: 'poison',
  psychic: 'psychic', psiquico: 'psychic', 'psíquico': 'psychic',
  radiant: 'radiant', radiante: 'radiant',
  slashing: 'slashing', cortante: 'slashing',
  thunder: 'thunder', trueno: 'thunder'
};

export function parseChatCommand(raw) {
  const txt = String(raw ?? '').trim();
  if (!txt.startsWith('/')) return null;
  const m = txt.match(/^\/([a-záéíóúñ]+)(?:\s+(.*))?$/i);
  if (!m) return null;
  const cmd = CMD_MAP[m[1].toLowerCase()];
  if (!cmd) return null;
  const rest = (m[2] ?? '').trim();
  if (cmd === 'help' || /^(help|ayuda|\?)$/i.test(rest)) return { cmd: 'help' };
  if (cmd === 'therapy' || cmd === 'milestone' || cmd === 'relief') {
    const n = rest ? Number(rest.replace(/^\+/, '')) : null;
    const amount = Number.isFinite(n) && n > 0 ? Math.min(100, Math.trunc(n)) : null;
    return { cmd, amount };
  }
  if (cmd === 'sanity') {
    if (!rest) return { cmd: 'sanity', level: null, horror: '' };
    const [first, ...more] = rest.split(/\s+/);
    const level = EVENT_ALIAS[first.toLowerCase()];
    if (level !== undefined) return { cmd: 'sanity', level, horror: more.join(' ').trim() };
    return { cmd: 'sanity', level: null, horror: rest };
  }
  if (cmd === 'wound') {
    if (!rest) return { cmd: 'wound', type: null };
    const type = DMG_ALIAS[rest.toLowerCase()] ?? null;
    return { cmd: 'wound', type };
  }
  return null;
}
