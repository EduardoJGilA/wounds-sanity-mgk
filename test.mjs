import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  DEFAULT_RULES, parseTags, formatTags, clean, describeCure, extractDuration, extractMedicineDc,
  formatRemainingTime, chance, parseChanceDie, injuryRoll, pickDamageType, spellKind,
  canCure, hpNote, levelKey, crossed, gravity, parseLoss, parseRecovery,
  knownAdv, applySanity, tierRank, tierKey, normalizeRules, parseChatCommand, zoneChanges
} from './src/logic.js';
import { DATA, DATA_EN, DATA_ES, getDefaultData } from './src/data.js';

// Tag parsing (ES & EN) + round-trip formatTags
const t = parseTags('Texto. [Cura: Grave] [Estados: envenenado, Paralizado, confundido] [Miembro: 1d8] [Cicatriz horrible: segura] [Tabla: injury.fire 2d6] [Hechizo: calm-emotions] [Agotamiento: 1] [Enfermedad] [Duración: 2d6 rondas]');
assert.deepEqual(
  [t.cure, t.statuses, t.limb, t.horrible, t.table, t.spells, t.exhaustion, t.disease, t.duration],
  ['Grave', ['poisoned', 'paralyzed'], '1d8', 'segura', { key: 'injury.fire', formula: '2d6' }, ['calm-emotions'], 1, true, { formula: '2d6', unit: 'rounds' }]
);
assert.equal(parseTags('<p>[Cure: Minor] [Statuses: blinded]</p>').statuses[0], 'blinded');
assert.equal(tierRank(parseTags('[Cure: Minor]').cure), 1);
assert.equal(tierKey('Crítica'), 'critical');
assert.equal(tierKey('Permanent'), 'permanent');
assert.equal(clean('<p>Hola [Cura: Media] mundo</p>'), 'Hola mundo');

const formattedEn = formatTags(t, 'en');
assert.ok(formattedEn.includes('[Cure: Serious]') && formattedEn.includes('[Statuses: poisoned, paralyzed]') && formattedEn.includes('[Duration: 2d6 rounds]'));
const reparsed = parseTags(formattedEn);
assert.deepEqual(reparsed.statuses, t.statuses);
assert.equal(tierKey(reparsed.cure), 'serious');
assert.deepEqual(reparsed.duration, t.duration);

const formattedEs = formatTags(t, 'es');
assert.ok(formattedEs.includes('[Cura: Grave]') && formattedEs.includes('[Duración: 2d6 rondas]'));

// Chance & injury roll (default + custom rules)
assert.equal(chance('segura', () => 9), true);
assert.equal(chance('always', () => 9), true);
assert.equal(chance('1d8', n => (assert.equal(n, 8), 1)), true);
assert.equal(chance('1d8', () => 2), false);
assert.equal(chance(null, () => 1), false);
assert.deepEqual(injuryRoll({ crit: true, overflow: 30, maxHp: 40 }), { formula: '2d20kl', mod: -2 });
assert.deepEqual(injuryRoll({ crit: false, overflow: 5, maxHp: 40 }), { formula: '1d20', mod: 0 });
assert.deepEqual(injuryRoll({ crit: true, overflow: 10, maxHp: 40 }, normalizeRules({ critDisadvantage: false, brutalThresholdPct: 25, brutalMod: -4 })), { formula: '1d20', mod: -4 });

// Rules normalization & sanitization
const norm = normalizeRules({ brutalThresholdPct: 9999, saveAbility: 'bogus', thresholds: '75, 50, 25, 25, 0, 120', episodeLoss: -5 });
assert.equal(norm.brutalThresholdPct, 500);
assert.equal(norm.saveAbility, 'wis');
assert.deepEqual(norm.thresholds, [75, 50, 25]);
assert.equal(norm.episodeLoss, 1);
assert.deepEqual(normalizeRules({}).loss, DEFAULT_RULES.loss);

// Spells & curing
assert.equal(spellKind('lesser-restoration'), 'lesser');
assert.equal(spellKind('restauracion-mayor'), 'greater');
assert.equal(spellKind('curar-heridas', ['heal']), 'hp');
assert.equal(spellKind('fireball', ['damage']), null);
const inj = (tier, extra = {}) => ({ tier, statuses: [], spells: [], ...extra });
assert.ok(canCure({ kind: 'hp', level: 1 }, inj('Leve')) && !canCure({ kind: 'hp', level: 1 }, inj('Media')));
assert.ok(canCure({ kind: 'hp', level: 3 }, inj('Serious')) && canCure({ kind: 'hp', level: 6 }, inj('Critical')));
assert.ok(canCure({ kind: 'lesser' }, inj('Moderate')) && !canCure({ kind: 'lesser' }, inj('Serious')));
assert.ok(canCure({ kind: 'lesser' }, inj('Grave', { statuses: ['poisoned'] })) && canCure({ kind: 'lesser' }, inj('Grave', { disease: true })));
assert.ok(canCure({ kind: 'greater' }, inj('Crítica')) && !canCure({ kind: 'greater' }, inj('Permanente')));
assert.ok(canCure({ kind: 'regen' }, inj('Permanente', { perm: 'limb' })) && canCure({ kind: 'heal' }, inj('Permanente', { perm: 'blind' })) && !canCure({ kind: 'heal' }, inj('Permanente', { perm: 'limb' })));
assert.ok(canCure({ kind: 'heal' }, inj('Permanent', { statuses: ['blinded'] })));
assert.ok(canCure({ kind: null, identifier: 'calm-emotions' }, inj('Grave', { spells: ['calm-emotions'] })));
assert.ok(!canCure({ kind: 'hp', level: 9 }, inj('—')));
assert.deepEqual([hpNote('hp', 'Minor'), hpNote('hp', 'Moderate'), hpNote('hp', 'Critical'), hpNote('lesser', 'Moderate')], ['', 'half', 'none', '']);
assert.equal(spellKind('Regeneración'), 'regen');
assert.deepEqual(describeCure(inj('—')), { tier: 'none', hpLevel: 0, hpPenalty: '', lesser: false, greater: false, heal: false, regen: false, customSpells: [] });
assert.deepEqual(describeCure(inj('Leve')), { tier: 'minor', hpLevel: 1, hpPenalty: '', lesser: true, greater: false, heal: false, regen: false, customSpells: [] });
assert.deepEqual(describeCure(inj('Moderate')), { tier: 'moderate', hpLevel: 2, hpPenalty: 'half', lesser: true, greater: false, heal: false, regen: false, customSpells: [] });
assert.deepEqual(describeCure(inj('Grave')), { tier: 'serious', hpLevel: 3, hpPenalty: 'half', lesser: false, greater: true, heal: true, regen: false, customSpells: [] });
assert.deepEqual(describeCure(inj('Serious', { statuses: ['poisoned'], spells: ['calm-emotions'] })), { tier: 'serious', hpLevel: 3, hpPenalty: 'half', lesser: true, greater: true, heal: true, regen: false, customSpells: ['calm-emotions'] });
assert.deepEqual(describeCure(inj('Crítica')), { tier: 'critical', hpLevel: 4, hpPenalty: 'none', lesser: false, greater: true, heal: true, regen: false, customSpells: [] });
assert.deepEqual(describeCure(inj('Permanente', { perm: 'limb' })), { tier: 'permanent', hpLevel: 0, hpPenalty: '', lesser: false, greater: false, heal: false, regen: true, customSpells: [] });
assert.deepEqual(describeCure(inj('Permanent', { statuses: ['blinded'] })), { tier: 'permanent', hpLevel: 0, hpPenalty: '', lesser: false, greater: false, heal: true, regen: true, customSpells: [] });

// Sanity rules (default + custom)
assert.deepEqual([levelKey(100), levelKey(81), levelKey(80), levelKey(55), levelKey(20), levelKey(10), levelKey(0)], ['sane', 'sane', 'uneasy', 'troubled', 'lost', 'eroded', 'mad']);
assert.deepEqual(crossed(100, 79), [80]);
assert.deepEqual(crossed(100, 39), [80, 60, 40]);
assert.deepEqual(crossed(60, 58), []);
assert.deepEqual([gravity(80), gravity(60), gravity(40), gravity(20)], ['minor', 'minor', 'strong', 'major']);
assert.deepEqual(parseLoss('1/0/10;3/1/12')[1], { fail: 3, ok: 1, dc: 12 });
assert.deepEqual(parseRecovery('1;1;5;3;10'), { rest: 1, relief: 1, milestone: 5, therapy: 3, greater: 10 });
assert.ok(knownAdv(2, 'Cadáveres', ['cadáveres']) && !knownAdv(3, 'cadáveres', ['cadáveres']) && !knownAdv(0, '', []));
assert.ok(knownAdv(3, 'Undead', ['undead'], normalizeRules({ knownMaxLevel: 3 })));

let r = applySanity({}, -21, { horror: 'blood' });
assert.deepEqual([r.state.value, r.state.low, r.res.crossed, r.res.temporal], [79, 80, [80], true]);
r = applySanity(r.state, -60);
assert.deepEqual([r.state.value, r.state.max, r.state.low, r.res.crossed, r.res.indefinite], [19, 95, 20, [60, 40, 20], true]);
r = applySanity(r.state, +100);
assert.equal(r.state.value, 95);
r = applySanity(r.state, -5);
assert.deepEqual(r.res.crossed, []);
let s = {};
for (let i = 0; i < 3; i++) ({ state: s, res: r.res } = applySanity(s, -1, { horror: 'Undead' }));
assert.deepEqual([s.known, r.res.newKnown], [['Undead'], 'Undead']);
assert.equal(applySanity({ value: 3 }, -9).res.mad, true);
assert.equal(applySanity({ value: 60, low: 60 }, -9).res.temporal, false);

// Custom sanity rules
const customSan = normalizeRules({ thresholds: [75, 50, 25], episodeLoss: 5, indefiniteMaxPenalty: 10, knownAfter: 2 });
const cr = applySanity({}, -76, { horror: 'Spiders' }, customSan);
assert.deepEqual(cr.res.crossed, [75, 50, 25]);
assert.equal(cr.res.indefinite, true);
assert.equal(cr.state.max, 90);
assert.equal(cr.res.temporal, true);

// Default data validation (both EN primary and ES)
assert.equal(DATA, DATA_EN);
assert.equal(getDefaultData('en'), DATA_EN);
assert.equal(getDefaultData('es'), DATA_ES);
assert.equal(getDefaultData('fr'), DATA_EN);

for (const [lang, dataset] of [['en', DATA_EN], ['es', DATA_ES]]) {
  for (const [k, tb] of Object.entries(dataset.injury)) {
    const cov = new Set();
    tb.rows.forEach(row => { for (let i = row.range[0]; i <= row.range[1]; i++) cov.add(i); });
    assert.equal(cov.size, 20, `${lang}.${k}`);
    tb.rows.forEach(row => row.tags && assert.ok(parseTags(row.tags).cure !== null || parseTags(row.tags).table, `${lang}.${k} ${row.name}`));
  }
  for (const k of ['phobias', 'manias', 'episodes']) assert.equal(dataset[k].rows.length, 20, `${lang}.${k}`);
  assert.equal(dataset.zone.rows.length, 3, `${lang}.zone`);
  assert.equal(dataset.head.rows.length, 4, `${lang}.head`);
  assert.ok(parseTags(dataset.zone.rows[0].text).table?.key === 'head', `${lang}.zone head redirect`);
  assert.ok(parseTags(dataset.injury.cold.rows.at(-1).tags).limb === '1d4', `${lang}.cold severe hypothermia limb tag`);
}

// Language JSON bidirectional parity
const flatten = (obj, prefix = '') => Object.entries(obj).reduce((acc, [k, v]) => {
  const p = prefix ? `${prefix}.${k}` : k;
  return Object.assign(acc, v && typeof v === 'object' ? flatten(v, p) : { [p]: v });
}, {});
const enKeys = Object.keys(flatten(JSON.parse(fs.readFileSync('lang/en.json', 'utf8'))));
const esKeys = Object.keys(flatten(JSON.parse(fs.readFileSync('lang/es.json', 'utf8'))));
assert.deepEqual(enKeys.filter(k => !esKeys.includes(k)), [], 'Missing keys in es.json');
assert.deepEqual(esKeys.filter(k => !enKeys.includes(k)), [], 'Missing keys in en.json');

// Slash chat commands (EN & ES)
assert.deepEqual(parseChatCommand('/therapy'), { cmd: 'therapy', amount: null });
assert.deepEqual(parseChatCommand('/terapia +5'), { cmd: 'therapy', amount: 5 });
assert.deepEqual(parseChatCommand('/milestone 8'), { cmd: 'milestone', amount: 8 });
assert.deepEqual(parseChatCommand('/hito'), { cmd: 'milestone', amount: null });
assert.deepEqual(parseChatCommand('/relief'), { cmd: 'relief', amount: null });
assert.deepEqual(parseChatCommand('/alivio 2'), { cmd: 'relief', amount: 2 });
assert.deepEqual(parseChatCommand('/sanity'), { cmd: 'sanity', level: null, horror: '' });
assert.deepEqual(parseChatCommand('/sanity strong Undead'), { cmd: 'sanity', level: 2, horror: 'Undead' });
assert.deepEqual(parseChatCommand('/cordura extremo Dios antiguo'), { cmd: 'sanity', level: 4, horror: 'Dios antiguo' });
assert.deepEqual(parseChatCommand('/wound fire'), { cmd: 'wound', type: 'fire' });
assert.deepEqual(parseChatCommand('/herida cortante'), { cmd: 'wound', type: 'slashing' });
assert.deepEqual(parseChatCommand('/sanity help'), { cmd: 'help' });
assert.equal(parseChatCommand('hello /therapy'), null);
assert.equal(parseChatCommand('/unknown'), null);

// Duration extraction & accented spell matching
assert.deepEqual(extractDuration('Lasts 1d6 days. Disadvantage on CON saves.'), { formula: '1d6', unit: 'days' });
assert.deepEqual(extractDuration('Sin magia: 2d10 días de descanso.'), { formula: '2d10', unit: 'days' });
assert.deepEqual(extractDuration('Dura 4d12 horas.'), { formula: '4d12', unit: 'hours' });
assert.deepEqual(extractDuration('Aturdido 2d6 rondas.'), { formula: '2d6', unit: 'rounds' });
assert.deepEqual(extractDuration('Warm up for 1d10 minutes.'), { formula: '1d10', unit: 'minutes' });
assert.equal(extractDuration('Deals 1d4 damage; 1 in 1d8 scar.'), null);
assert.equal(spellKind('Curación'), 'heal');
assert.ok(canCure({ kind: null, identifier: '', name: 'Calmar emociones' }, inj('Grave', { spells: ['calm-emotions', 'calmar-emociones'] })));
assert.equal(normalizeRules({ autoCureSpell: false }).autoCureSpell, false);
assert.equal(normalizeRules({}).autoCureSpell, true);
assert.equal(normalizeRules({}).language, 'en');
assert.equal(normalizeRules({ language: 'es' }).language, 'es');
assert.equal(normalizeRules({ language: 'fr' }).language, 'en');
assert.deepEqual(formatRemainingTime(86400 * 3), { value: 3, unit: 'days' });
assert.deepEqual(formatRemainingTime(3600 * 5), { value: 5, unit: 'hours' });
assert.deepEqual(formatRemainingTime(120), { value: 2, unit: 'minutes' });
assert.equal(formatRemainingTime(0), null);
assert.deepEqual(formatRemainingTime(72000 * 2, { minute: 60, hour: 3600, day: 72000 }), { value: 2, unit: 'days' });

// Damage type picking: takes the last positive valid damage type
const DMG_TEST = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];
assert.equal(pickDamageType([{ type: 'slashing', value: 12 }, { type: 'fire', value: 4 }], DMG_TEST), 'fire');
assert.equal(pickDamageType([{ type: 'slashing', value: 10 }, { type: 'fire', value: 0 }], DMG_TEST), 'slashing');
assert.equal(pickDamageType([{ type: 'healing', value: 10 }], DMG_TEST), null);

// Chance die, Medicine DC & mechanical zone changes
assert.deepEqual(parseChanceDie('1d8'), { always: false, formula: '1d8', sides: 8 });
assert.deepEqual(parseChanceDie('always'), { always: true, formula: null, sides: 1 });
assert.deepEqual(parseChanceDie('segura'), { always: true, formula: null, sides: 1 });
assert.equal(parseChanceDie(null), null);
assert.equal(extractMedicineDc('Medicine DC 15 with a kit'), 15);
assert.equal(extractMedicineDc('Sin magia: kit de herbolario (Medicina CD 17)'), 17);
assert.equal(extractMedicineDc('Without magic: DC 10 Medicine'), 10);
assert.equal(extractMedicineDc('Sin efecto.'), null);
assert.deepEqual(zoneChanges('Leg (dominant side)', 'hurt'), [{ key: 'system.attributes.movement.walk', mode: 2, value: '-10' }]);
assert.deepEqual(zoneChanges('Pierna (lado hábil)', 'lost'), [{ key: 'system.attributes.movement.walk', mode: 1, value: '0.5' }]);
assert.deepEqual(zoneChanges('Arm (dominant side)', 'hurt'), []);

console.log('ok');
