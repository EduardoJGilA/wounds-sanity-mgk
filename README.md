# Wounds & Sanity MGK (D&D 5e, Foundry VTT v14)

Lingering injuries by damage type when dropping to 0 HP and a Call of Cthulhu–style sanity system (0–100) for `dnd5e` 5.x on Foundry VTT v14. Fully bilingual (**English** primary and **Español**), with an interactive Configuration & Table Editor UI.

## Features

### Lingering Wounds
- Automatically rolls on the dominant damage type's RollTable when an eligible actor drops to 0 HP (works for chat-applied damage, player-applied damage, and manual HP edits).
- Configurable critical-hit disadvantage (`2d20kl`), brutal-hit overflow threshold & modifier, and automatic sanity triggers for lost limbs or critical wounds.
- Creates Active Effects with native `dnd5e` conditions, durations, exhaustion, body-zone limb damage/loss, bleeding, and scars on healing.
- Spell-aware healing prompt (*Cure Wounds*, *Lesser/Greater Restoration*, *Heal*, *Regenerate*, plus custom `[Spell: id]` overrides).

### Sanity
- **Native D&D 5e Ability Stat (`SAN`)**: integrates directly into the `.ability-scores` header block alongside STR–CHA (enhances `dnd5e`'s optional Sanity Score if enabled, or injects a matching native ability badge if disabled). Click `SAN` to inspect Sanity, Known Horrors, Relief, and active Wounds/Mind effects.
- **Zero-clutter Wounds & Mind Pills**: active injuries, phobias, manias, and episodes appear as compact pills on the sheet only when present.
- **Interactive Slash Chat Commands** (English & Spanish):
  - `/therapy [n]` (`/terapia [n]`): posts an interactive Therapy card with a **Claim Therapy (+n)** button.
  - `/milestone [n]` (`/hito [n]`): posts an interactive Milestone card (**Claim Milestone (+n)** + resets Long Rest cooldown).
  - `/relief [n]` (`/alivio [n]`): posts a Relief card (GM) or claims Relief directly (Player).
  - `/sanity [minor|moderate|strong|severe|extreme] [horror]` (`/cordura ...`): posts an interactive **Roll Sanity Save** chat card (or opens the Sanity Event dialog with no args).
  - `/wound [damageType]` (`/herida [tipo]`): rolls an injury on selected token(s) or opens the picker.
  - `/wsmhelp`: whispers the command summary.
- Crossing configurable thresholds (default `80/60/40/20`) grants phobias/manias; single-hit loss ≥ threshold triggers temporary madness; lowest threshold triggers indefinite madness and lowers max sanity.

### Full Customization UI
Open **Configure Settings → Wounds & Sanity MGK → Configure Wounds, Sanity & Tables** (or the sliders button in Token Controls):
- **Wounds tab**: enable/disable, target scope, manual prompt, crit disadvantage, brutal overflow % & modifier, injury-to-sanity triggers.
- **Sanity tab**: enable/disable, save ability, editable Loss table, Recovery amounts, thresholds, episode/indefinite/known-horror rules.
- **Tables tab**: map any RollTable per slot, open Foundry's native RollTable sheet, or generate/reset default tables in **English** or **Español**.
- **Table Editor tab**: visually edit table formulas and every row's range, title, description, cure tier, conditions, limb/scar risks, exhaustion, disease, duration, sub-table redirects, and extra cure spells without memorizing tag syntax.
- **Export / Import JSON** and **Reset Defaults** for rules.

### Tag Markers (EN & ES supported)
`[Cure: Minor|Moderate|Serious|Critical|Permanent]`, `[Statuses: blinded, poisoned]`, `[Limb: 1d8]`, `[Scar: 1d10]`, `[Horrible scar: 1d4|always]`, `[Table: injury.fire 2d6]`, `[Spell: calm-emotions]`, `[Exhaustion: 1]`, `[Disease]`, `[Duration: 1d4 hours]` (Spanish equivalents such as `[Cura: Grave]`, `[Estados: ...]`, `[Miembro: 1d8]` also work).

### Module API
`game.modules.get('wounds-sanity-mgk').api`: `applyInjury`, `sanityEvent`, `changeSanity`, `recover`, `cureEffect`, `eventDialog`, `manualInjuryDialog`, `createDefaultTables`, `drawResult`, `getSan`, `getRules`, `spellCure`, `openConfig`.

---

## Español (Resumen)

Módulo bilingüe (inglés principal y español) para D&D 5e en Foundry VTT v14 con heridas duraderas al caer a 0 PG, sistema de cordura (0–100) con fobias, manías y episodios de locura, y una interfaz completa de configuración (**Heridas**, **Cordura**, **Tablas** y **Editor de Tablas**) para ajustar reglas, regenerar tablas por defecto en inglés o español y editar cada fila visualmente.

Inspired by tabulanil's sanity for 5e (MIT) and Call of Cthulhu 7e. MIT License.
