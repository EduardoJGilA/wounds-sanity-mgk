import assert from 'node:assert/strict';
import { parseTags, clean, chance, injuryRoll, spellKind, canCure, hpNote, levelKey, crossed, gravity, parseLoss, parseRecovery, knownAdv, applySanity, tierRank } from './src/logic.js';
import { DATA } from './src/data.js';

const t = parseTags('Texto. [Cura: Grave] [Estados: envenenado, Paralizado, confundido] [Miembro: 1d8] [Cicatriz horrible: segura] [Tabla: injury.fire 2d6] [Hechizo: calm-emotions] [Agotamiento: 1] [Enfermedad] [Duración: 2d6 rondas]');
assert.deepEqual([t.cure, t.statuses, t.limb, t.horrible, t.table, t.spells, t.exhaustion, t.disease, t.duration],
  ['Grave', ['poisoned', 'paralyzed'], '1d8', 'segura', { key: 'injury.fire', formula: '2d6' }, ['calm-emotions'], 1, true, { formula: '2d6', unit: 'rounds' }]);
assert.equal(parseTags('<p>[Cure: Minor] [Statuses: blinded]</p>').statuses[0], 'blinded');
assert.equal(tierRank(parseTags('[Cure: Minor]').cure), 1);
assert.equal(clean('<p>Hola [Cura: Media] mundo</p>'), 'Hola mundo');
assert.equal(chance('segura', () => 9), true);
assert.equal(chance('1d8', n => (assert.equal(n, 8), 1)), true);
assert.equal(chance('1d8', () => 2), false);
assert.equal(chance(null, () => 1), false);
assert.deepEqual(injuryRoll({ crit: true, overflow: 30, maxHp: 40 }), { formula: '2d20kl', mod: -2 });
assert.deepEqual(injuryRoll({ crit: false, overflow: 5, maxHp: 40 }), { formula: '1d20', mod: 0 });
// spells
assert.equal(spellKind('lesser-restoration'), 'lesser');
assert.equal(spellKind('restauracion-mayor'), 'greater');
assert.equal(spellKind('curar-heridas', ['heal']), 'hp');
assert.equal(spellKind('fireball', ['damage']), null);
const inj = (tier, extra = {}) => ({ tier, statuses: [], spells: [], ...extra });
assert.ok(canCure({ kind: 'hp', level: 1 }, inj('Leve')) && !canCure({ kind: 'hp', level: 1 }, inj('Media')));
assert.ok(canCure({ kind: 'hp', level: 3 }, inj('Grave')) && canCure({ kind: 'hp', level: 6 }, inj('Crítica')));
assert.ok(canCure({ kind: 'lesser' }, inj('Media')) && !canCure({ kind: 'lesser' }, inj('Grave')));
assert.ok(canCure({ kind: 'lesser' }, inj('Grave', { statuses: ['poisoned'] })) && canCure({ kind: 'lesser' }, inj('Grave', { disease: true })));
assert.ok(canCure({ kind: 'greater' }, inj('Crítica')) && !canCure({ kind: 'greater' }, inj('Permanente')));
assert.ok(canCure({ kind: 'regen' }, inj('Permanente', { perm: 'limb' })) && canCure({ kind: 'heal' }, inj('Permanente', { perm: 'blind' })) && !canCure({ kind: 'heal' }, inj('Permanente', { perm: 'limb' })));
assert.ok(canCure({ kind: null, identifier: 'calm-emotions' }, inj('Grave', { spells: ['calm-emotions'] })));
assert.ok(!canCure({ kind: 'hp', level: 9 }, inj('—')));
assert.deepEqual([hpNote('hp', 'Leve'), hpNote('hp', 'Media'), hpNote('hp', 'Crítica'), hpNote('lesser', 'Media')], ['', 'half', 'none', '']);
// sanity
assert.deepEqual([levelKey(100), levelKey(81), levelKey(80), levelKey(55), levelKey(20), levelKey(10), levelKey(0)], ['sane', 'sane', 'uneasy', 'troubled', 'lost', 'eroded', 'mad']);
assert.deepEqual(crossed(100, 79), [80]);
assert.deepEqual(crossed(100, 39), [80, 60, 40]);
assert.deepEqual(crossed(60, 58), []);
assert.deepEqual([gravity(80), gravity(60), gravity(40), gravity(20)], ['minor', 'minor', 'strong', 'major']);
assert.deepEqual(parseLoss('1/0/10;3/1/12')[1], { fail: 3, ok: 1, dc: 12 });
assert.deepEqual(parseRecovery('1;1;5;3;10'), { rest: 1, relief: 1, milestone: 5, therapy: 3, greater: 10 });
assert.ok(knownAdv(2, 'Cadáveres', ['cadáveres']) && !knownAdv(3, 'cadáveres', ['cadáveres']) && !knownAdv(0, '', []));
let r = applySanity({}, -21, { horror: 'sangre' });
assert.deepEqual([r.state.value, r.state.low, r.res.crossed, r.res.temporal], [79, 80, [80], true]);
r = applySanity(r.state, -60); // 79 -> 19: crosses 60,40,20 -> indefinite, max 95
assert.deepEqual([r.state.value, r.state.max, r.state.low, r.res.crossed, r.res.indefinite], [19, 95, 20, [60, 40, 20], true]);
r = applySanity(r.state, +100);
assert.equal(r.state.value, 95);
r = applySanity(r.state, -5); // back down past 80 again: no new trait (low=20)
assert.deepEqual(r.res.crossed, []);
let s = {};
for (let i = 0; i < 3; i++) ({ state: s, res: r.res } = applySanity(s, -1, { horror: 'No muertos' }));
assert.deepEqual([s.known, r.res.newKnown], [['No muertos'], 'No muertos']);
assert.equal(applySanity({ value: 3 }, -9).res.mad, true);
assert.equal(applySanity({ value: 60, low: 60 }, -9).res.temporal, false);
// data sanity: each injury table covers 1..20, markers parse
for (const [k, tb] of Object.entries(DATA.injury)) {
  const cov = new Set(); tb.rows.forEach(r => { for (let i = r.range[0]; i <= r.range[1]; i++) cov.add(i); });
  assert.equal(cov.size, 20, k);
  tb.rows.forEach(r => r.tags && assert.ok(parseTags(r.tags).cure !== null || parseTags(r.tags).table, `${k} ${r.name}`));
}
for (const k of ['phobias', 'manias', 'episodes']) assert.equal(DATA[k].rows.length, 20);
console.log('ok');
