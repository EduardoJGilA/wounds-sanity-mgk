# Wounds & Sanity MGK (D&D 5e, Foundry v14)

Lingering injuries and a CoC-style sanity score for dnd5e 5.x.

## Heridas / Wounds
- Al caer a 0 PG se tira en la tabla del tipo de daño principal (crítico = 2d20 bajo; daño sobrante ≥ mitad de PG máx. = −2).
- La lesión se crea como efecto en la hoja (con sus estados de dnd5e). Riesgo de miembro, cicatrices, sangrado y agotamiento se resuelven solos.
- Al lanzar un hechizo de curación sobre un objetivo, el lanzador elige qué lesión quitar según el nivel del espacio (*Curar heridas*, *Restauración menor/mayor*, *Sanar*, *Regenerar*).
- Si los PG bajan a 0 sin tipo de daño (edición manual), el DM elige la tabla.

## Cordura / Sanity
- Panel en la hoja: cordura 0-100 (máx. editable), heridas, mente (fobias, manías, episodios) y horrores conocidos.
- Botón del cerebro (controles de token o en la hoja): evento Leve…Extremo, salvación de SAB, pérdida fija, ventaja por horror conocido.
- Cruzar 80/60/40/20 da fobia o manía (leve/fuerte/grande); perder 10+ de golpe = episodio temporal; cruzar 20 = episodio indefinido y máx. −5.
- Recuperación: alivio (1 por descanso largo), descanso largo (1 entre hitos), hito, terapia, *restauración mayor*.

## Personalizar
- Las tablas son RollTables normales (carpeta «Heridas y Cordura»). Duplica, edita o crea las tuyas y elígelas en Configuración → Wounds & Sanity MGK → Elegir tablas.
- Marcadores en el texto de cada resultado: `[Cura: Leve|Media|Grave|Crítica|Permanente]`, `[Estados: cegado, envenenado]`, `[Miembro: 1d8]`, `[Cicatriz: 1d10]`, `[Cicatriz horrible: 1d4|segura]`, `[Tabla: injury.fire 2d6]`, `[Hechizo: calm-emotions]`, `[Agotamiento: 1]`, `[Enfermedad]`, `[Duración: 1d4 horas]`.
- Pérdida y recuperación de cordura se cambian en la configuración del módulo.

API: `game.modules.get('wounds-sanity-mgk').api` (`applyInjury`, `sanityEvent`, `changeSanity`, `recover`, `eventDialog`, `createDefaultTables`).

Inspired by tabulanil' sanity for 5e (MIT) and Call of Cthulhu 7e. MIT License.
