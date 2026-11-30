import './style.css';
import EN_LANG from '../lang/en.json';
import ES_LANG from '../lang/es.json';
import { getDefaultData } from './data.js';
import {
  DEFAULT_RULES, EVENT_KEYS,
  applySanity, canCure, clean, describeCure, extractDuration, extractMedicineDc, formatRemainingTime, formatTags, gravity, hpNote,
  injuryRoll, knownAdv, levelKey, normalizeRules, parseChanceDie, parseChatCommand, parseLoss, parseRecovery,
  parseTags, pickDamageType, spellKind, stripHtml, tierKey, tierRank, zoneChanges
} from './logic.js';
import { createConfigAppClass } from './config-app.js';

const { DialogV2 } = foundry.applications.api;
const ID = 'wounds-sanity-mgk';
const STRINGS = { en: EN_LANG.WSM, es: ES_LANG.WSM };
const getRules = () => normalizeRules(game.settings?.settings?.has(`${ID}.rules`) ? game.settings.get(ID, 'rules') : DEFAULT_RULES);
const getLang = () => {
  const pref = getRules().language;
  if (pref === 'en' || pref === 'es') return pref;
  return game.i18n?.lang === 'es' ? 'es' : 'en';
};
const lookupStr = (dict, key) => key.split('.').reduce((o, p) => (o && typeof o === 'object' ? o[p] : undefined), dict);
const t = (k, d) => {
  const raw = lookupStr(STRINGS[getLang()], k) ?? lookupStr(STRINGS.en, k) ?? k;
  if (!d || typeof raw !== 'string') return String(raw);
  return raw.replace(/\{(\w+)\}/g, (_, m) => (m in d ? String(d[m]) : `{${m}}`));
};
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const isMainGM = () => game.user === game.users.activeGM;
const DMG = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];
const BLEED = ['slashing', 'piercing', 'bludgeoning'];
const TABLE_KEYS = [...DMG.map(d => `injury.${d}`), 'phobias', 'manias', 'episodes', 'zone', 'head'];
const ICON = { injury: 'icons/svg/blood.svg', limb: 'icons/svg/bones.svg', scar: 'icons/svg/bones.svg', trait: 'icons/svg/terror.svg', episode: 'icons/svg/daze.svg', limit: 'icons/svg/skull.svg' };
const roll = async f => (await new Roll(String(f)).evaluate()).total;
async function rollVisible(formula) {
  const r = await new Roll(String(formula)).evaluate();
  if (game.dice3d?.showForRoll) await game.dice3d.showForRoll(r, game.user, true);
  return r.total;
}
const tierLabel = tier => t(`Tier.${tierKey(tier)}`);

const CUSTOM_SPELL_KEY = { 'calm-emotions': 'calmEmotions', 'calmar-emociones': 'calmEmotions' };
function formatCureGuide(inj) {
  const c = describeCure(inj);
  const parts = [];
  if (c.hpLevel > 0) {
    const key = c.hpPenalty === 'none' ? 'CureGuide.hpNone' : c.hpPenalty === 'half' ? 'CureGuide.hpHalf' : 'CureGuide.hp';
    parts.push(t(key, { lvl: c.hpLevel }));
  }
  if (c.lesser) parts.push(t('CureGuide.lesser'));
  if (c.greater) parts.push(t('CureGuide.greater'));
  if (c.heal) parts.push(t('CureGuide.heal'));
  if (c.regen) parts.push(t('CureGuide.regen'));
  const seenCustom = new Set();
  for (const sp of c.customSpells) {
    const knownKey = CUSTOM_SPELL_KEY[sp];
    const label = knownKey ? t(`CureGuide.${knownKey}`) : sp.replace(/-/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());
    const norm = label.toLowerCase();
    if (!seenCustom.has(norm)) {
      seenCustom.add(norm);
      parts.push(label);
    }
  }
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(', ')}${t('CureGuide.or')}${parts.at(-1)}`;
}
const effectCureGuide = e => formatCureGuide({
  tier: e.getFlag(ID, 'tier'),
  statuses: e.getFlag(ID, 'statuses') ?? [],
  disease: !!e.getFlag(ID, 'disease'),
  spells: e.getFlag(ID, 'spells') ?? [],
  perm: e.getFlag(ID, 'perm') ?? null
});

// Reads Simple Calendar Reborn custom day/hour/minute lengths when active, else standard 60/3600/86400.
function calendarUnits() {
  const sc = globalThis.SimpleCalendar?.api?.getCurrentCalendar?.()?.time;
  const minute = Number(sc?.secondsInMinute) || 60;
  const hour = (Number(sc?.minutesInHour) || 60) * minute;
  const day = (Number(sc?.hoursInDay) || 24) * hour;
  return { minute, hour, day };
}
function secondsForUnit(unit) {
  const u = calendarUnits();
  return ({ rounds: 6, minutes: u.minute, hours: u.hour, days: u.day })[unit] ?? u.minute;
}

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

async function drawResult(key, { formula = null, mod = 0, rawRoll = null } = {}, depth = 0) {
  const table = getTable(key);
  if (!table || !table.results?.size) { ui.notifications.warn(t('NoTable', { key })); return null; }
  const useRaw = rawRoll !== null && rawRoll !== undefined && depth === 0;
  const r = useRaw ? null : await new Roll(formula || table.formula || '1d20').evaluate();
  const baseTotal = useRaw ? Number(rawRoll) : r.total;
  const ranges = table.results.map(x => x.range).filter(x => Array.isArray(x) && x.length === 2);
  if (!ranges.length) return null;
  const lo = Math.min(...ranges.map(x => x[0])), hi = Math.max(...ranges.map(x => x[1]));
  const total = Math.clamp(baseTotal + mod, lo, hi);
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
  const chosen = lang === 'es' ? 'es' : lang === 'en' ? 'en' : getLang();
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

function exportTablesBundle() {
  const out = {};
  for (const key of TABLE_KEYS) {
    const tb = getTable(key);
    if (!tb) continue;
    out[key] = {
      name: tb.name,
      formula: tb.formula ?? '1d20',
      notes: stripHtml(tb.description) ? [stripHtml(tb.description)] : [],
      rows: [...tb.results]
        .sort((a, b) => (b.range?.[0] ?? 0) - (a.range?.[0] ?? 0))
        .map(r => ({
          range: r.range ?? [1, 1],
          name: r.name ?? '',
          text: clean(r.description),
          tags: parseTags(r.description)
        }))
    };
  }
  return out;
}

async function importTablesBundle(bundle) {
  let count = 0;
  const curIds = { ...(game.settings.get(ID, 'tables') ?? {}) };
  const folderName = getLang() === 'es' ? 'Heridas y Cordura' : 'Wounds & Sanity';
  let folder = game.folders.find(f => f.type === 'RollTable' && (f.getFlag(ID, 'defaultFolder') || f.name === folderName));
  if (!folder) folder = await Folder.create({ name: folderName, type: 'RollTable', flags: { [ID]: { defaultFolder: true } } });

  for (const [key, def] of Object.entries(bundle)) {
    if (!TABLE_KEYS.includes(key) || !def || !Array.isArray(def.rows)) continue;
    const docs = def.rows.map(r => {
      const lo = Number(r.range?.[0]) || 1, hi = Number(r.range?.[1]) || lo;
      const tagStr = typeof r.tags === 'string' ? r.tags : (r.tags && typeof r.tags === 'object' ? formatTags(r.tags, getLang()) : '');
      return {
        type: 'text',
        name: String(r.name ?? '—'),
        description: `${r.text ? `<p>${esc(r.text)}</p>` : ''}${tagStr ? `<p>${esc(tagStr)}</p>` : ''}`,
        range: [Math.min(lo, hi), Math.max(lo, hi)],
        weight: Math.max(1, Math.abs(hi - lo) + 1)
      };
    });
    let tb = getTable(key);
    if (tb) {
      await tb.update({ name: String(def.name || tb.name), formula: String(def.formula || '1d20') });
      const oldIds = tb.results.map(x => x.id);
      if (oldIds.length) await tb.deleteEmbeddedDocuments('TableResult', oldIds);
      if (docs.length) await tb.createEmbeddedDocuments('TableResult', docs);
    } else {
      tb = await RollTable.create({
        name: String(def.name || t(`Key.${key}`)),
        formula: String(def.formula || '1d20'),
        folder: folder.id,
        results: docs,
        flags: { [ID]: { key } }
      });
    }
    curIds[key] = tb.uuid;
    count++;
  }
  await game.settings.set(ID, 'tables', curIds);
  return count;
}

/* ---------- effects ---------- */
const fx = (actor, kind) => actor.effects.filter(e => e.getFlag(ID, 'kind') && (!kind || [kind].flat().includes(e.getFlag(ID, 'kind'))));

const durationToFoundry = (n, unit) => unit === 'rounds'
  ? { rounds: n }
  : { seconds: n * secondsForUnit(unit), startTime: game.time?.worldTime ?? 0 };

function durationFlags(n, unit) {
  const badge = `${n}${t(`UnitShort.${unit}`)}`;
  if (unit === 'rounds') return { durationBadge: badge, remainingRounds: n };
  const now = game.time?.worldTime ?? 0;
  return {
    durationBadge: badge,
    expiresAt: now + n * secondsForUnit(unit),
    ...(unit === 'days' ? { remainingDays: n } : {})
  };
}

async function addEffect(actor, { kind, name, text, tier = 'none', statuses = [], duration = null, changes = [], data = {} }) {
  let d = {}, extra = {};
  if (duration) {
    const n = await roll(duration.formula);
    d = durationToFoundry(n, duration.unit);
    extra = durationFlags(n, duration.unit);
  }
  const [e] = await actor.createEmbeddedDocuments('ActiveEffect', [{
    name, img: ICON[kind], description: text, statuses, duration: d, changes,
    flags: { [ID]: { kind, tier: tierKey(tier), statuses, ...extra, ...data } }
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

async function applyLimbLoss(actor, z, type, rules) {
  const lines = [];
  await addEffect(actor, {
    kind: 'limb', name: `${t('LimbLost')}: ${z.name}`, text: z.lost, tier: 'permanent',
    changes: zoneChanges(z.name, 'lost'), data: { perm: 'limb' }
  });
  const limbGuide = formatCureGuide({ tier: 'permanent', perm: 'limb' });
  lines.push(`<p class="wsm-bad">${t('LimbLost')}: <b>${esc(z.name)}</b> — ${esc(z.lost)}</p>`);
  if (limbGuide) lines.push(`<p class="wsm-cure-line"><i class="fa-solid fa-wand-magic-sparkles"></i> ${t('Cure')}: <b>${esc(tierLabel('permanent'))}</b> — ${esc(limbGuide)}</p>`);
  if (BLEED.includes(type)) {
    await addEffect(actor, {
      kind: 'injury', name: t('Bleeding'), text: t('BleedingText'), tier: 'minor',
      data: { bleeding: true }
    });
    lines.push(`<p class="wsm-bad">${t('BleedingText')}</p>`);
  }
  return lines;
}

async function applyInjury(actor, { type, crit = false, over = 0, rawRoll = null }) {
  const rules = getRules();
  const { formula, mod } = injuryRoll({ crit, overflow: over, maxHp: actor.system.attributes.hp.max }, rules);
  const d = await drawResult(`injury.${type}`, { formula, mod, rawRoll });
  if (!d) return null;
  const dmgLabel = game.i18n.localize(CONFIG.DND5E.damageTypes[type]?.label ?? type);
  const lines = [
    `<h3>${t('InjuryTitle', { name: esc(actor.name) })}</h3>`,
    `<p>${t('Damage')}: <b>${esc(dmgLabel)}</b>${crit && rules.critDisadvantage ? ` · ${t('Crit')}` : ''}${mod ? ` · ${t('Brutal', { mod })}` : ''}</p>`,
    ...(d.via ?? []).map(v => `<p>${esc(v.name)} (${v.total}) →</p>`),
    `<p><b>${d.total}: ${esc(d.name)}</b> — ${esc(clean(d.text))}</p>`
  ];
  const tags = d.tags;
  const dur = extractDuration(d.text, tags);
  let lost = false, inj = null, pendingLimb = null;
  if (tags.cure !== null) {
    const tk = tierKey(tags.cure);
    const perm = tk === 'permanent' ? (tags.statuses.includes('blinded') ? 'blind' : tags.statuses.includes('deafened') ? 'deaf' : null) : null;
    inj = await addEffect(actor, {
      kind: 'injury', name: d.name, text: clean(d.text), tier: tk, statuses: tags.statuses,
      duration: dur && !rules.playerRollsInjury ? dur : null,
      data: { disease: tags.disease, spells: tags.spells, scar: tags.scar, horrible: tags.horrible, dmg: type, perm }
    });
    const guide = formatCureGuide({ tier: tk, statuses: tags.statuses, disease: tags.disease, spells: tags.spells, perm });
    lines.push(guide
      ? `<p class="wsm-cure-line"><i class="fa-solid fa-wand-magic-sparkles"></i> ${t('Cure')}: <b>${esc(tierLabel(tk))}</b> — ${esc(guide)}</p>`
      : `<p class="wsm-cure-line">${t('Cure')}: <b>${esc(tierLabel(tk))}</b></p>`);
    if (tags.exhaustion) {
      const ex = actor.system.attributes.exhaustion ?? 0;
      await actor.update({ 'system.attributes.exhaustion': Math.min(6, ex + tags.exhaustion) });
    }
    if (tags.limb) {
      const z = await drawZone();
      if (z) {
        await addEffect(actor, {
          kind: 'limb', name: `${t('LimbHurt')}: ${z.name}`, text: z.hurt, tier: tk,
          changes: zoneChanges(z.name, 'hurt'), data: { parent: inj.id }
        });
        lines.push(`<p>${t('LimbHurt')}: <b>${esc(z.name)}</b> — ${esc(z.hurt)}</p>`);
        const die = parseChanceDie(tags.limb);
        if (die?.always) {
          lost = true;
          lines.push(...await applyLimbLoss(actor, z, type, rules));
        } else if (die?.formula) {
          if (rules.playerRollsInjury) {
            pendingLimb = { z, formula: die.formula, type };
          } else {
            const rolled = await rollVisible(die.formula);
            if (rolled === 1) {
              lost = true;
              lines.push(...await applyLimbLoss(actor, z, type, rules));
            }
          }
        }
      }
    }
  }
  await say(lines.join(''), actor);
  if (inj && dur && rules.playerRollsInjury) {
    await postDurationCard(actor, inj, dur);
  }
  if (pendingLimb) {
    await postActionCard({
      kind: 'limbRisk',
      actorUuid: actor.uuid,
      actorName: actor.name,
      zone: pendingLimb.z,
      dmgType: pendingLimb.type,
      formula: pendingLimb.formula,
      resolved: null
    }, actor);
  }
  if (rules.sanityEnabled) {
    const sanLvl = lost && rules.limbSanityLevel >= 0 ? rules.limbSanityLevel
      : tierRank(tags.cure) === 4 && rules.critSanityLevel >= 0 ? rules.critSanityLevel : -1;
    const sanReason = lost ? t('ReasonLimb') : t('ReasonCritical');
    if (sanLvl >= 0) {
      if (rules.playerRollsInjury) {
        await postActionCard({
          kind: 'sanity',
          level: sanLvl,
          actorUuid: actor.uuid,
          actorName: actor.name,
          reason: sanReason,
          horror: '',
          resolved: null
        }, actor);
      } else {
        await sanityEvent(actor, sanLvl, '', sanReason);
      }
    }
  }
  return d;
}

function postDurationCard(actor, effect, dur) {
  return postActionCard({
    kind: 'duration',
    actorUuid: actor.uuid,
    actorName: actor.name,
    effectId: effect.id,
    effectName: effect.name,
    formula: dur.formula,
    unit: dur.unit,
    resolved: null
  }, actor);
}

function postWoundCard(actor, { type, crit = false, over = 0 }) {
  const rules = getRules();
  const { formula, mod } = injuryRoll({ crit, overflow: over, maxHp: actor.system.attributes.hp.max }, rules);
  return postActionCard({
    kind: 'wound',
    actorUuid: actor.uuid,
    actorName: actor.name,
    type,
    crit: !!crit,
    over: Number(over) || 0,
    formula,
    mod,
    resolved: null
  }, actor);
}

function triggerInjury(actor, hit) {
  return getRules().playerRollsInjury ? postWoundCard(actor, hit) : applyInjury(actor, hit);
}

async function applyScar(actor, horrible) {
  const z = await drawZone();
  if (!z) return null;
  await addEffect(actor, horrible
    ? { kind: 'scar', name: `${t('ScarHorrible')}: ${z.name}`, text: z.horrible, tier: 'permanent', data: { perm: 'scar', zone: z.name } }
    : { kind: 'scar', name: `${t('Scar')}: ${z.name}`, text: t('ScarText'), tier: 'none' });
  return z;
}

async function cureEffect(actor, effect, { silent = false, spellName = '', reasonText = '', hpNoteKey = '' } = {}) {
  const rules = getRules();
  const f = effect.flags[ID] ?? {};
  const headline = reasonText || (spellName
    ? t('CuredBySpell', { name: esc(actor.name), effect: esc(effect.name), spell: esc(spellName) })
    : t('Cured', { name: esc(actor.name), effect: esc(effect.name) }));
  const lines = [`<p>${headline}</p>`];
  if (hpNoteKey) lines.push(`<p class="wsm-cure-note">${esc(t(`HpNote.${hpNoteKey}`))}</p>`);

  const horDie = parseChanceDie(f.horrible);
  const scrDie = parseChanceDie(f.scar);
  let pendingScar = null;
  if (horDie?.always) {
    const z = await applyScar(actor, true);
    if (z) lines.push(`<p>${t('ScarHorrible')}: <b>${esc(z.name)}</b></p>`);
  } else if (horDie?.formula) {
    if (rules.playerRollsInjury) {
      pendingScar = { formula: horDie.formula, horrible: true, fallbackAlways: !!scrDie?.always };
    } else if ((await rollVisible(horDie.formula)) === 1) {
      const z = await applyScar(actor, true);
      if (z) lines.push(`<p>${t('ScarHorrible')}: <b>${esc(z.name)}</b></p>`);
    } else if (scrDie?.always) {
      const z = await applyScar(actor, false);
      if (z) lines.push(`<p>${t('Scar')}: <b>${esc(z.name)}</b></p>`);
    }
  } else if (scrDie?.always) {
    const z = await applyScar(actor, false);
    if (z) lines.push(`<p>${t('Scar')}: <b>${esc(z.name)}</b></p>`);
  } else if (scrDie?.formula) {
    if (rules.playerRollsInjury) {
      pendingScar = { formula: scrDie.formula, horrible: false, fallbackAlways: false };
    } else if ((await rollVisible(scrDie.formula)) === 1) {
      const z = await applyScar(actor, false);
      if (z) lines.push(`<p>${t('Scar')}: <b>${esc(z.name)}</b></p>`);
    }
  }

  if (f.perm === 'scar' && f.zone) await addEffect(actor, { kind: 'scar', name: `${t('Scar')}: ${f.zone}`, text: t('ScarText'), tier: 'none' });
  const effectName = effect.name;
  const kids = actor.effects.filter(e => e.getFlag(ID, 'parent') === effect.id).map(e => e.id);
  await actor.deleteEmbeddedDocuments('ActiveEffect', [effect.id, ...kids]);
  if (!silent) await say(lines.join(''), actor);
  if (pendingScar) {
    await postActionCard({
      kind: 'scarRisk',
      actorUuid: actor.uuid,
      actorName: actor.name,
      effectName,
      formula: pendingScar.formula,
      horrible: pendingScar.horrible,
      fallbackAlways: pendingScar.fallbackAlways,
      resolved: null
    }, actor);
  }
}

async function treatWithMedicine(actor, effect) {
  const dc = effect.getFlag(ID, 'bleeding') ? 15 : (extractMedicineDc(effect.description) ?? 15);
  const treater = resolveClickActor() ?? actor;
  const rolls = await treater.rollSkill?.(
    { skill: 'med', target: dc },
    { configure: false },
    { data: { flavor: `${t('MedBtn', { dc: t('DC'), target: dc })} · ${esc(actor.name)}: ${esc(effect.name)}` } }
  );
  const r = rolls?.[0];
  if (!r) return false;
  const ok = r.isSuccess ?? r.total >= dc;
  if (ok) {
    request('medicineSuccess', { uuid: actor.uuid, effectId: effect.id, treaterName: treater.name, dc });
    return true;
  }
  await say(`<p>${t('MedFailed', { treater: esc(treater.name), name: esc(actor.name), effect: esc(effect.name), dc: t('DC'), target: dc })}</p>`, treater);
  return false;
}

/* ---------- sanity ---------- */
const getSan = a => ({ value: 100, max: 100, low: 100, known: [], counts: {}, restUsed: false, reliefUsed: false, ...(a.getFlag(ID, 'san') ?? {}) });
const saveSan = (a, s) => {
  const upd = { [`flags.${ID}.san`]: s };
  if (a.system?.abilities?.san) {
    upd['system.abilities.san.value'] = s.value;
    upd['system.abilities.san.max'] = s.max;
  }
  return a.update(upd);
};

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
  if (!rules.sanityEnabled) return null;
  const L = rules.loss[idx];
  if (!L) return null;
  const s = getSan(actor);
  const advantage = knownAdv(idx, horror, s.known, rules);
  const rolls = await actor.rollSavingThrow(
    { ability: rules.saveAbility, target: L.dc, ...(advantage ? { advantage: true } : {}) },
    { configure: false },
    { data: { flavor: `${t('SanSave')} · ${t(`Event.${EVENT_KEYS[idx]}`)} (${t('DC')} ${L.dc})${horror ? ` · ${esc(horror)}` : ''}${reason ? ` · ${esc(reason)}` : ''}${advantage ? ` · ${t('KnownAdv')}` : ''}` } }
  );
  const r = rolls?.[0];
  if (!r) return null;
  const ok = r.isSuccess ?? r.total >= L.dc;
  const loss = ok ? L.ok : L.fail;
  if (loss) await changeSanity(actor, -loss, { horror, reason: reason || t(`Event.${EVENT_KEYS[idx]}`) });
  else await say(`<p>${t('NoLoss', { name: esc(actor.name) })}</p>`, actor);
  return { total: r.total, passed: ok, loss };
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
function formatSanityOutcome(o) {
  const result = t(o.passed ? 'Chat.SavePass' : 'Chat.SaveFail');
  return o.loss > 0
    ? t('Chat.SaveOutcomeLoss', { name: o.name, total: o.total, result, loss: o.loss, abbr: t('SanAbbr') })
    : t('Chat.SaveOutcomeNone', { name: o.name, total: o.total, result });
}

function renderCardHtml(card) {
  const claimed = card.claimed ?? [];
  const formatClaimedItem = c => Number.isFinite(c.total)
    ? `${c.name} (${c.total}${c.loss > 0 ? `, −${c.loss}` : ''})`
    : c.name;
  const claimedLine = claimed.length
    ? `<div class="wsm-chat-claimed"><i class="fa-solid fa-check"></i> ${esc(t('Chat.Claimed', { names: claimed.map(formatClaimedItem).join(', ') }))}</div>`
    : '';
  const closedBanner = card.closed
    ? `<div class="wsm-chat-claimed"><i class="fa-solid fa-check-double"></i> ${esc(t('Chat.Resolved'))}</div>`
    : '';
  if (card.kind === 'wound') {
    const dmgLabel = game.i18n.localize(CONFIG.DND5E.damageTypes[card.type]?.label ?? card.type);
    const modStr = card.mod ? (card.mod > 0 ? ` + ${card.mod}` : ` − ${Math.abs(card.mod)}`) : '';
    const rollStr = `${card.formula}${modStr}`;
    const details = [
      `${t('Damage')}: <b>${esc(dmgLabel)}</b>`,
      card.crit && getRules().critDisadvantage ? esc(t('Crit')) : '',
      card.mod ? esc(t('Brutal', { mod: card.mod })) : ''
    ].filter(Boolean).join(' · ');
    const actionBlock = card.resolved
      ? `<div class="wsm-chat-claimed"><i class="fa-solid fa-check"></i> ${esc(t('Chat.WoundResolved', { total: card.resolved.total, name: card.resolved.name }))}</div>`
      : `<div class="wsm-chat-actions"><button type="button" class="wsm-chat-btn wsm-chat-primary" data-wsm-card-action="rollWound"><i class="fa-solid fa-dice-d20"></i> ${esc(t('Chat.WoundBtn', { roll: rollStr }))}</button></div>`;
    return `<div class="wsm-chat-card wsm-chat-wound">
      <div class="wsm-chat-head">
        <i class="fa-solid fa-heart-crack"></i>
        <span class="wsm-chat-title">${esc(t('Chat.WoundTitle', { name: card.actorName }))}</span>
        <span class="wsm-chat-badge">${esc(dmgLabel)}</span>
      </div>
      <p class="wsm-chat-desc">${details}</p>
      ${actionBlock}
    </div>`;
  }
  if (card.kind === 'duration') {
    const unitLbl = t(`Unit.${card.unit}`);
    const rollStr = `${card.formula} ${unitLbl}`;
    const actionBlock = card.resolved
      ? `<div class="wsm-chat-claimed"><i class="fa-solid fa-check"></i> ${esc(t('Chat.DurationResolved', { value: card.resolved.label }))}</div>`
      : `<div class="wsm-chat-actions"><button type="button" class="wsm-chat-btn wsm-chat-primary" data-wsm-card-action="rollDuration"><i class="fa-solid fa-hourglass-half"></i> ${esc(t('Chat.DurationBtn', { roll: rollStr }))}</button></div>`;
    return `<div class="wsm-chat-card wsm-chat-duration">
      <div class="wsm-chat-head">
        <i class="fa-solid fa-hourglass-half"></i>
        <span class="wsm-chat-title">${esc(t('Chat.DurationTitle', { effect: card.effectName }))}</span>
        <span class="wsm-chat-badge">${esc(rollStr)}</span>
      </div>
      <p class="wsm-chat-desc">${esc(t('Chat.DurationDesc', { name: card.actorName }))}</p>
      ${actionBlock}
    </div>`;
  }
  if (card.kind === 'limbRisk') {
    const zName = card.zone?.name ?? '';
    const actionBlock = card.resolved
      ? `<div class="wsm-chat-claimed"><i class="fa-solid ${card.resolved.lost ? 'fa-skull' : 'fa-check'}"></i> ${esc(card.resolved.lost ? t('Chat.LimbLost', { zone: zName }) : t('Chat.LimbSaved', { roll: card.resolved.roll, zone: zName }))}</div>`
      : `<div class="wsm-chat-actions"><button type="button" class="wsm-chat-btn wsm-chat-primary" data-wsm-card-action="rollLimb"><i class="fa-solid fa-dice-d20"></i> ${esc(t('Chat.LimbBtn', { formula: card.formula }))}</button></div>`;
    return `<div class="wsm-chat-card wsm-chat-wound">
      <div class="wsm-chat-head">
        <i class="fa-solid fa-bone"></i>
        <span class="wsm-chat-title">${esc(t('Chat.LimbTitle', { zone: zName }))}</span>
        <span class="wsm-chat-badge">${esc(card.formula)}</span>
      </div>
      <p class="wsm-chat-desc">${esc(t('Chat.LimbDesc', { name: card.actorName, zone: zName }))}</p>
      ${actionBlock}
    </div>`;
  }
  if (card.kind === 'scarRisk') {
    const kindLbl = card.horrible ? t('ScarHorrible') : t('Scar');
    const actionBlock = card.resolved
      ? `<div class="wsm-chat-claimed"><i class="fa-solid fa-check"></i> ${esc(card.resolved.scar ? t('Chat.ScarLeft', { kind: card.resolved.kind, zone: card.resolved.zone }) : t('Chat.ScarNone', { roll: card.resolved.roll }))}</div>`
      : `<div class="wsm-chat-actions"><button type="button" class="wsm-chat-btn wsm-chat-primary" data-wsm-card-action="rollScar"><i class="fa-solid fa-dice-d20"></i> ${esc(t('Chat.ScarBtn', { formula: card.formula }))}</button></div>`;
    return `<div class="wsm-chat-card">
      <div class="wsm-chat-head">
        <i class="fa-solid fa-bandage"></i>
        <span class="wsm-chat-title">${esc(t('Chat.ScarTitle', { effect: card.effectName }))}</span>
        <span class="wsm-chat-badge">${esc(card.formula)}</span>
      </div>
      <p class="wsm-chat-desc">${esc(t('Chat.ScarDesc', { name: card.actorName, kind: kindLbl.toLowerCase() }))}</p>
      ${actionBlock}
    </div>`;
  }
  if (card.kind === 'sanity') {
    const rules = getRules();
    const L = rules.loss[card.level] ?? rules.loss[0];
    const lvlLabel = t(`Event.${EVENT_KEYS[card.level] ?? 'minor'}`);
    const abLabel = t(`AbilityShort.${rules.saveAbility}`);
    const meta = t('Chat.SaveMeta', { ability: abLabel, dc: t('DC'), target: L.dc, fail: L.fail, ok: L.ok });
    const extra = [card.actorName ? `<b>${esc(card.actorName)}</b>` : '', card.reason ? esc(card.reason) : '', card.horror ? `<b>${esc(card.horror)}</b>` : ''].filter(Boolean).join(' · ');
    const isSingle = Boolean(card.actorUuid);
    let bodyBlock = '';
    if (isSingle && card.resolved) {
      bodyBlock = `<div class="wsm-chat-claimed"><i class="fa-solid fa-check"></i> ${esc(formatSanityOutcome(card.resolved))}</div>`;
    } else if (isSingle) {
      bodyBlock = `<div class="wsm-chat-actions"><button type="button" class="wsm-chat-btn wsm-chat-primary" data-wsm-card-action="claim"><i class="fa-solid fa-dice-d20"></i> ${esc(t('Chat.SaveBtn'))}</button></div>`;
    } else if (card.closed) {
      bodyBlock = `${closedBanner}${claimedLine}`;
    } else {
      bodyBlock = `<div class="wsm-chat-actions">
        <button type="button" class="wsm-chat-btn wsm-chat-primary" data-wsm-card-action="claim"><i class="fa-solid fa-dice-d20"></i> ${esc(t('Chat.SaveBtn'))}</button>
        <button type="button" class="wsm-chat-btn wsm-chat-gm" data-wsm-card-action="selected"><i class="fa-solid fa-users"></i> ${esc(t('Chat.ApplySelected'))}</button>
        <button type="button" class="wsm-chat-btn wsm-chat-gm wsm-chat-close" data-wsm-card-action="close" data-tooltip="${esc(t('Chat.CloseCard'))}"><i class="fa-solid fa-check-double"></i></button>
      </div>
      ${claimedLine}`;
    }
    return `<div class="wsm-chat-card wsm-chat-sanity">
      <div class="wsm-chat-head">
        <i class="fa-solid fa-brain"></i>
        <span class="wsm-chat-title">${esc(t('Chat.SaveTitle', { level: lvlLabel }))}</span>
        <span class="wsm-chat-badge">${esc(abLabel)} ${esc(t('DC'))} ${L.dc}</span>
      </div>
      <p class="wsm-chat-desc">${esc(meta)}${extra ? ` · ${extra}` : ''}</p>
      ${bodyBlock}
    </div>`;
  }
  const metaMap = {
    therapy: { icon: 'fa-solid fa-hand-holding-heart', title: t('Chat.TherapyTitle'), desc: t('Chat.TherapyDesc', { n: card.amount }), btn: t('Chat.TherapyBtn', { n: card.amount }) },
    milestone: { icon: 'fa-solid fa-award', title: t('Chat.MilestoneTitle'), desc: t('Chat.MilestoneDesc', { n: card.amount }), btn: t('Chat.MilestoneBtn', { n: card.amount }) },
    relief: { icon: 'fa-solid fa-mug-hot', title: t('Chat.ReliefTitle'), desc: t('Chat.ReliefDesc', { n: card.amount }), btn: t('Chat.ReliefBtn', { n: card.amount }) }
  }[card.kind];
  if (!metaMap) return '';
  const groupBody = card.closed
    ? `${closedBanner}${claimedLine}`
    : `<div class="wsm-chat-actions">
      <button type="button" class="wsm-chat-btn wsm-chat-primary" data-wsm-card-action="claim"><i class="${metaMap.icon}"></i> ${esc(metaMap.btn)}</button>
      <button type="button" class="wsm-chat-btn wsm-chat-gm" data-wsm-card-action="selected"><i class="fa-solid fa-users"></i> ${esc(t('Chat.ApplySelected'))}</button>
      <button type="button" class="wsm-chat-btn wsm-chat-gm wsm-chat-close" data-wsm-card-action="close" data-tooltip="${esc(t('Chat.CloseCard'))}"><i class="fa-solid fa-check-double"></i></button>
    </div>
    ${claimedLine}`;
  return `<div class="wsm-chat-card wsm-chat-${esc(card.kind)}">
    <div class="wsm-chat-head">
      <i class="${metaMap.icon}"></i>
      <span class="wsm-chat-title">${esc(metaMap.title)}</span>
      <span class="wsm-chat-badge">+${card.amount}</span>
    </div>
    <p class="wsm-chat-desc">${esc(metaMap.desc)}</p>
    ${groupBody}
  </div>`;
}

async function postActionCard(card, actor = null) {
  const payload = { claimed: [], ...card };
  return ChatMessage.create({
    content: renderCardHtml(payload),
    speaker: actor ? ChatMessage.getSpeaker({ actor }) : ChatMessage.getSpeaker(),
    flags: { [ID]: { card: payload } }
  });
}

async function markCardClaimed(messageId, actorUuid, actorName, extra = {}) {
  const msg = game.messages.get(messageId);
  const card = msg?.getFlag(ID, 'card');
  if (!card) return;
  const claimed = [...(card.claimed ?? [])];
  if (!claimed.some(c => c.uuid === actorUuid)) claimed.push({ uuid: actorUuid, name: actorName, ...extra });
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
  if (mode === 'rollWound' && card.kind === 'wound') {
    if (card.resolved) return;
    const actor = await fromUuid(card.actorUuid);
    if (!actor) return;
    if (!game.user.isGM && !actor.isOwner) return ui.notifications.warn(t('Chat.OwnerOnly', { name: actor.name }));
    const r = await new Roll(card.formula).evaluate();
    if (game.dice3d?.showForRoll) await game.dice3d.showForRoll(r, game.user, true);
    request('resolveWoundCard', { messageId: message.id, rawRoll: r.total });
    return;
  }
  if (mode === 'rollDuration' && card.kind === 'duration') {
    if (card.resolved) return;
    const actor = await fromUuid(card.actorUuid);
    if (!actor) return;
    if (!game.user.isGM && !actor.isOwner) return ui.notifications.warn(t('Chat.OwnerOnly', { name: actor.name }));
    const r = await new Roll(card.formula).evaluate();
    if (game.dice3d?.showForRoll) await game.dice3d.showForRoll(r, game.user, true);
    request('resolveDurationCard', { messageId: message.id, value: Math.max(1, r.total) });
    return;
  }
  if (mode === 'rollLimb' && card.kind === 'limbRisk') {
    if (card.resolved) return;
    const actor = await fromUuid(card.actorUuid);
    if (!actor) return;
    if (!game.user.isGM && !actor.isOwner) return ui.notifications.warn(t('Chat.OwnerOnly', { name: actor.name }));
    const rolled = await rollVisible(card.formula);
    request('resolveLimbCard', { messageId: message.id, rawRoll: rolled });
    return;
  }
  if (mode === 'rollScar' && card.kind === 'scarRisk') {
    if (card.resolved) return;
    const actor = await fromUuid(card.actorUuid);
    if (!actor) return;
    if (!game.user.isGM && !actor.isOwner) return ui.notifications.warn(t('Chat.OwnerOnly', { name: actor.name }));
    const rolled = await rollVisible(card.formula);
    request('resolveScarCard', { messageId: message.id, rawRoll: rolled });
    return;
  }
  if (mode === 'close') {
    if (!game.user.isGM) return;
    request('closeCard', { messageId: message.id });
    return;
  }
  if (card.closed) return;
  if (card.kind === 'sanity' && card.actorUuid) {
    if (card.resolved) return;
    const actor = await fromUuid(card.actorUuid);
    if (!actor) return;
    if (!game.user.isGM && !actor.isOwner) return ui.notifications.warn(t('Chat.OwnerOnly', { name: actor.name }));
    const res = await sanityEvent(actor, card.level, card.horror ?? '', card.reason ?? '');
    if (res) request('resolveSanityCard', { messageId: message.id, actorUuid: actor.uuid, actorName: actor.name, ...res });
    return;
  }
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
      const res = await sanityEvent(actor, card.level, card.horror ?? '', card.reason ?? '');
      if (res) request('markClaimed', { messageId: message.id, actorUuid: actor.uuid, actorName: actor.name, extra: res });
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
      for (const a of targets) await triggerInjury(a, { type: parsed.type });
      return;
    }
    return manualInjuryDialog(targets[0]);
  }
}

/* ---------- socket (players -> GM) ---------- */
const OPS = {
  async sanity({ uuid, delta, ctx }) { const a = await fromUuid(uuid); if (a) await changeSanity(a, delta, ctx); },
  async cure({ uuid, effectId, spellName = '', hpNoteKey = '' }) { const a = await fromUuid(uuid), e = a?.effects.get(effectId); if (e?.getFlag(ID, 'kind')) await cureEffect(a, e, { spellName, hpNoteKey }); },
  async recover({ uuid, what, amount }) { const a = await fromUuid(uuid); if (a) await recover(a, what, amount); },
  async tickRest({ uuid }) {
    const a = await fromUuid(uuid);
    if (!a) return;
    for (const e of fx(a, ['injury', 'limb'])) {
      if (Number.isFinite(e.getFlag(ID, 'expiresAt'))) continue; // managed live by worldTime / Simple Calendar
      const rem = e.getFlag(ID, 'remainingDays');
      if (!Number.isFinite(rem) || rem <= 0) continue;
      const next = rem - 1;
      if (next <= 0) {
        await cureEffect(a, e, { reasonText: t('CuredByRest', { name: esc(a.name), effect: esc(e.name) }) });
      } else {
        await e.update({
          'duration.seconds': next * secondsForUnit('days'),
          [`flags.${ID}.remainingDays`]: next,
          [`flags.${ID}.durationBadge`]: `${next}${t('UnitShort.days')}`
        });
      }
    }
  },
  async claimCard({ messageId, actorUuid }) {
    const msg = game.messages.get(messageId), card = msg?.getFlag(ID, 'card');
    const a = await fromUuid(actorUuid);
    if (!card || !a || (card.claimed ?? []).some(c => c.uuid === actorUuid)) return;
    const ok = await recover(a, card.kind, card.amount);
    if (ok) await markCardClaimed(messageId, a.uuid, a.name);
  },
  async markClaimed({ messageId, actorUuid, actorName, extra = {} }) { await markCardClaimed(messageId, actorUuid, actorName, extra); },
  async closeCard({ messageId }) {
    const msg = game.messages.get(messageId), card = msg?.getFlag(ID, 'card');
    if (!card || card.closed) return;
    const next = { ...card, closed: true };
    await msg.update({ content: renderCardHtml(next), [`flags.${ID}.card`]: next });
  },
  async resolveSanityCard({ messageId, actorUuid, actorName, total, passed, loss }) {
    const msg = game.messages.get(messageId), card = msg?.getFlag(ID, 'card');
    if (!card || card.kind !== 'sanity' || card.resolved) return;
    const next = { ...card, resolved: { uuid: actorUuid, name: actorName, total, passed: !!passed, loss: Number(loss) || 0 } };
    await msg.update({ content: renderCardHtml(next), [`flags.${ID}.card`]: next });
  },
  async resolveWoundCard({ messageId, rawRoll }) {
    const msg = game.messages.get(messageId), card = msg?.getFlag(ID, 'card');
    if (!card || card.kind !== 'wound' || card.resolved) return;
    const actor = await fromUuid(card.actorUuid);
    if (!actor) return;
    const d = await applyInjury(actor, { type: card.type, crit: card.crit, over: card.over, rawRoll });
    if (!d) return;
    const next = { ...card, resolved: { total: d.total, name: d.name } };
    await msg.update({ content: renderCardHtml(next), [`flags.${ID}.card`]: next });
  },
  async resolveDurationCard({ messageId, value }) {
    const msg = game.messages.get(messageId), card = msg?.getFlag(ID, 'card');
    if (!card || card.kind !== 'duration' || card.resolved) return;
    const actor = await fromUuid(card.actorUuid);
    const effect = actor?.effects.get(card.effectId);
    const n = Math.max(1, Math.trunc(Number(value) || 1));
    const label = `${n} ${t(`Unit.${card.unit}`)}`;
    if (effect) {
      const fl = durationFlags(n, card.unit);
      await effect.update({
        duration: durationToFoundry(n, card.unit),
        ...Object.fromEntries(Object.entries(fl).map(([k, v]) => [`flags.${ID}.${k}`, v]))
      });
    }
    const next = { ...card, resolved: { value: n, label } };
    await msg.update({ content: renderCardHtml(next), [`flags.${ID}.card`]: next });
  },
  async resolveLimbCard({ messageId, rawRoll }) {
    const msg = game.messages.get(messageId), card = msg?.getFlag(ID, 'card');
    if (!card || card.kind !== 'limbRisk' || card.resolved) return;
    const actor = await fromUuid(card.actorUuid);
    if (!actor) return;
    const lost = Number(rawRoll) === 1;
    const rules = getRules();
    if (lost) {
      const lines = await applyLimbLoss(actor, card.zone, card.dmgType, rules);
      await say(lines.join(''), actor);
      if (rules.sanityEnabled && rules.limbSanityLevel >= 0) {
        if (rules.playerRollsInjury) {
          await postActionCard({
            kind: 'sanity',
            level: rules.limbSanityLevel,
            actorUuid: actor.uuid,
            actorName: actor.name,
            reason: t('ReasonLimb'),
            horror: '',
            resolved: null
          }, actor);
        } else {
          await sanityEvent(actor, rules.limbSanityLevel, '', t('ReasonLimb'));
        }
      }
    }
    const next = { ...card, resolved: { roll: Number(rawRoll), lost } };
    await msg.update({ content: renderCardHtml(next), [`flags.${ID}.card`]: next });
  },
  async resolveScarCard({ messageId, rawRoll }) {
    const msg = game.messages.get(messageId), card = msg?.getFlag(ID, 'card');
    if (!card || card.kind !== 'scarRisk' || card.resolved) return;
    const actor = await fromUuid(card.actorUuid);
    if (!actor) return;
    const rolled = Number(rawRoll);
    let resolved = { roll: rolled, scar: false, kind: '', zone: '' };
    if (rolled === 1) {
      const z = await applyScar(actor, card.horrible);
      if (z) resolved = { roll: rolled, scar: true, kind: card.horrible ? t('ScarHorrible') : t('Scar'), zone: z.name };
    } else if (card.fallbackAlways) {
      const z = await applyScar(actor, false);
      if (z) resolved = { roll: rolled, scar: true, kind: t('Scar'), zone: z.name };
    }
    const next = { ...card, resolved };
    await msg.update({ content: renderCardHtml(next), [`flags.${ID}.card`]: next });
  },
  async medicineSuccess({ uuid, effectId, treaterName, dc }) {
    const a = await fromUuid(uuid), e = a?.effects.get(effectId);
    if (!a || !e?.getFlag(ID, 'kind')) return;
    const exp = e.getFlag(ID, 'expiresAt');
    const remDays = e.getFlag(ID, 'remainingDays');
    const isBleeding = !!e.getFlag(ID, 'bleeding');
    const units = calendarUnits();
    if (!isBleeding && Number.isFinite(exp)) {
      const nextExp = exp - units.day;
      const now = game.time?.worldTime ?? 0;
      if (nextExp > now) {
        const fmt = formatRemainingTime(nextExp - now, units);
        const badge = fmt ? `${fmt.value}${t(`UnitShort.${fmt.unit}`)}` : '';
        await e.update({ [`flags.${ID}.expiresAt`]: nextExp, [`flags.${ID}.durationBadge`]: badge });
        await say(`<p>${t('MedReduced', { treater: esc(treaterName), name: esc(a.name), effect: esc(e.name), dc: t('DC'), target: dc, remaining: badge })}</p>`, a);
        return;
      }
    } else if (!isBleeding && Number.isFinite(remDays) && remDays > 1) {
      const next = remDays - 1;
      const badge = `${next}${t('UnitShort.days')}`;
      await e.update({ [`flags.${ID}.remainingDays`]: next, [`flags.${ID}.durationBadge`]: badge });
      await say(`<p>${t('MedReduced', { treater: esc(treaterName), name: esc(a.name), effect: esc(e.name), dc: t('DC'), target: dc, remaining: badge })}</p>`, a);
      return;
    }
    await cureEffect(a, e, { reasonText: t('CuredByMedicine', { name: esc(a.name), effect: esc(e.name), treater: esc(treaterName) }) });
  }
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
  const kind = spellKind(item.identifier) ?? spellKind(item.name) ?? spellKind(item.identifier || item.name, [activity.type]);
  const slotMatch = String(usage?.spell?.slot ?? '').match(/(\d+)$/);
  const slotLevel = slotMatch ? Number(slotMatch[1]) : 0;
  const level = Math.max((Number(item.system?.level) || 0) + (Number(usage?.scaling) || 0), slotLevel);
  const identifier = item.identifier || '';
  const spellName = item.name || '';
  let targets = forced ?? [...game.user.targets].map(tk => tk.actor).filter(Boolean);
  if (!targets.length && activity.actor) targets = [activity.actor];
  for (const actor of targets) {
    const options = rules.woundsEnabled
      ? fx(actor, ['injury', 'limb', 'scar']).filter(e => canCure({ kind, level, identifier, name: spellName }, { ...e.flags[ID], tier: e.getFlag(ID, 'tier') }))
      : [];
    const sanity = kind === 'greater' && rules.sanityEnabled && rules.recovery.greater > 0;
    if (!options.length && !sanity) continue;
    if (rules.autoCureSpell && options.length === 1 && !sanity) {
      const e = options[0], note = hpNote(kind, e.getFlag(ID, 'tier'));
      request('cure', { uuid: actor.uuid, effectId: e.id, spellName, hpNoteKey: note });
      if (note) ui.notifications.info(t(`HpNote.${note}`));
      continue;
    }
    const radios = options.map((e, i) => `<label class="wsm-opt"><input type="radio" name="pick" value="${esc(e.id)}" ${i ? '' : 'checked'}> ${esc(e.name)} <small>(${esc(tierLabel(e.getFlag(ID, 'tier')))})</small></label>`).join('')
      + (sanity ? `<label class="wsm-opt"><input type="radio" name="pick" value="__san" ${options.length ? '' : 'checked'}> ${t('GreaterSanity', { n: rules.recovery.greater })}</label>` : '')
      + `<label class="wsm-opt"><input type="radio" name="pick" value=""> ${t('Nothing')}</label>`;
    const pick = await DialogV2.prompt({
      window: { title: t('SpellCure', { name: actor.name }) },
      content: `<p>${t('SpellCureHint', { spell: esc(spellName), level })}</p>${radios}`,
      ok: { label: t('Apply'), callback: (ev, btn) => new FormData(btn.form).get('pick') },
      rejectClose: false
    });
    if (!pick) continue;
    if (pick === '__san') { request('recover', { uuid: actor.uuid, what: 'greater' }); continue; }
    const e = actor.effects.get(pick), note = hpNote(kind, e?.getFlag(ID, 'tier'));
    request('cure', { uuid: actor.uuid, effectId: pick, spellName, hpNoteKey: note });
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
  const pre = hit?.suggestedType ?? '';
  const type = await DialogV2.prompt({
    window: { title: t('ManualTitle', { name: actor.name }) },
    content: `<p>${t('ManualHint')}</p><select name="type">${DMG.map(d => `<option value="${d}" ${d === pre ? 'selected' : ''}>${esc(game.i18n.localize(CONFIG.DND5E.damageTypes[d]?.label ?? d))}</option>`).join('')}</select>
      <label class="wsm-opt"><input type="checkbox" name="crit" ${hit?.crit ? 'checked' : ''}> ${t('Crit')}</label>`,
    ok: { label: t('Roll'), callback: (ev, btn) => ({ type: btn.form.elements.type.value, crit: btn.form.elements.crit.checked }) },
    rejectClose: false
  });
  if (type) await triggerInjury(actor, { ...type, over: hit?.over ?? 0 });
}

/* ---------- Sanity & Wounds Quick Inspector (on clicking SAN stat) ---------- */
async function openSanityInspector(actor) {
  const rules = getRules();
  const s = getSan(actor), gm = game.user.isGM, owner = actor.isOwner || gm, R = rules.recovery;
  const wounds = fx(actor, ['injury', 'limb', 'scar']);
  const mind = fx(actor, ['trait', 'episode', 'limit']);
  const renderList = (items, title, allowMed = false) => `<div class="wsm-insp-group"><h4>${esc(title)}</h4>${
    items.length
      ? `<ul>${items.map(e => {
          const medDc = allowMed ? (e.getFlag(ID, 'bleeding') ? 15 : extractMedicineDc(e.description)) : null;
          const durBadge = e.getFlag(ID, 'durationBadge');
          const tk = tierKey(e.getFlag(ID, 'tier'));
          const guide = allowMed ? effectCureGuide(e) : '';
          const meta = [tk !== 'none' ? tierLabel(tk) : '', durBadge || ''].filter(Boolean).join(' · ');
          const tip = [stripHtml(e.description), guide ? `${t('Cure')}: ${tierLabel(tk)} — ${guide}` : ''].filter(Boolean).join('\n');
          return `<li data-tooltip="${esc(tip)}"><div class="wsm-insp-item"><div class="wsm-insp-item-top"><span>${esc(e.name)}</span>${meta ? `<small>${esc(meta)}</small>` : ''}</div>${guide ? `<div class="wsm-insp-cure">${esc(guide)}</div>` : ''}</div>${medDc ? `<button type="button" class="wsm-mini-btn" data-wsm-med="${esc(e.id)}" data-tooltip="${esc(t('MedBtn', { dc: t('DC'), target: medDc }))}"><i class="fa-solid fa-stethoscope"></i></button>` : ''}${gm ? `<button type="button" class="wsm-mini-btn" data-wsm-cure="${esc(e.id)}" data-tooltip="${esc(t('Treat'))}"><i class="fa-solid fa-kit-medical"></i></button>` : ''}</li>`;
        }).join('')}</ul>`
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
    ${rules.woundsEnabled ? renderList(wounds, t('Injuries'), true) : ''}
    ${rules.sanityEnabled ? renderList(mind, t('Mind'), false) : ''}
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
      root.querySelectorAll('[data-wsm-med]').forEach(b => b.addEventListener('click', async e => {
        e.preventDefault();
        const eff = actor.effects.get(b.dataset.wsmMed);
        if (eff && await treatWithMedicine(actor, eff)) dialog.close();
      }));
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

function buildTidyQuadroneSanCard(actor, s, editable) {
  const gm = game.user.isGM;
  const open = ev => { ev.preventDefault(); ev.stopPropagation(); openSanityInspector(actor); };
  const lvl = t(`Level.${levelKey(s.value)}`);
  const scoreInner = editable && gm
    ? dom('input', {
        type: 'text', inputmode: 'numeric', class: 'wsm-tidy-input', value: String(s.value),
        on: {
          click: ev => ev.stopPropagation(),
          change: ev => {
            ev.stopPropagation();
            const n = Number(ev.currentTarget.value);
            if (Number.isFinite(n)) changeSanity(actor, n - getSan(actor).value, { reason: t('Manual') });
          }
        }
      })
    : dom('span', { class: 'font-title-small color-text-default wsm-san-score', text: `/${s.max}` });

  return dom('div', {
    class: 'ability flexcol wsm-tidy-san',
    dataset: { ability: 'san', wsmSan: '1', wsmTone: sanTone(s.value, s.max), tooltip: buildSanityTooltip(actor, s) }
  },
    dom('div', { class: 'ability-label-container' },
      dom('button', { type: 'button', class: 'button-borderless ability-roll-button wsm-tidy-btn', on: { click: open } },
        dom('span', { class: 'ability-abbr color-text-gold', text: t('SanAbbr') }),
        dom('span', { class: 'value bonus font-data-xlarge color-text-default wsm-san-val', text: String(s.value) })
      )
    ),
    dom('div', { class: 'ability-score-container', on: { click: open } },
      dom('label', { dataset: { tidySheetPart: 'ability-score' } }, scoreInner)
    ),
    dom('div', { class: 'ability-save-container', on: { click: open } },
      dom('span', { class: 'font-label-medium color-text-lightest wsm-tidy-lvl', text: lvl })
    )
  );
}

function buildTidyClassicSanCard(actor, s, editable) {
  const gm = game.user.isGM;
  const open = ev => { ev.preventDefault(); ev.stopPropagation(); openSanityInspector(actor); };
  const lvl = t(`Level.${levelKey(s.value)}`);
  const abbr = t('SanAbbr').toLowerCase();
  const scoreInner = editable && gm
    ? dom('input', {
        type: 'text', inputmode: 'numeric', class: 'wsm-classic-input', value: String(s.value),
        on: {
          click: ev => ev.stopPropagation(),
          change: ev => {
            ev.stopPropagation();
            const n = Number(ev.currentTarget.value);
            if (Number.isFinite(n)) changeSanity(actor, n - getSan(actor).value, { reason: t('Manual') });
          }
        }
      })
    : dom('span', { class: 'wsm-san-val', text: String(s.value) });

  return dom('div', {
    class: 'ability-score-container wsm-classic-san',
    dataset: { ability: 'san', wsmSan: '1', wsmTone: sanTone(s.value, s.max), tooltip: buildSanityTooltip(actor, s) }
  },
    dom('h4', { class: 'block-title rollable wsm-classic-title', role: 'button', tabindex: '0', text: abbr, on: { click: open } }),
    dom('div', { class: 'block-score wsm-classic-score', on: { click: open } }, scoreInner),
    dom('div', { class: 'ability-modifiers wsm-classic-pill', on: { click: open } },
      dom('span', { class: 'wsm-classic-max', text: `/${s.max}` })
    ),
    dom('span', { class: 'wsm-classic-state', text: lvl })
  );
}

function injectSanityStat(root, actor, editable) {
  const s = getSan(actor);
  root.querySelectorAll('.wsm-san-tile').forEach(n => n.remove());

  // 1. Tidy5e Classic (.ability-score-container inside header stats row, next to CHA & INI)
  const classicScores = [...root.querySelectorAll('.ability-score-container:not([data-wsm-san="1"])')];
  const isClassic = classicScores.length > 0 && !root.querySelector('.abilities-container-inner');
  if (isClassic) {
    root.querySelectorAll('[data-wsm-san="1"]').forEach(n => n.remove());
    const nativeSan = classicScores.find(el =>
      el.dataset.ability === 'san'
      || el.closest('[data-ability="san"]')
      || /^(san|cor|sanity|cordura)$/i.test(el.querySelector('h4, .ability-name, button, a')?.textContent?.trim() ?? '')
    );
    const card = buildTidyClassicSanCard(actor, s, editable);
    if (nativeSan) {
      nativeSan.classList.add('wsm-hidden-native-san');
      nativeSan.after(card);
    } else {
      const lastWrapper = classicScores.at(-1).parentElement;
      const slot = dom('div', { class: 'wsm-classic-slot', dataset: { wsmSan: '1' } }, card);
      if (lastWrapper && lastWrapper.children.length === 1) {
        const sep = dom('div', { class: 'vertical-line-separator', dataset: { wsmSan: '1' } });
        lastWrapper.after(sep, slot);
      } else {
        classicScores.at(-1).after(card);
      }
    }
    return true;
  }

  // 2. Tidy5e Quadrone (.abilities-container-inner)
  const tidyInner = root.querySelector('.abilities-container-inner');
  if (tidyInner) {
    tidyInner.querySelector('[data-wsm-san="1"]')?.remove();
    const nativeTidySan = tidyInner.querySelector('[data-ability="san"]');
    const card = buildTidyQuadroneSanCard(actor, s, editable);
    if (nativeTidySan) {
      nativeTidySan.classList.add('wsm-hidden-native-san');
      nativeTidySan.after(card);
    } else {
      tidyInner.append(card);
    }
    return true;
  }

  // 3. Official dnd5e Character Sheet (section.ability-scores)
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

  // 4. Other sheets with native [data-ability="san"]
  const anySan = root.querySelector('.abilities-container [data-ability="san"], .abilities [data-ability="san"], .ability-score[data-ability="san"]');
  if (anySan) {
    populateSanBadge(anySan, actor, s, editable);
    return true;
  }

  // 5. Fallback compact stat tile ONLY inside an abilities container (never bottom of window)
  const abHost = ['.abilities-container', '.ability-scores', '.abilities'].map(q => root.querySelector(q)).find(Boolean);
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
    const durBadge = e.getFlag(ID, 'durationBadge');
    const guide = cls === 'wsm-pill-wound' ? effectCureGuide(e) : '';
    const meta = [tk !== 'none' ? tierLabel(tk) : '', durBadge || ''].filter(Boolean).join(' · ');
    const tip = [stripHtml(e.description), guide ? `${t('Cure')}: ${tierLabel(tk)} — ${guide}` : ''].filter(Boolean).join('\n');
    return dom('li', { class: `wsm-pill ${cls}`, dataset: { tooltip: tip } },
      dom('i', { class: iconCls }),
      dom('span', { class: 'wsm-pill-name', text: e.name }),
      meta ? dom('small', { class: 'wsm-pill-tier', text: meta }) : null,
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
  const host = side ?? ['.tidy-tab.attributes', '[data-tab-contents-for="attributes"]', '.abilities-container-inner', '.sheet-body', '.window-content'].map(q => root.querySelector(q)).find(Boolean);
  if (!host) return;
  if (host.classList.contains('abilities-container-inner')) host.after(strip);
  else if (side) host.append(strip);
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

const WsmConfigApp = createConfigAppClass({
  ID, TABLE_KEYS, t, getRules, getLang, getTable, createDefaultTables, exportTablesBundle, importTablesBundle
});

/* ---------- hooks ---------- */
Hooks.once('init', () => {
  Handlebars.registerHelper('wsmT', key => t(String(key ?? '')));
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
    applyInjury, triggerInjury, postWoundCard, sanityEvent, changeSanity, recover,
    cureEffect, eventDialog, manualInjuryDialog, openSanityInspector, postActionCard,
    createDefaultTables, exportTablesBundle, importTablesBundle,
    drawResult, getSan, getRules, getLang, spellCure: onSpell,
    openConfig: () => new WsmConfigApp().render(true)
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

  // Auto-enable dnd5e native Sanity Ability Score & sync existing PCs to 0–100
  if (isMainGM() && getRules().sanityEnabled && game.settings.settings.has('dnd5e.sanityScore')) {
    if (!game.settings.get('dnd5e', 'sanityScore')) {
      await game.settings.set('dnd5e', 'sanityScore', true);
      const reload = await DialogV2.confirm({
        window: { title: t('SanScoreEnabledTitle'), icon: 'fa-solid fa-brain' },
        content: `<p>${esc(t('SanScoreEnabledBody'))}</p>`,
        rejectClose: false
      });
      if (reload) foundry.utils.debouncedReload();
    } else if (CONFIG.DND5E?.abilities?.san) {
      for (const a of game.actors.filter(x => x.type === 'character')) {
        const s = getSan(a);
        const ab = a.system?.abilities?.san;
        if (ab && (ab.value !== s.value || ab.max !== s.max)) {
          await a.update({ 'system.abilities.san.value': s.value, 'system.abilities.san.max': s.max });
        }
      }
    }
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
  const card = message.getFlag(ID, 'card');
  if (!card) return;
  const gm = game.user.isGM;
  html.querySelectorAll('.wsm-chat-gm').forEach(b => { if (!gm) b.remove(); });
  if (!gm && !card.actorUuid && game.user.character && (card.claimed ?? []).some(c => c.uuid === game.user.character.uuid)) {
    html.querySelector('[data-wsm-card-action="claim"]')?.setAttribute('disabled', '');
  }
  html.querySelectorAll('[data-wsm-card-action]').forEach(btn => {
    btn.addEventListener('click', async ev => {
      ev.preventDefault();
      if (btn.disabled) return;
      btn.disabled = true;
      try { await handleCardClick(message, btn.dataset.wsmCardAction); }
      finally { if (btn.isConnected) btn.disabled = false; }
    });
  });
});

// Recent damage context trackers (supports chat trays, context menu, fast-rolls, token bar, and manual edits)
const RECENT_MS = 5 * 60_000;
const lastCalcByActor = new Map();
let lastChatDamage = null;

function collectRollDamageEntries(roll, entries) {
  if (!roll) return;
  const rt = String(roll.options?.type ?? '').trim().toLowerCase();
  if (DMG.includes(rt)) entries.push({ type: rt, value: roll.total ?? 1 });
  if (Array.isArray(roll.options?.types)) {
    for (const ty of roll.options.types) {
      const k = String(ty ?? '').trim().toLowerCase();
      if (DMG.includes(k)) entries.push({ type: k, value: roll.total ?? 1 });
    }
  }
  for (const term of (roll.terms ?? [])) {
    const fl = String(term?.options?.flavor ?? '').trim().toLowerCase();
    if (DMG.includes(fl)) entries.push({ type: fl, value: term.total ?? 1 });
    if (Array.isArray(term?.rolls)) for (const sub of term.rolls) collectRollDamageEntries(sub, entries);
    if (term?.roll) collectRollDamageEntries(term.roll, entries);
  }
}

function extractDamageFromMessage(msg) {
  if (!msg) return null;
  const rolls = msg.rolls ?? [];
  const entries = [];
  for (const r of rolls) collectRollDamageEntries(r, entries);
  const type = pickDamageType(entries, DMG);
  if (!type) return null;
  const crit = rolls.some(r => r?.isCritical);
  return { type, crit, t: Number(msg.timestamp) || Date.now() };
}

function findLatestChatDamage(maxAgeMs = Infinity) {
  const now = Date.now();
  const msgs = game.messages?.contents ?? [];
  for (let i = msgs.length - 1; i >= Math.max(0, msgs.length - 15); i--) {
    const info = extractDamageFromMessage(msgs[i]);
    if (!info) continue;
    if (now - info.t <= maxAgeMs) return info;
    break;
  }
  return null;
}

Hooks.on('createChatMessage', msg => {
  const info = extractDamageFromMessage(msg);
  if (info) lastChatDamage = info;
});

// Track last positive damage type from dnd5e damage calculation (pre + post)
for (const hookName of ['dnd5e.preCalculateDamage', 'dnd5e.calculateDamage']) {
  Hooks.on(hookName, (actor, damages, options) => {
    const type = pickDamageType(damages, DMG);
    if (type) {
      options[ID] = { type };
      lastCalcByActor.set(actor.id, { type, t: Date.now() });
    }
  });
}

function resolveRecentDamage(actor, options = {}) {
  const now = Date.now();
  const rawMsg = options.origin ?? options.originatingMessage;
  const msg = typeof rawMsg === 'string' ? (game.messages.get(rawMsg) ?? fromUuidSync(rawMsg)) : rawMsg;
  const fromMsg = extractDamageFromMessage(msg);
  const fromCalc = lastCalcByActor.get(actor.id);
  const calcType = options[ID]?.type ?? (fromCalc && now - fromCalc.t < 5000 ? fromCalc.type : null);
  const fromChat = (lastChatDamage && now - lastChatDamage.t < RECENT_MS ? lastChatDamage : null)
    ?? findLatestChatDamage(RECENT_MS);
  const type = calcType ?? fromMsg?.type ?? fromChat?.type ?? null;
  const suggestedType = type ?? findLatestChatDamage(Infinity)?.type ?? null;
  const crit = !!(msg?.rolls?.some(r => r.isCritical) || fromMsg?.crit || (!calcType && !fromMsg && fromChat?.crit));
  return { type, suggestedType, crit };
}

// Record damage context on drop to 0 HP
Hooks.on('dnd5e.preApplyDamage', (actor, amount, updates, options) => {
  const hp = actor.system.attributes.hp, next = updates['system.attributes.hp.value'];
  if (amount <= 0 || !eligible(actor) || !(hp.value > 0 && next <= 0)) return;
  const { type, suggestedType, crit } = resolveRecentDamage(actor, options);
  updates[`flags.${ID}.hit`] = {
    type,
    suggestedType,
    crit,
    over: Math.max(0, amount - hp.value - (hp.temp ?? 0)),
    t: Date.now()
  };
});

// Catch manual HP edits dropping from >0 to <=0 too (reuses recent chat damage roll if within 5 min)
Hooks.on('preUpdateActor', (actor, changed) => {
  if (!eligible(actor) || !foundry.utils.hasProperty(changed, 'system.attributes.hp.value')) return;
  const prev = actor.system.attributes.hp.value;
  const next = foundry.utils.getProperty(changed, 'system.attributes.hp.value');
  if (prev > 0 && next <= 0 && !foundry.utils.hasProperty(changed, `flags.${ID}.hit`)) {
    const { type, suggestedType, crit } = resolveRecentDamage(actor);
    foundry.utils.setProperty(changed, `flags.${ID}.hit`, { type, suggestedType, crit, over: 0, t: Date.now() });
  }
});

// Resolve injury on activeGM regardless of which client applied damage or edited HP
Hooks.on('updateActor', (actor, changed) => {
  if (!isMainGM() || !eligible(actor)) return;
  const hit = foundry.utils.getProperty(changed, `flags.${ID}.hit`);
  if (!hit) return;
  if (hit.type) return triggerInjury(actor, hit);
  if (getRules().manualPrompt) return manualInjuryDialog(actor, hit);
});

Hooks.on('dnd5e.postUseActivity', (activity, usage) => { onSpell(activity, usage); });

// Simple Calendar Reborn / Foundry world clock integration: advance & auto-expire timed wounds/episodes
Hooks.on('updateWorldTime', async worldTime => {
  if (!isMainGM()) return;
  const units = calendarUnits();
  for (const actor of game.actors) {
    for (const e of fx(actor, ['injury', 'limb', 'episode'])) {
      const exp = e.getFlag(ID, 'expiresAt');
      if (!Number.isFinite(exp)) continue;
      const rem = exp - worldTime;
      if (rem <= 0) {
        await cureEffect(actor, e, { reasonText: t('CuredByTime', { name: esc(actor.name), effect: esc(e.name) }) });
      } else {
        const fmt = formatRemainingTime(rem, units);
        const badge = fmt ? `${fmt.value}${t(`UnitShort.${fmt.unit}`)}` : '';
        if (badge && badge !== e.getFlag(ID, 'durationBadge')) {
          await e.update({ [`flags.${ID}.durationBadge`]: badge });
        }
      }
    }
  }
});

// Combat round tracking for round-based wounds/episodes (e.g. 2d6 rounds)
Hooks.on('updateCombat', async (combat, changed) => {
  if (!isMainGM() || !('round' in changed)) return;
  for (const c of combat.combatants) {
    const actor = c.actor;
    if (!actor) continue;
    for (const e of fx(actor, ['injury', 'limb', 'episode'])) {
      const rem = e.getFlag(ID, 'remainingRounds');
      if (!Number.isFinite(rem) || rem <= 0) continue;
      const next = rem - 1;
      if (next <= 0) {
        await cureEffect(actor, e, { reasonText: t('CuredByTime', { name: esc(actor.name), effect: esc(e.name) }) });
      } else {
        await e.update({
          [`flags.${ID}.remainingRounds`]: next,
          [`flags.${ID}.durationBadge`]: `${next}${t('UnitShort.rounds')}`
        });
      }
    }
  }
});

Hooks.on('dnd5e.restCompleted', async (actor, result) => {
  const isLong = result?.longRest || result?.type === 'long';
  if (!isLong || !actor.isOwner) return;
  const rules = getRules();
  if (rules.woundsEnabled) request('tickRest', { uuid: actor.uuid });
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
Hooks.on('renderActorSheet', (app, html) => inject(app, html));
Hooks.on('tidy5e-sheet.renderActorSheet', (app, el) => inject(app, el));
Hooks.on('tidy5e-sheet.selectTab', app => { if (app?.element) queueMicrotask(() => inject(app, app.element)); });

const refreshSheet = doc => {
  const a = doc?.parent?.documentName === 'Actor' ? doc.parent : doc;
  const sheet = a?.sheet;
  if (!sheet?.rendered) return;
  if (sheet.element) inject(sheet, sheet.element);
};
for (const h of ['createActiveEffect', 'updateActiveEffect', 'deleteActiveEffect']) {
  Hooks.on(h, e => e.getFlag(ID, 'kind') && refreshSheet(e));
}
Hooks.on('createActor', async actor => {
  if (!isMainGM() || actor.type !== 'character' || !getRules().sanityEnabled) return;
  if (actor.system?.abilities?.san) {
    const s = getSan(actor);
    await saveSan(actor, s);
  }
});

Hooks.on('updateActor', (actor, changed) => {
  if (foundry.utils.hasProperty(changed, `flags.${ID}.san`)) {
    refreshSheet(actor);
    return;
  }
  const abVal = foundry.utils.getProperty(changed, 'system.abilities.san.value');
  if (isMainGM() && abVal !== undefined && getRules().sanityEnabled) {
    const cur = getSan(actor);
    const n = Math.clamp(Number(abVal) || 0, 0, cur.max);
    if (n !== cur.value) changeSanity(actor, n - cur.value, { reason: t('Manual') });
  }
});
