# Wounds & Sanity MGK (D&D 5e, Foundry VTT v14)

Lingering injuries by damage type when dropping to 0 HP and a Call of Cthulhu–style sanity system (0–100) for `dnd5e` 5.x on Foundry VTT v14. Fully bilingual (**English** primary and **Español**) with its own independent language switcher, interactive player rolls (Dice So Nice compatible), Simple Calendar Reborn integration, and a Web Table Studio.

## Features

### Lingering Wounds
- **Player-driven interactive rolls**: when dropping to 0 HP (chat damage, player-applied damage, manual HP edits, or `/wound`), posts an interactive **Roll Injury** chat card so the player rolls their own die (configurable to auto-roll).
- **Interactive Duration, Limb Risk & Scar checks**: timed wounds (`1d6 days`, `4d12 hours`, `2d6 rounds`), `[Limb: 1dN]` risks, and `[Scar: 1dN]` / `[Horrible scar: 1dN]` checks use visible player rolls with 3D dice support.
- **Calendar & Combat expiration**: integrates with **Simple Calendar Reborn** (`updateWorldTime` + custom calendar day/hour/minute lengths) and `updateCombat` (rounds) to count down duration badges live and automatically heal expired wounds.
- **Medicine / First Aid checks**: treat bleeding or timed wounds directly from the Inspector with a `dnd5e` Medicine skill roll (DC auto-detected from description, e.g. DC 15) to stop bleeding or reduce recovery time.
- **Native `dnd5e` effects & automatic spell curing**: applies native conditions, exhaustion, mechanical movement speed modifiers (`ActiveEffect.changes` for injured/lost legs), and automatically removes a single matching wound when casting *Cure Wounds*, *Lesser/Greater Restoration*, *Heal*, *Regenerate*, or custom `[Spell: id]` spells (prompts only when choosing between multiple wounds).

### Sanity (0–100)
- **Native D&D 5e `SAN` Ability Stat**: automatically enables `dnd5e`'s native Sanity Ability Score (`Variant Rules`), syncs `0–100` to `system.abilities.san.value`/`max`, and displays cleanly in Tidy5e Classic, Tidy5e Quadrone, and the official `dnd5e` sheet alongside STR–CHA. Click `SAN` to open the quick Sanity & Wounds Inspector.
- **Zero-clutter sheet chips**: active wounds and mind traits appear as compact pills only when present, with live remaining duration badges (`4d`, `6h`, `3r`).
- **Interactive Slash Chat Commands** (EN & ES):
  - `/therapy [n]` (`/terapia [n]`): posts an interactive Therapy card (**Claim Therapy (+n)** + **Apply to Selected**).
  - `/milestone [n]` (`/hito [n]`): posts an interactive Milestone card (+ resets Long Rest recovery).
  - `/relief [n]` (`/alivio [n]`): posts a Relief card (GM) or claims directly (player, once per long rest).
  - `/sanity [minor|moderate|strong|severe|extreme] [horror]` (`/cordura ...`): posts an interactive **Roll Sanity Save** chat card with automatic Known Horror advantage (no args opens the event dialog).
  - `/wound [damageType]` (`/herida [tipo]`): triggers a wound roll on selected tokens.
  - `/wsmhelp`: whispers the command list.

### Customization & Web Table Studio
Open **Configure Settings → Wounds & Sanity MGK → Configure Wounds, Sanity & Tables** (or the sliders icon in Token Controls):
- **Independent Module Language**: switch between **English**, **Español**, or **Auto** right in the top bar without changing Foundry's system language.
- **Wounds & Sanity tabs**: customize all rules, damage roll modifiers, loss tables, recovery values, and thresholds.
- **Tables & Table Editor tabs**: map RollTables, generate/reset default tables in English or Español, edit rows visually, or click **Open Web Editor** to open the per-world Web Table Studio (`https://codex.mgkysm.dpdns.org/wounds-sanity?world=...`).
- **1-Click Sync**: **Copy JSON** / **Paste JSON** and **Export** / **Import** full `wounds-sanity-mgk-bundle.json` (rules + all 18 tables).

### Tag Markers (EN & ES)
`[Cure: Minor|Moderate|Serious|Critical|Permanent]`, `[Statuses: blinded, poisoned]`, `[Limb: 1d8]`, `[Scar: 1d10]`, `[Horrible scar: 1d4|always]`, `[Table: injury.fire 2d6]`, `[Spell: calm-emotions]`, `[Exhaustion: 1]`, `[Disease]`, `[Duration: 1d4 hours]`.

---

## Español (Resumen)

Módulo bilingüe (inglés principal y español con selector propio) para D&D 5e en Foundry VTT v14 con heridas duraderas (tiradas interactivas del jugador para lesión, duración, riesgo de miembro y cicatriz, integración con Simple Calendar Reborn, primeros auxilios con Medicina y curación automática por hechizos), sistema de cordura 0–100 integrado en el stat nativo `SAN` con comandos `/terapia`, `/hito`, `/alivio`, `/cordura` y `/herida`, y sincronización por JSON/portapapeles con el Estudio Web de Tablas.

Inspired by tabulanil's sanity for 5e (MIT) and Call of Cthulhu 7e. MIT License.
