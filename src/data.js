// Default RollTables in English (primary) and Spanish.
// Users can edit the generated RollTables directly in Foundry or via the module's Table Editor.

export const DATA_EN = {
  injury: {
    thunder: {
      name: 'Thunder',
      notes: [],
      rows: [
        { range: [20, 20], name: 'I Have Had Worse Migraines', text: 'Ringing in your head. Painful, but not limiting. Advantage on death saving throws; on a success, you stabilize at 1 HP.', tags: null },
        { range: [17, 19], name: 'Minor Ringing', text: 'Constant ringing in your ears: disadvantage on WIS checks that rely on hearing.', tags: '[Cure: Minor]' },
        { range: [14, 16], name: 'Major Ringing', text: 'The ringing disorients you: disadvantage on WIS checks and saves that rely on hearing; if you fail a WIS save, dizziness knocks you prone.', tags: '[Cure: Moderate]' },
        { range: [11, 13], name: 'Pounding Headache', text: 'The shockwave leaves your skull throbbing: disadvantage on WIS checks and saves. Whenever you take bludgeoning, force, or psychic damage, you are stunned until the end of your next turn.', tags: '[Cure: Moderate]' },
        { range: [8, 10], name: 'Double Vision', text: 'Your inner ear is damaged and you lose balance: disadvantage on DEX saves. When you Dash or move more than 25 ft., make a DC 10 DEX save or fall prone.', tags: '[Cure: Moderate]' },
        { range: [5, 7], name: 'Partial Deafness', text: 'Damaged eardrums: disadvantage on checks relying on hearing (passive Perception reduced at GM discretion). Advantage against spells and charms that require hearing. Exception: can only be cured magically.', tags: '[Cure: Serious]' },
        { range: [2, 4], name: 'Deafness', text: 'Ruptured eardrums: you are deafened and automatically fail checks relying on hearing. Spells and charms requiring hearing cannot affect you. Exception: can only be cured magically.', tags: '[Cure: Serious] [Statuses: deafened]' },
        { range: [1, 1], name: 'Severe Concussion', text: 'The blast rattled your brain. Disadvantage on death saves. Once stable: disadvantage on INT, WIS, and CHA checks, automatic failure on INT and WIS saves, and taking bludgeoning, force, or psychic damage stuns you until the end of your next turn.', tags: '[Cure: Critical]' }
      ]
    },
    radiant: {
      name: 'Radiant',
      notes: ['Permanent blindness: Permanent cure (regenerative magic or magical prosthesis).'],
      rows: [
        { range: [20, 20], name: 'Sunburned Skin', text: 'The light scorched your skin. Painful, but not limiting. Advantage on death saves; on a success, you stabilize at 1 HP.', tags: null },
        { range: [17, 19], name: 'Nausea', text: 'The radiance churned your insides: whenever you eat or travel in a vehicle, make a DC 15 CON save. Lasts 1d6 days. You also have disadvantage on CON saves.', tags: '[Cure: Moderate]' },
        { range: [14, 16], name: 'Minor Neuralgia', text: 'The radiant burn reached your nerves: whenever you take an action, move, or cast a spell, make a DC 10 CON save; on a failure, you lose your action and cannot take reactions.', tags: '[Cure: Moderate]' },
        { range: [11, 13], name: 'Double or Blurred Vision', text: 'The flash seared your eyesight: disadvantage on checks and actions relying on sight, and attack rolls against you have advantage.', tags: '[Cure: Moderate]' },
        { range: [8, 10], name: 'Major Neuralgia', text: 'The radiant burn reached your nerves: whenever you take an action, move, or cast a spell, make a DC 15 CON save; on a failure, you lose your action and cannot take reactions.', tags: '[Cure: Moderate]' },
        { range: [5, 7], name: 'Headache and Confusion', text: 'Major Neuralgia, you are confused, and you have disadvantage on INT saves.', tags: '[Cure: Serious]' },
        { range: [2, 4], name: 'Partial Blindness', text: 'Scorched retinas: you gain Sunlight Sensitivity (disadvantage on attacks and sight-based Perception in sunlight). 1 in 1d10: permanent; otherwise lasts 4d12 hours. If you already had partial blindness or racial sunlight sensitivity, this becomes Total Blindness.', tags: '[Cure: Serious] [Duration: 4d12 hours]' },
        { range: [1, 1], name: 'Total Blindness', text: 'You are blinded. 1 in 1d20: permanent; otherwise lasts 1d12 hours, then becomes Partial Blindness for 1d4 days (when it ends, another 1 in 1d20 makes it permanent).', tags: '[Cure: Critical] [Statuses: blinded] [Duration: 1d12 hours]' }
      ]
    },
    psychic: {
      name: 'Psychic',
      notes: [],
      rows: [
        { range: [20, 20], name: 'I Have Had Worse Migraines', text: 'Your skull burns. Painful, but not limiting. Advantage on death saves; on a success, you stabilize at 1 HP.', tags: null },
        { range: [17, 19], name: 'Stunning Pain', text: 'You are stunned for 2d6 rounds, even if healed. If someone tries to snap you out of it, make a DC 15 CON save to end it early.', tags: '[Cure: —] [Statuses: stunned] [Duration: 2d6 rounds]' },
        { range: [14, 16], name: 'Feeble Mind', text: 'You struggle to think and socialize: disadvantage on INT and CHA checks. Without magic: 1d6 days of rest.', tags: '[Cure: Moderate]' },
        { range: [11, 13], name: 'Minor Headaches', text: 'A constant dull ache: disadvantage on WIS and INT checks.', tags: '[Cure: Moderate]' },
        { range: [8, 10], name: 'Stammering', text: 'Speech fails you: whenever you try to speak or cast a spell with a verbal component, make a DC 15 WIS save.', tags: '[Cure: Moderate]' },
        { range: [5, 7], name: 'Partial Amnesia', text: 'You know who you are and act on instinct, but remember nobody and nothing from the last 1d6 years. Every 1d4 hours, make a DC 15 INT save to recall.', tags: '[Cure: Moderate]' },
        { range: [2, 4], name: 'Total Amnesia', text: 'You forget everything about yourself (including your abilities) and everyone you knew before dropping. Every hour, make a DC 15 INT save with disadvantage to recall.', tags: '[Cure: Moderate]' },
        { range: [1, 1], name: 'Severe Concussion', text: 'The psychic blow rattled your mind. Disadvantage on death saves. Once stable: disadvantage on INT, WIS, and CHA checks, automatic failure on INT and WIS saves, and taking bludgeoning, force, or psychic damage stuns you until the end of your next turn.', tags: '[Cure: Critical]' }
      ]
    },
    poison: {
      name: 'Poison',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Symptomatic', text: 'Cold sweat and dizziness. Painful, but not limiting. Advantage on death saves; on a success, you stabilize at 1 HP.', tags: null },
        { range: [17, 19], name: 'Minor Nausea', text: 'Your stomach rebels: whenever you eat or travel in a vehicle, make a DC 10 CON save. Lasts 1d6 days.', tags: '[Cure: Minor]' },
        { range: [14, 16], name: 'Nausea', text: 'Your stomach rebels: whenever you eat or travel in a vehicle, make a DC 15 CON save. Lasts 1d6 days. You also have disadvantage on CON saves.', tags: '[Cure: Moderate]' },
        { range: [11, 13], name: 'Fever and Chills', text: 'Fever drains your strength: disadvantage on STR checks, saves, and STR-based attacks.', tags: '[Cure: Moderate]' },
        { range: [8, 10], name: 'Double or Blurred Vision', text: 'The toxin clouds your sight: disadvantage on checks and actions relying on sight, and attacks against you have advantage.', tags: '[Cure: Moderate]' },
        { range: [5, 7], name: 'Abdominal Pain', text: 'You are poisoned and vulnerable to poison damage.', tags: '[Cure: Moderate] [Statuses: poisoned]' },
        { range: [2, 4], name: 'Headache and Confusion', text: 'You are poisoned and confused, with disadvantage on INT saves.', tags: '[Cure: Serious] [Statuses: poisoned]' },
        { range: [1, 1], name: 'Convulsions', text: 'Disadvantage on death saves. If stabilized, you are poisoned, confused, and paralyzed. Without magic: herbalism kit (DC 17 Medicine) and 3d4 days; each follow-up treatment (DC 15) reduces recovery by 1d4 days.', tags: '[Cure: Critical] [Statuses: poisoned, paralyzed]' }
      ]
    },
    lightning: {
      name: 'Lightning',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Fuck the Guard', text: 'Pure grit keeps you going. Painful, but not limiting. Advantage on death saves; on a success, you stabilize at 1 HP.', tags: null },
        { range: [17, 19], name: 'Flash Burns', text: 'Superficial burns. If wearing metal armor or carrying metal weapons, you stay charged: anyone who touches you takes 1d8 lightning damage.', tags: '[Cure: Minor]' },
        { range: [14, 16], name: 'Muscle Spasms', text: 'Your muscles twitch involuntarily: disadvantage on DEX checks and saves. Without magic: 1d6 hours of rest.', tags: '[Cure: Moderate]' },
        { range: [11, 13], name: 'Muscle Damage', text: 'Cooked muscle fibers: disadvantage on STR checks and saves, and you cannot take reactions. Without magic: 1d12 hours of rest.', tags: '[Cure: Moderate]' },
        { range: [8, 10], name: 'Heart Damage', text: 'Your heart took a hit: gain 1 level of exhaustion that cannot be removed by normal rest. Failing a save against fear adds another level (removable normally). Exception: Calm Emotions cures it in 1d4 hours.', tags: '[Cure: Serious] [Exhaustion: 1] [Spell: calm-emotions, calmar-emociones]' },
        { range: [5, 7], name: 'Look How Bright It Burns!', text: 'The bolt ignites you: roll 2d6 on the Fire injury table (2d4 if wearing metal armor).', tags: '[Table: injury.fire 2d6]' },
        { range: [2, 4], name: 'Electric Shock', text: 'You suffer Muscle Spasms, Muscle Damage, and Heart Damage simultaneously. Also make a DC 15 CON save with disadvantage or be stunned. Without magic: 1d10 days of rest.', tags: '[Cure: Serious]' },
        { range: [1, 1], name: 'Severe Nerve Damage', text: 'Disadvantage on death saves. Once stable: paralyzed, disadvantage on INT, WIS, and CHA checks, automatic failure on INT and WIS saves, and vulnerable to lightning, thunder, and psychic damage.', tags: '[Cure: Critical] [Statuses: paralyzed]' }
      ]
    },
    fire: {
      name: 'Fire',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Reddened Skin', text: 'Surface burn. Painful, but not limiting. Advantage on death saves; on a success, you stabilize at 1 HP.', tags: null },
        { range: [17, 19], name: 'First-Degree Burn', text: 'Raw, tender skin makes you clumsy: disadvantage on DEX checks and saves. When treated, 1 in 1d12 leaves a scar.', tags: '[Cure: Moderate] [Scar: 1d12]' },
        { range: [14, 16], name: 'Minor Neuralgia', text: 'The burn reached your nerves: whenever you act, move, or cast a spell, make a DC 10 CON save; on a failure, you lose your action and cannot take reactions.', tags: '[Cure: Moderate]' },
        { range: [11, 13], name: 'Partial Second-Degree Burn', text: 'Blisters and broken skin: effects of First-Degree Burn plus vulnerability to slashing and piercing damage.', tags: '[Cure: Moderate]' },
        { range: [8, 10], name: 'Major Neuralgia', text: 'The burn reached your nerves: whenever you act, move, or cast a spell, make a DC 15 CON save; on a failure, you lose your action and cannot take reactions.', tags: '[Cure: Moderate]' },
        { range: [5, 7], name: 'Deep Second-Degree Burn', text: 'Burn penetrates deep tissue: effects of First-Degree Burn plus vulnerability to radiant and fire damage. When treated, 1 in 1d8 leaves a horrible scar.', tags: '[Cure: Serious] [Horrible scar: 1d8]' },
        { range: [2, 4], name: 'Third-Degree Burn', text: 'Charred flesh: effects of Deep Second-Degree Burn. Limb risk (1 in 1d12). When treated, 1 in 1d4 leaves a horrible scar. Metal armor: 1 in 1d4 takes 2 wear.', tags: '[Cure: Serious] [Limb: 1d12] [Horrible scar: 1d4]' },
        { range: [1, 1], name: 'Fourth-Degree Burn', text: 'Burned to muscle and bone: effects of Deep Second-Degree Burn and Major Neuralgia, and you are paralyzed. Limb risk (1 in 1d4). Guaranteed horrible scar. Metal armor: 1 in 1d4 takes 3 wear. 1 in 1d20: Blindness.', tags: '[Cure: Critical] [Limb: 1d4] [Horrible scar: always] [Statuses: paralyzed]' }
      ]
    },
    necrotic: {
      name: 'Necrotic',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Unnatural Chill', text: 'An otherworldly cold runs through you. Painful, but not limiting. Advantage on death saves; on a success, you stabilize at 1 HP.', tags: null },
        { range: [17, 19], name: 'Inflammation', text: 'Swollen muscles: disadvantage on STR checks.', tags: '[Cure: Minor]' },
        { range: [14, 16], name: 'Swollen Veins', text: 'Black, bulging veins mar your skin: disadvantage on CHA checks and saves. At the end of a long rest, make a DC 10 CON save; on a failure, you regain no Hit Dice.', tags: '[Cure: Minor]' },
        { range: [11, 13], name: 'Minor Necrosis', text: 'Living flesh begins to die: when acting in combat, make a DC 10 CON save; on a failure, you are incapacitated until the start of your next turn. All healing you receive is halved. Exception: the spell that removes this heals no HP.', tags: '[Cure: Minor]' },
        { range: [8, 10], name: 'Black Plague', text: 'You contract Sewer Plague (DMG).', tags: '[Cure: Moderate] [Disease]' },
        { range: [5, 7], name: 'Moderate Necrosis', text: 'Minor Necrosis with DC 15, and you are poisoned. Limb risk (1 in 1d20). Exception: the spell that removes this heals no HP.', tags: '[Cure: Moderate] [Limb: 1d20] [Statuses: poisoned]' },
        { range: [2, 4], name: 'Major Necrosis', text: 'Moderate Necrosis, 1 level of exhaustion, and your max HP drops by 1d4 + CON mod. Limb risk (1 in 1d8). Exception: the spell that removes this heals no HP.', tags: '[Cure: Serious] [Limb: 1d8] [Statuses: poisoned] [Exhaustion: 1]' },
        { range: [1, 1], name: 'Severe Necrosis', text: 'Disadvantage on death saves; only magical healing can stabilize you. Major Necrosis and you are paralyzed. Limb risk (1 in 1d4).', tags: '[Cure: Critical] [Limb: 1d4] [Statuses: poisoned, paralyzed]' }
      ]
    },
    cold: {
      name: 'Cold',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Cold Stress', text: 'Uncontrollable shivering. Painful, but not limiting. Advantage on death saves; on a success, you stabilize at 1 HP.', tags: null },
        { range: [17, 19], name: 'Mild Hypothermia', text: 'Numb fingers: disadvantage on ranged attacks and ranged spells. Exception: cured by warming near a heat source for 1d10 minutes.', tags: '[Cure: Minor]' },
        { range: [14, 16], name: 'Minor Neuralgia', text: 'Frostbite reached your nerves: when acting in combat, make a DC 10 CON save; on a failure, you lose your action and cannot take reactions.', tags: '[Cure: Moderate]' },
        { range: [11, 13], name: 'Minor Hypothermia', text: 'Cold seeps to the bone: disadvantage on attacks and spells, difficulty concentrating, and vulnerable to cold damage. Exception: cured by a short rest near a heat source.', tags: '[Cure: Moderate]' },
        { range: [8, 10], name: 'Major Neuralgia', text: 'Frostbite reached your nerves: when acting in combat, make a DC 15 CON save; on a failure, you lose your action and cannot take reactions.', tags: '[Cure: Moderate]' },
        { range: [5, 7], name: 'Moderate Hypothermia', text: 'Minor Hypothermia and 1 level of exhaustion. DC 15 CON save when casting spells. Every hour without a heat source, DC 15 CON save or gain 1 level of exhaustion. Exception: cured by a long rest near a heat source.', tags: '[Cure: Serious] [Exhaustion: 1]' },
        { range: [2, 4], name: 'Frostbite', text: 'Moderate Hypothermia. Limb risk (1 in 1d8). Without magic: long rest near heat and healer\'s kit (DC 15 Medicine).', tags: '[Cure: Moderate] [Limb: 1d8] [Exhaustion: 1]' },
        { range: [1, 1], name: 'Severe Hypothermia', text: 'Disadvantage on death saves. Frostbite with 1 in 1d4 limb risk, and you are incapacitated. Without magic: long rest near heat and two healer\'s kit uses (DC 15 Medicine).', tags: '[Cure: Serious] [Limb: 1d4] [Exhaustion: 1] [Statuses: incapacitated]' }
      ]
    },
    acid: {
      name: 'Acid',
      notes: ['For acid injuries, wear affects armor and weapons: subtract wear from AC or weapon attack/damage until repaired.'],
      rows: [
        { range: [20, 20], name: 'Reddened Skin', text: 'Minor splash. Painful, but not limiting. Advantage on death saves; on a success, you stabilize at 1 HP.', tags: null },
        { range: [17, 19], name: 'Mild Acid Burn', text: 'Stinging skin: disadvantage on DEX checks and saves. When treated, 1 in 1d12 leaves a scar.', tags: '[Cure: Moderate] [Scar: 1d12]' },
        { range: [14, 16], name: 'Minor Acid Burn', text: 'Mild Acid Burn plus vulnerability to slashing and piercing damage. When treated, 1 in 1d6 leaves a scar.', tags: '[Cure: Moderate] [Scar: 1d6]' },
        { range: [11, 13], name: 'Moderate Acid Burn', text: 'Minor Acid Burn; to act, make a DC 10 CON save or be incapacitated. When treated, 1 in 1d8 leaves a horrible scar. 1 in 1d10: 1 gear wear.', tags: '[Cure: Moderate] [Horrible scar: 1d8]' },
        { range: [8, 10], name: 'Major Acid Burn', text: 'Moderate Acid Burn with DC 15. When treated, 1 in 1d4 leaves a horrible scar. 1 in 1d8: 2 wear. 1 in 1d20: Blindness.', tags: '[Cure: Serious] [Horrible scar: 1d4]' },
        { range: [5, 7], name: 'Minor Systemic Corrosion', text: 'Major Acid Burn, 1 level of exhaustion, and vulnerability to slashing and piercing damage. When treated, 1 in 1d4 leaves a horrible scar. 1 in 1d6: 2 wear. 1 in 1d20: Blindness.', tags: '[Cure: Serious] [Horrible scar: 1d4] [Exhaustion: 1]' },
        { range: [2, 4], name: 'Moderate Systemic Corrosion', text: 'Minor Systemic Corrosion; casting spells requires a DC 15 CON save, and you cannot concentrate. Guaranteed horrible scar. 1 in 1d4: 3 wear. Blinded for 1d10 hours; 1 in 1d20 permanent.', tags: '[Cure: Critical] [Horrible scar: always] [Exhaustion: 1] [Statuses: blinded]' },
        { range: [1, 1], name: 'Major Systemic Corrosion', text: 'Disadvantage on death saves. If stabilized: Moderate Systemic Corrosion and restrained. Guaranteed horrible scar. 1 in 1d4: 4 wear. Blinded for 2d10 hours; 1 in 1d10 permanent.', tags: '[Cure: Critical] [Horrible scar: always] [Exhaustion: 1] [Statuses: blinded, restrained]' }
      ]
    },
    piercing: {
      name: 'Piercing',
      notes: ['Lost eye: disadvantage on sight-based Perception; if dominant eye, also disadvantage on ranged attacks. Permanent cure.'],
      rows: [
        { range: [20, 20], name: 'Scratch', text: 'Stings, nothing more; a Medicine check patches it up. Advantage on death saves; on a success, you stabilize at 1 HP.', tags: null },
        { range: [17, 19], name: 'Mild Puncture', text: 'The wound pulls when moving fast: you cannot take reactions. Without magic: DC 15 Medicine or 1d8 days of rest.', tags: '[Cure: Minor]' },
        { range: [14, 16], name: 'Minor Puncture', text: 'Taking a reaction tears the wound for 1d4 damage; concentration checks require at least DC 10. When treated, 1 in 1d10 leaves a scar.', tags: '[Cure: Moderate] [Scar: 1d10]' },
        { range: [11, 13], name: 'Moderate Puncture', text: 'Using a bonus action deals 1d4 + proficiency bonus damage. Without magic: healer\'s kit (DC 15 Medicine) and 1d4 days. When treated, 1 in 1d8 leaves a scar.', tags: '[Cure: Moderate] [Scar: 1d8]' },
        { range: [8, 10], name: 'Major Puncture', text: 'Using a bonus action or attacking deals 1d6 + half your level damage. Without magic: healer\'s kit (DC 10 Medicine) and 1d8 days. When treated, 1 in 1d4 leaves a scar.', tags: '[Cure: Moderate] [Scar: 1d4]' },
        { range: [5, 7], name: 'Serious Puncture', text: 'When acting in combat, make a DC 10 CON save or be incapacitated; disadvantage on DEX checks. Without magic: two healer\'s kit uses (DC 15) and 1d6 days. When treated, 1 in 1d6 leaves a scar.', tags: '[Cure: Moderate] [Scar: 1d6]' },
        { range: [2, 4], name: 'Grueling Puncture', text: 'Serious Puncture with DC 15. Moving more than 20 ft. requires a DC 10 CON save or gain 1 level of exhaustion. Without magic: two kit uses (DC 15) and 1d10 days. Always leaves a scar; 1 in 1d4 is horrible.', tags: '[Cure: Serious] [Scar: always] [Horrible scar: 1d4]' },
        { range: [1, 1], name: 'Lethal Puncture', text: 'Disadvantage on death saves. Grueling Puncture. 1 in 1d4: facial wound (horrible scar and 1 in 1d4 lost eye); otherwise 1 in 1d4 horrible scar.', tags: '[Cure: Critical] [Horrible scar: 1d4]' }
      ]
    },
    bludgeoning: {
      name: 'Bludgeoning / Force',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Broken Nose', text: 'Hurts, nothing more; a Medicine check resets it. Advantage on death saves; on a success, you stabilize at 1 HP.', tags: null },
        { range: [17, 19], name: 'Minor Concussion', text: 'Mild daze: disadvantage on INT checks and DC 10 to maintain concentration. Without magic: healer\'s kit (DC 15 Medicine) or 1d4 days.', tags: '[Cure: Minor]' },
        { range: [14, 16], name: 'Major Concussion', text: 'Disadvantage on INT and WIS checks and on concentration saves (DC 15). Without magic: healer\'s kit (DC 15 Medicine) or 2d4 days.', tags: '[Cure: Moderate]' },
        { range: [11, 13], name: 'Broken Arm', text: 'You cannot use two-handed items and can only hold one item. Without magic: healer\'s kit (DC 10 Medicine) and 2d10 days; during recovery, 1 in 1d20 requires amputation (Permanent cure).', tags: '[Cure: Moderate]' },
        { range: [8, 10], name: 'Broken Leg', text: 'Moving more than half your speed without aid requires a DC 15 DEX save with disadvantage or fall prone (DC 10 if splinted with a kit). Without magic: healer\'s kit (DC 10 Medicine) and 2d10 days; 1 in 1d20 requires amputation.', tags: '[Cure: Moderate]' },
        { range: [5, 7], name: 'Broken Ribs', text: 'Disadvantage on STR checks and saves. When attacking, make a DC 10 CON save; on a failure, you lose your action and take 1d4 + proficiency bonus damage. Without magic: two kit uses (DC 15) and 2d10 days.', tags: '[Cure: Serious]' },
        { range: [2, 4], name: 'Internal Injuries', text: 'Broken Ribs with DC 15; on a failure, take 1d6 + proficiency bonus damage and lose your reaction that turn. Without magic: three kit uses (DC 15) and 3d10 days.', tags: '[Cure: Critical]' },
        { range: [1, 1], name: 'Severe Concussion', text: 'The impact rattled your brain. Disadvantage on death saves. Once stable: disadvantage on INT, WIS, and CHA checks, automatic failure on INT and WIS saves, and taking bludgeoning, force, or psychic damage stuns you until the end of your next turn.', tags: '[Cure: Critical]' }
      ]
    },
    slashing: {
      name: 'Slashing',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Scratch', text: 'Stings, nothing more; a Medicine check patches it up. Advantage on death saves; on a success, you stabilize at 1 HP.', tags: null },
        { range: [17, 19], name: 'Mild Cut', text: 'Dashing tears the cut open for 1d4 damage. Without magic: DC 15 Medicine or 1d8 days.', tags: '[Cure: Minor]' },
        { range: [14, 16], name: 'Minor Cut', text: 'Taking a reaction or making a DEX check deals 1d4 damage; concentration checks require at least DC 10. Without magic: healer\'s kit (DC 15) and 1d4 hours. When treated, 1 in 1d10 leaves a scar.', tags: '[Cure: Moderate] [Scar: 1d10]' },
        { range: [11, 13], name: 'Moderate Cut', text: 'Using a bonus action or making a DEX check deals 1d4 + proficiency bonus damage. Without magic: kit (DC 15) and 2d4 hours. 1 in 1d4 leaves a scar. Exception: the spell that removes this heals no HP.', tags: '[Cure: Minor] [Scar: 1d4]' },
        { range: [8, 10], name: 'Major Cut', text: 'When acting in combat, make a DC 10 CON save or be incapacitated; disadvantage on DEX checks, and making them deals 1d4 damage. Without magic: kit (DC 15) and 1d4 days. 1 in 1d20 horrible scar. Exception: the spell heals no HP.', tags: '[Cure: Moderate] [Horrible scar: 1d20]' },
        { range: [5, 7], name: 'Serious Cut', text: 'Major Cut with DC 15. Limb risk (1 in 1d20). Without magic: two kit uses (DC 15) and 1d10 days. 1 in 1d12 horrible scar. Exception: the spell heals no HP.', tags: '[Cure: Serious] [Limb: 1d20] [Horrible scar: 1d12]' },
        { range: [2, 4], name: 'Deep Cut', text: 'Serious Cut; moving more than 20 ft. requires a DC 15 CON save or fall prone. Limb risk (1 in 1d10). Without magic: three kit uses (DC 15) and 2d10 days. 1 in 1d8 horrible scar. Exception: the spell heals no HP.', tags: '[Cure: Critical] [Limb: 1d10] [Horrible scar: 1d8]' },
        { range: [1, 1], name: 'Lethal Cut', text: 'Disadvantage on death saves. Deep Cut with DC 20. Limb risk (1 in 1d4). Guaranteed horrible scar when treated.', tags: '[Cure: Critical] [Limb: 1d4] [Horrible scar: always]' }
      ]
    }
  },
  phobias: {
    name: 'Phobias',
    formula: '1d20',
    rows: [
      { range: [1, 1], name: 'Hemophobia', text: 'Fear of: Blood' },
      { range: [2, 2], name: 'Necrophobia', text: 'Fear of: Corpses and the undead' },
      { range: [3, 3], name: 'Nyctophobia', text: 'Fear of: Darkness' },
      { range: [4, 4], name: 'Pyrophobia', text: 'Fear of: Fire' },
      { range: [5, 5], name: 'Acrophobia', text: 'Fear of: Heights' },
      { range: [6, 6], name: 'Arachnophobia', text: 'Fear of: Spiders and giant insects' },
      { range: [7, 7], name: 'Claustrophobia', text: 'Fear of: Enclosed spaces' },
      { range: [8, 8], name: 'Thalassophobia', text: 'Fear of: Deep water and the sea' },
      { range: [9, 9], name: 'Eisoptrophobia', text: 'Fear of: Mirrors and reflections' },
      { range: [10, 10], name: 'Xenophobia', text: 'Fear of: Strangers and other ancestries' },
      { range: [11, 11], name: 'Belonephobia', text: 'Fear of: Needles and sharp instruments' },
      { range: [12, 12], name: 'Arcanophobia', text: 'Fear of: Losing magic or magical drain' },
      { range: [13, 13], name: 'Hemophagophobia', text: 'Fear of: Vampires and being bitten' },
      { range: [14, 14], name: 'Draconophobia', text: 'Fear of: Dragons and large scaled beasts' },
      { range: [15, 15], name: 'Teratophobia', text: 'Fear of: Aberrations and misshapen creatures' },
      { range: [16, 16], name: 'Demonophobia', text: 'Fear of: Fiends, pacts, and infernal symbols' },
      { range: [17, 17], name: 'Feyphobia', text: 'Fear of: Fey and enchanted forests' },
      { range: [18, 18], name: 'Thanatophobia', text: 'Fear of: True death and oblivion' },
      { range: [19, 19], name: 'Algophobia', text: 'Fear of: Pain' },
      { range: [20, 20], name: 'Monophobia', text: 'Fear of: Being alone' }
    ]
  },
  manias: {
    name: 'Manias',
    formula: '1d20',
    rows: [
      { range: [1, 1], name: 'Kleptomania', text: 'Compulsion: Stealing small objects' },
      { range: [2, 2], name: 'Bibliomania', text: 'Compulsion: Collecting and reading books and scrolls' },
      { range: [3, 3], name: 'Nosomania', text: 'Compulsion: Believing you are diseased or cursed' },
      { range: [4, 4], name: 'Ablutomania', text: 'Compulsion: Washing yourself over and over' },
      { range: [5, 5], name: 'Arithmomania', text: 'Compulsion: Counting things (steps, coins, foes)' },
      { range: [6, 6], name: 'Agathomania', text: 'Compulsion: Reckless, exaggerated altruism' },
      { range: [7, 7], name: 'Dicemania', text: 'Compulsion: Gambling and playing dice' },
      { range: [8, 8], name: 'Geliomania', text: 'Compulsion: Laughing at inappropriate moments' },
      { range: [9, 9], name: 'Klazomania', text: 'Compulsion: Shouting uncontrollably' },
      { range: [10, 10], name: 'Pseudomania', text: 'Compulsion: Lying without reason' },
      { range: [11, 11], name: 'Amenomania', text: 'Compulsion: Delusional optimism, denying danger' },
      { range: [12, 12], name: 'Algomania', text: 'Compulsion: Seeking self-inflicted pain' },
      { range: [13, 13], name: 'Onomatomania', text: 'Compulsion: Repeating a word or name' },
      { range: [14, 14], name: 'Hypomania', text: 'Compulsion: Unable to stay still or quiet' },
      { range: [15, 15], name: 'Arcanomania', text: 'Compulsion: Craving magical stimulants or power' },
      { range: [16, 16], name: 'Numbness Mania', text: 'Compulsion: Seeking sedatives to feel nothing' },
      { range: [17, 17], name: 'Hagiomania', text: 'Compulsion: Praying and searching for divine signs' },
      { range: [18, 18], name: 'Doromania', text: 'Compulsion: Giving away your possessions' },
      { range: [19, 19], name: 'Paranoia', text: 'Compulsion: Believing everyone is plotting against you' },
      { range: [20, 20], name: 'Trichotillomania', text: 'Compulsion: Pulling out your own hair or scales' }
    ]
  },
  episodes: {
    name: 'Madness Episodes',
    formula: '1d20',
    rows: [
      { range: [1, 1], name: 'Panic', text: 'Flee the source of horror at full speed (use Dash).' },
      { range: [2, 2], name: 'Paralysis', text: 'Frozen in terror: you are incapacitated.', tags: '[Statuses: incapacitated]' },
      { range: [3, 3], name: 'Paranoia', text: 'Believe an ally is an enemy: disadvantage on Insight and refuse their help.' },
      { range: [4, 4], name: 'Uncontrollable Weeping', text: 'Disadvantage on CHA checks.' },
      { range: [5, 5], name: 'Hysterical Laughter', text: 'Cannot keep quiet: disadvantage on Stealth.' },
      { range: [6, 6], name: 'Fixation', text: 'Obsessed with an object or person: spend your action approaching or watching it.' },
      { range: [7, 7], name: 'Fury', text: 'Attack the nearest creature.' },
      { range: [8, 8], name: 'Voices', text: 'Disadvantage on concentration and Perception.' },
      { range: [9, 9], name: 'Apathy', text: 'You do not act: no action or reaction; you only move if pushed.' },
      { range: [10, 10], name: 'Momentary Amnesia', text: 'Temporary: forget what happened during the episode. Indefinite: forget the last hour.' },
      { range: [11, 11], name: 'Mutism', text: 'Cannot speak or cast spells with a verbal component.' },
      { range: [12, 12], name: 'Tremors', text: 'Disadvantage on attacks and DEX checks.' },
      { range: [13, 13], name: 'Nausea', text: 'Vomiting: incapacitated for 1 round and poisoned for the episode.', tags: '[Statuses: poisoned]' },
      { range: [14, 14], name: 'Insomnia', text: 'Temporary: miss your next long rest. Indefinite: no short or long rests while active.' },
      { range: [15, 15], name: 'Denial', text: 'Pretend nothing happened: refuse to attack or confront the source of horror.' },
      { range: [16, 16], name: 'Delusions of Grandeur', text: 'Believe you are invincible: refuse to retreat or accept retreat.' },
      { range: [17, 17], name: 'Hallucination', text: 'See phantom enemies: spend your action attacking them.' },
      { range: [18, 18], name: 'Compulsion', text: 'Repeat a ritual gesture (counting, praying): lose your bonus action.' },
      { range: [19, 19], name: 'Impulsive Act', text: 'The GM chooses a reckless action for the character.' },
      { range: [20, 20], name: 'Collapse', text: 'Fall prone and unconscious for 1d4 rounds.', tags: '[Statuses: prone, unconscious]' }
    ]
  },
  zone: {
    name: 'Body Zone',
    formula: '1d6',
    rows: [
      { range: [1, 2], name: 'Head', text: '[Table: head]' },
      { range: [3, 4], name: 'Arm', text: 'Injured: disadvantage on attacks and checks using that arm. | Lost: no two-handed items or weapon + shield; somatic spells require the other hand free. | Horrible scar: disadvantage on Sleight of Hand and fine tools with that hand.' },
      { range: [5, 6], name: 'Leg', text: 'Injured: speed −10 ft. | Lost: speed halved and no Dash; moving more than half speed requires a DC 15 DEX save or fall prone (with crutch or prosthetic: −10 ft. only). | Horrible scar: disadvantage on Acrobatics and Stealth.' }
    ]
  },
  head: {
    name: 'Head',
    formula: '1d4',
    rows: [
      { range: [1, 1], name: 'Eye', text: 'Injured: disadvantage on sight-based Perception. | Lost: same as above; if dominant eye, disadvantage on ranged attacks. | Horrible scar: advantage on Intimidation; disadvantage on Persuasion, Deception, and sight-based Perception.' },
      { range: [2, 2], name: 'Ear', text: 'Injured: disadvantage on hearing-based Perception. | Lost: same as above plus disadvantage on saves against sound effects. | Horrible scar: advantage on Intimidation; disadvantage on Persuasion, Deception, and hearing-based Perception.' },
      { range: [3, 3], name: 'Jaw', text: 'Injured: spells with verbal components require a DC 10 CON save. | Lost: same with DC 15. | Horrible scar: advantage on Intimidation; disadvantage on Persuasion and Deception; verbal spells require a DC 10 CON save.' },
      { range: [4, 4], name: 'Face', text: 'Injured: no effect. | Lost: horrible scar on the face. | Horrible scar: advantage on Intimidation; disadvantage on Persuasion and Deception.' }
    ]
  }
};

export const DATA_ES = {
  injury: {
    thunder: {
      name: 'Trueno',
      notes: [],
      rows: [
        { range: [20, 20], name: 'He tenido migrañas peores', text: 'Zumbido en la cabeza. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.', tags: null },
        { range: [17, 19], name: 'Ruido menor', text: 'Oyes un pitido constante: desventaja en pruebas de SAB que dependan del oído.', tags: '[Cura: Leve]' },
        { range: [14, 16], name: 'Ruido mayor', text: 'El pitido te desorienta: desventaja en pruebas y salvaciones de SAB que dependan del oído; si fallas una salvación de SAB, el mareo te tira y caes propenso.', tags: '[Cura: Media]' },
        { range: [11, 13], name: 'Dolor de cabeza', text: 'La onda de choque te dejó la cabeza martilleando: desventaja en pruebas y salvaciones de SAB. Si recibes daño contundente, de fuerza o psíquico, quedas aturdido hasta el final de tu siguiente turno.', tags: '[Cura: Media]' },
        { range: [8, 10], name: 'Visión doble', text: 'El oído interno está dañado y pierdes el equilibrio: desventaja en salvaciones de DES. Al usar Correr o moverte más de 25 pies, salvación de DES CD 10 o caes propenso.', tags: '[Cura: Media]' },
        { range: [5, 7], name: 'Sordera parcial', text: 'Tímpanos dañados: desventaja en pruebas que dependan del oído (la Percepción pasiva baja a criterio del DM). Ventaja contra hechizos y encantamientos que requieran oír. Excepción: solo se cura con magia.', tags: '[Cura: Grave]' },
        { range: [2, 4], name: 'Sordera', text: 'Tímpanos destrozados: quedas ensordecido; fallas toda prueba que dependa del oído. Ningún hechizo o encantamiento que requiera oír te afecta. Excepción: solo se cura con magia.', tags: '[Cura: Grave] [Estados: ensordecido]' },
        { range: [1, 1], name: 'Conmoción cerebral grave', text: 'El golpe sacudió tu cerebro. Desventaja en la salvación de muerte. Ya estable: desventaja en pruebas de INT, SAB y CAR, fallo automático en salvaciones de INT y SAB, y si recibes daño contundente, de fuerza o psíquico quedas aturdido hasta el final de tu siguiente turno.', tags: '[Cura: Crítica]' }
      ]
    },
    radiant: {
      name: 'Radiante',
      notes: ['Ceguera permanente: Cura Permanente (magia regenerativa o prótesis mágica).'],
      rows: [
        { range: [20, 20], name: 'Piel rojiza', text: 'La luz te quemó la piel. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.', tags: null },
        { range: [17, 19], name: 'Náuseas', text: 'La luz te revolvió por dentro. Tu estómago no aguanta: cada vez que comes o viajas en un vehículo, salvación de CON CD 15. Dura 1d6 días. Además, desventaja en salvaciones de CON.', tags: '[Cura: Media]' },
        { range: [14, 16], name: 'Neuralgia menor', text: 'El daño alcanzó tus nervios y el cuerpo no responde bien: al actuar, moverte o lanzar un hechizo, salvación de CON CD 10; si fallas, pierdes la acción y no puedes usar reacciones.', tags: '[Cura: Media]' },
        { range: [11, 13], name: 'Visión doble o borrosa', text: 'El destello te dañó la vista: desventaja en pruebas y acciones que dependan de la vista, y los ataques contra ti tienen ventaja.', tags: '[Cura: Media]' },
        { range: [8, 10], name: 'Neuralgia mayor', text: 'El daño alcanzó tus nervios y el cuerpo no responde bien: al actuar, moverte o lanzar un hechizo, salvación de CON CD 15; si fallas, pierdes la acción y no puedes usar reacciones.', tags: '[Cura: Media]' },
        { range: [5, 7], name: 'Dolor de cabeza y confusión', text: 'Neuralgia mayor, quedas confundido y desventaja en salvaciones de INT.', tags: '[Cura: Grave]' },
        { range: [2, 4], name: 'Ceguera parcial', text: 'Retinas quemadas: ganas Sensibilidad a la luz del sol (desventaja en ataques y en Percepción con la vista bajo luz solar). 1 en 1d10: es permanente; si no, dura 4d12 horas. Si ya tenías ceguera parcial o sensibilidad a la luz por tu raza, pasas a Ceguera total.', tags: '[Cura: Grave] [Duración: 4d12 horas]' },
        { range: [1, 1], name: 'Ceguera total', text: 'Quedas cegado. 1 en 1d20: es permanente; si no, dura 1d12 horas y después pasas a Ceguera parcial durante 1d4 días (al acabar, otro 1 en 1d20 la vuelve permanente).', tags: '[Cura: Crítica] [Estados: cegado] [Duración: 1d12 horas]' }
      ]
    },
    psychic: {
      name: 'Psíquico',
      notes: [],
      rows: [
        { range: [20, 20], name: 'He tenido migrañas peores', text: 'Te arde la cabeza. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.', tags: null },
        { range: [17, 19], name: 'Dolor aturdidor', text: 'Quedas aturdido 2d6 rondas, aunque te curen. Si alguien intenta despertarte, salvación de CON CD 15 para salir antes.', tags: '[Cura: —] [Estados: aturdido] [Duración: 2d6 rondas]' },
        { range: [14, 16], name: 'Mente débil', text: 'Te cuesta pensar y relacionarte: desventaja en pruebas de INT y CAR. Sin magia: 1d6 días de descanso.', tags: '[Cura: Media]' },
        { range: [11, 13], name: 'Dolores de cabeza menores', text: 'Un dolor sordo constante: desventaja en pruebas de SAB e INT.', tags: '[Cura: Media]' },
        { range: [8, 10], name: 'Tartamudo', text: 'Te cuesta hablar: cada vez que quieras decir algo o lanzar un hechizo con componente verbal, salvación de SAB CD 15.', tags: '[Cura: Media]' },
        { range: [5, 7], name: 'Amnesia parcial', text: 'Sabes quién eres y actúas por instinto, pero no recuerdas a nadie ni nada de los últimos 1d6 años. Cada 1d4 horas, salvación de INT CD 15 para recordar.', tags: '[Cura: Media]' },
        { range: [2, 4], name: 'Amnesia total', text: 'Olvidas todo de ti (también tus capacidades) y a quien conocías antes de caer. Cada hora, salvación de INT CD 15 con desventaja para recordar.', tags: '[Cura: Media]' },
        { range: [1, 1], name: 'Conmoción cerebral grave', text: 'El golpe sacudió tu cerebro. Desventaja en la salvación de muerte. Ya estable: desventaja en pruebas de INT, SAB y CAR, fallo automático en salvaciones de INT y SAB, y si recibes daño contundente, de fuerza o psíquico quedas aturdido hasta el final de tu siguiente turno.', tags: '[Cura: Crítica]' }
      ]
    },
    poison: {
      name: 'Veneno',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Sintomático', text: 'Sudor frío y mareo. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.', tags: null },
        { range: [17, 19], name: 'Náuseas menores', text: 'Tu estómago no aguanta: cada vez que comes o viajas en un vehículo, salvación de CON CD 10. Dura 1d6 días.', tags: '[Cura: Leve]' },
        { range: [14, 16], name: 'Náuseas', text: 'Tu estómago no aguanta: cada vez que comes o viajas en un vehículo, salvación de CON CD 15. Dura 1d6 días. Además, desventaja en salvaciones de CON.', tags: '[Cura: Media]' },
        { range: [11, 13], name: 'Fiebre y escalofríos', text: 'La fiebre te consume: desventaja en pruebas y salvaciones de FUE y en ataques con FUE.', tags: '[Cura: Media]' },
        { range: [8, 10], name: 'Visión doble o borrosa', text: 'El veneno te nubla la vista: desventaja en pruebas y acciones que dependan de la vista, y los ataques contra ti tienen ventaja.', tags: '[Cura: Media]' },
        { range: [5, 7], name: 'Dolor abdominal', text: 'Quedas envenenado y vulnerable al daño de veneno.', tags: '[Cura: Media] [Estados: envenenado]' },
        { range: [2, 4], name: 'Dolor de cabeza y confusión', text: 'Quedas envenenado y confundido, y desventaja en salvaciones de INT.', tags: '[Cura: Grave] [Estados: envenenado]' },
        { range: [1, 1], name: 'Convulsiones', text: 'Desventaja en la salvación de muerte. Si te estabilizas, quedas envenenado, confundido y paralizado. Sin magia: kit de herbolario (Medicina CD 17) y 3d4 días; cada tratamiento posterior con kit de herbolario (CD 15) reduce 1d4 días.', tags: '[Cura: Crítica] [Estados: envenenado, paralizado]' }
      ]
    },
    lightning: {
      name: 'Relámpago',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Fuck the Guard', text: 'Sigues en pie de pura rabia. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.', tags: null },
        { range: [17, 19], name: 'Quemaduras repentinas', text: 'Quemaduras superficiales. Si llevas arma o armadura metálica, quedas cargado: quien te toque recibe 1d8 de daño de relámpago.', tags: '[Cura: Leve]' },
        { range: [14, 16], name: 'Espasmos musculares', text: 'Los músculos se te contraen solos: desventaja en pruebas y salvaciones de DES. Sin magia: 1d6 horas de descanso.', tags: '[Cura: Media]' },
        { range: [11, 13], name: 'Daño muscular', text: 'Músculos quemados por dentro: desventaja en pruebas y salvaciones de FUE y no puedes usar reacciones. Sin magia: 1d12 horas de descanso.', tags: '[Cura: Media]' },
        { range: [8, 10], name: 'Lesiones cardíacas', text: 'El corazón quedó tocado: ganas 1 nivel de agotamiento que no se quita por medios normales. Si fallas una salvación contra miedo, ganas otro nivel (este sí se quita normal). Excepción: Calmar emociones lo cura en 1d4 horas.', tags: '[Cura: Grave] [Agotamiento: 1] [Hechizo: calm-emotions, calmar-emociones]' },
        { range: [5, 7], name: '¡Mira cómo brilla!', text: 'La descarga te prende: tira 2d6 en la tabla de Fuego (2d4 si llevas armadura metálica).', tags: '[Tabla: injury.fire 2d6]' },
        { range: [2, 4], name: 'Shock eléctrico', text: 'Sufres a la vez Espasmos musculares, Daño muscular y Lesiones cardíacas. Además, salvación de CON CD 15 con desventaja o quedas aturdido. Sin magia: 1d10 días de descanso.', tags: '[Cura: Grave]' },
        { range: [1, 1], name: 'Daño neural grave', text: 'Desventaja en la salvación de muerte. Ya estable: quedas paralizado, desventaja en pruebas de INT, SAB y CAR, fallo automático en salvaciones de INT y SAB, y vulnerable al daño de relámpago, trueno y psíquico.', tags: '[Cura: Crítica] [Estados: paralizado]' }
      ]
    },
    fire: {
      name: 'Fuego',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Piel rojiza', text: 'Quemadura superficial. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.', tags: null },
        { range: [17, 19], name: 'Quemadura de primer grado', text: 'La piel enrojecida y adolorida te hace torpe: desventaja en pruebas y salvaciones de DES. Al tratarla, 1 en 1d12 deja cicatriz.', tags: '[Cura: Media] [Cicatriz: 1d12]' },
        { range: [14, 16], name: 'Neuralgia menor', text: 'El daño alcanzó tus nervios y el cuerpo no responde bien: al actuar, moverte o lanzar un hechizo, salvación de CON CD 10; si fallas, pierdes la acción y no puedes usar reacciones.', tags: '[Cura: Media]' },
        { range: [11, 13], name: 'Quemadura parcial de segundo grado', text: 'Ampollas y piel abierta: efectos de primer grado y vulnerable al daño cortante y perforante.', tags: '[Cura: Media]' },
        { range: [8, 10], name: 'Neuralgia mayor', text: 'El daño alcanzó tus nervios y el cuerpo no responde bien: al actuar, moverte o lanzar un hechizo, salvación de CON CD 15; si fallas, pierdes la acción y no puedes usar reacciones.', tags: '[Cura: Media]' },
        { range: [5, 7], name: 'Quemadura profunda de segundo grado', text: 'La quemadura llega a capas profundas: efectos de primer grado y vulnerable al daño radiante y de fuego. Al tratarla, 1 en 1d8 deja cicatriz horrible.', tags: '[Cura: Grave] [Cicatriz horrible: 1d8]' },
        { range: [2, 4], name: 'Quemadura de tercer grado', text: 'Carne carbonizada: efectos de segundo grado profundo. Riesgo de miembro (1 en 1d12). Al tratarla, 1 en 1d4 deja cicatriz horrible. Armadura metálica: 1 en 1d4, desgaste 2.', tags: '[Cura: Grave] [Miembro: 1d12] [Cicatriz horrible: 1d4]' },
        { range: [1, 1], name: 'Quemadura de cuarto grado', text: 'Quemadura hasta el músculo y el hueso: efectos de segundo grado profundo y Neuralgia mayor, y quedas paralizado. Riesgo de miembro (1 en 1d4). Cicatriz horrible segura. Armadura metálica: 1 en 1d4, desgaste 3. 1 en 1d20 quedas ciego (Ceguera).', tags: '[Cura: Crítica] [Miembro: 1d4] [Cicatriz horrible: segura] [Estados: paralizado]' }
      ]
    },
    necrotic: {
      name: 'Necrótico',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Frío antinatural', text: 'Un frío que no es de este mundo te recorre. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.', tags: null },
        { range: [17, 19], name: 'Inflamación', text: 'Músculos inflamados: desventaja en pruebas de FUE.', tags: '[Cura: Leve]' },
        { range: [14, 16], name: 'Venas inflamadas', text: 'La piel muestra venas negras e hinchadas: desventaja en pruebas y salvaciones de CAR. Al terminar un descanso largo, salvación de CON CD 10; si fallas, no recuperas Dados de Golpe en ese descanso.', tags: '[Cura: Leve]' },
        { range: [11, 13], name: 'Necrosis menor', text: 'La carne muere en vida: al actuar en combate, salvación de CON CD 10; si fallas, quedas incapacitado hasta el inicio de tu siguiente turno. Toda curación que recibes se reduce a la mitad. Excepción: el hechizo que la quite no cura PG.', tags: '[Cura: Leve]' },
        { range: [8, 10], name: 'Peste negra', text: 'Contraes la Peste de las cloacas (Sewer Plague, DMG).', tags: '[Cura: Media] [Enfermedad]' },
        { range: [5, 7], name: 'Necrosis media', text: 'Necrosis menor con CD 15 y quedas envenenado. Riesgo de miembro (1 en 1d20). Excepción: el hechizo que la quite no cura PG.', tags: '[Cura: Media] [Miembro: 1d20] [Estados: envenenado]' },
        { range: [2, 4], name: 'Necrosis mayor', text: 'Necrosis media, 1 nivel de agotamiento y tus PG máximos bajan 1d4 + mod. de CON. Riesgo de miembro (1 en 1d8). Excepción: el hechizo que la quite no cura PG.', tags: '[Cura: Grave] [Miembro: 1d8] [Estados: envenenado] [Agotamiento: 1]' },
        { range: [1, 1], name: 'Necrosis grave', text: 'Desventaja en las salvaciones de muerte; solo te estabiliza la magia curativa. Necrosis mayor y quedas paralizado. Riesgo de miembro (1 en 1d4).', tags: '[Cura: Crítica] [Miembro: 1d4] [Estados: envenenado, paralizado]' }
      ]
    },
    cold: {
      name: 'Frío',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Estrés por frío', text: 'Tiemblas sin parar. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.', tags: null },
        { range: [17, 19], name: 'Hipotermia leve', text: 'Dedos entumecidos: desventaja en ataques y hechizos a distancia. Excepción: se cura calentándote junto a una fuente de calor 1d10 minutos.', tags: '[Cura: Leve]' },
        { range: [14, 16], name: 'Neuralgia menor', text: 'El daño alcanzó tus nervios y el cuerpo no responde bien: al actuar en combate, salvación de CON CD 10; si fallas, pierdes la acción y no puedes usar reacciones.', tags: '[Cura: Media]' },
        { range: [11, 13], name: 'Hipotermia menor', text: 'El frío te cala: desventaja en ataques y hechizos, te cuesta concentrarte y eres vulnerable al daño de frío. Excepción: se cura con un descanso corto junto a una fuente de calor.', tags: '[Cura: Media]' },
        { range: [8, 10], name: 'Neuralgia mayor', text: 'El daño alcanzó tus nervios y el cuerpo no responde bien: al actuar en combate, salvación de CON CD 15; si fallas, pierdes la acción y no puedes usar reacciones.', tags: '[Cura: Media]' },
        { range: [5, 7], name: 'Hipotermia media', text: 'Hipotermia menor y 1 nivel de agotamiento. Salvación de CON CD 15 al lanzar hechizos. Cada hora sin una fuente de calor, salvación de CON CD 15 o ganas 1 nivel de agotamiento. Excepción: se cura con un descanso largo junto a una fuente de calor.', tags: '[Cura: Grave] [Agotamiento: 1]' },
        { range: [2, 4], name: 'Congelamiento', text: 'Hipotermia media. Riesgo de miembro (1 en 1d8). Sin magia: descanso largo junto al calor y kit de médico (Medicina CD 15).', tags: '[Cura: Media] [Miembro: 1d8] [Agotamiento: 1]' },
        { range: [1, 1], name: 'Hipotermia severa', text: 'Desventaja en la salvación de muerte. Congelamiento con riesgo de miembro 1 en 1d4 y quedas incapacitado. Sin magia: descanso largo junto al calor y dos usos del kit de médico (Medicina CD 15).', tags: '[Cura: Grave] [Miembro: 1d4] [Agotamiento: 1] [Estados: incapacitado]' }
      ]
    },
    acid: {
      name: 'Ácido',
      notes: ['En el ácido, el desgaste afecta a armadura y armas: resta a la CA o al ataque/daño del objeto hasta repararlo.'],
      rows: [
        { range: [20, 20], name: 'Piel rojiza', text: 'Salpicadura superficial. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.', tags: null },
        { range: [17, 19], name: 'Quemadura corrosiva leve', text: 'Piel adolorida: desventaja en pruebas y salvaciones de DES. Al tratarla, 1 en 1d12 deja cicatriz.', tags: '[Cura: Media] [Cicatriz: 1d12]' },
        { range: [14, 16], name: 'Quemadura corrosiva menor', text: 'Corrosión leve y vulnerable al daño cortante y perforante. Al tratarla, 1 en 1d6 deja cicatriz.', tags: '[Cura: Media] [Cicatriz: 1d6]' },
        { range: [11, 13], name: 'Quemadura corrosiva media', text: 'Corrosión menor; para actuar, salvación de CON CD 10 o quedas incapacitado. Al tratarla, 1 en 1d8 deja cicatriz horrible. 1 en 1d10, desgaste 1.', tags: '[Cura: Media] [Cicatriz horrible: 1d8]' },
        { range: [8, 10], name: 'Quemadura corrosiva mayor', text: 'Corrosión media con CD 15. Al tratarla, 1 en 1d4 deja cicatriz horrible. 1 en 1d8, desgaste 2. 1 en 1d20, Ceguera.', tags: '[Cura: Grave] [Cicatriz horrible: 1d4]' },
        { range: [5, 7], name: 'Efecto sistémico menor', text: 'Corrosión mayor, 1 nivel de agotamiento y vulnerable al daño cortante y perforante. Al tratarla, 1 en 1d4 deja cicatriz horrible. 1 en 1d6, desgaste 2. 1 en 1d20, Ceguera.', tags: '[Cura: Grave] [Cicatriz horrible: 1d4] [Agotamiento: 1]' },
        { range: [2, 4], name: 'Efecto sistémico medio', text: 'Efecto sistémico menor; para lanzar hechizos, salvación de CON CD 15, y no puedes concentrarte. Cicatriz horrible segura. 1 en 1d4, desgaste 3. Quedas cegado 1d10 horas; 1 en 1d20, la ceguera es permanente.', tags: '[Cura: Crítica] [Cicatriz horrible: segura] [Agotamiento: 1] [Estados: cegado]' },
        { range: [1, 1], name: 'Efecto sistémico mayor', text: 'Desventaja en las salvaciones de muerte. Si te estabilizas: efecto sistémico medio y quedas apresado (restringido). Cicatriz horrible segura. 1 en 1d4, desgaste 4. Quedas cegado 2d10 horas; 1 en 1d10, la ceguera es permanente.', tags: '[Cura: Crítica] [Cicatriz horrible: segura] [Agotamiento: 1] [Estados: cegado, apresado]' }
      ]
    },
    piercing: {
      name: 'Perforante',
      notes: ['Ojo perdido: desventaja en Percepción con la vista; si es el ojo dominante, también en ataques a distancia. Cura Permanente.'],
      rows: [
        { range: [20, 20], name: 'Rasguño', text: 'Duele, sin más; una prueba de Medicina lo arregla. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.', tags: null },
        { range: [17, 19], name: 'Perforación leve', text: 'La herida te tira al moverte rápido: no puedes usar reacciones. Sin magia: Medicina CD 15 o 1d8 días de descanso.', tags: '[Cura: Leve]' },
        { range: [14, 16], name: 'Perforación menor', text: 'Usar una reacción te abre la herida y recibes 1d4 de daño; te cuesta mantener la concentración (CD 10). Al tratarla, 1 en 1d10 deja cicatriz.', tags: '[Cura: Media] [Cicatriz: 1d10]' },
        { range: [11, 13], name: 'Perforación media', text: 'Usar una acción adicional te hace 1d4 + tu bono de competencia de daño. Sin magia: kit de médico (Medicina CD 15) y 1d4 días. Al tratarla, 1 en 1d8 deja cicatriz.', tags: '[Cura: Media] [Cicatriz: 1d8]' },
        { range: [8, 10], name: 'Perforación mayor', text: 'Usar una acción adicional o atacar te hace 1d6 + la mitad de tu nivel de daño. Sin magia: kit de médico (Medicina CD 10) y 1d8 días. Al tratarla, 1 en 1d4 deja cicatriz.', tags: '[Cura: Media] [Cicatriz: 1d4]' },
        { range: [5, 7], name: 'Perforación grave', text: 'Al actuar en combate, salvación de CON CD 10 o quedas incapacitado; desventaja en pruebas de DES. Sin magia: dos usos del kit de médico (CD 15) y 1d6 días. Al tratarla, 1 en 1d6 deja cicatriz.', tags: '[Cura: Media] [Cicatriz: 1d6]' },
        { range: [2, 4], name: 'Perforación extenuante', text: 'Perforación grave con CD 15. Al moverte más de 20 pies, salvación de CON CD 10 o ganas 1 nivel de agotamiento. Sin magia: dos usos del kit (CD 15) y 1d10 días. Al tratarla, siempre deja cicatriz; 1 en 1d4 es horrible.', tags: '[Cura: Grave] [Cicatriz: segura] [Cicatriz horrible: 1d4]' },
        { range: [1, 1], name: 'Perforación letal', text: 'Desventaja en las salvaciones de muerte. Perforación extenuante. 1 en 1d4: la herida es en el rostro (cicatriz horrible y 1 en 1d4 pierdes un ojo); si no, 1 en 1d4 deja cicatriz horrible.', tags: '[Cura: Crítica] [Cicatriz horrible: 1d4]' }
      ]
    },
    bludgeoning: {
      name: 'Contundente / Fuerza',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Nariz rota', text: 'Duele, sin más; una prueba de Medicina la arregla. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.', tags: null },
        { range: [17, 19], name: 'Conmoción menor', text: 'Aturdimiento leve: desventaja en pruebas de INT y para mantener la concentración (CD 10). Sin magia: kit de médico (Medicina CD 15) o 1d4 días.', tags: '[Cura: Leve]' },
        { range: [14, 16], name: 'Conmoción mayor', text: 'Desventaja en pruebas de INT y SAB y en salvaciones para mantener la concentración (CD 15). Sin magia: kit de médico (Medicina CD 15) o 2d4 días.', tags: '[Cura: Media]' },
        { range: [11, 13], name: 'Brazo roto', text: 'No puedes usar objetos a dos manos y solo sostienes uno. Sin magia: kit de médico (Medicina CD 10) y 2d10 días; durante esa curación, 1 en 1d20 hay que amputar (Cura Permanente, o Regenerar/Sanar).', tags: '[Cura: Media]' },
        { range: [8, 10], name: 'Pierna rota', text: 'Al moverte más de la mitad de tu velocidad sin ayuda, salvación de DES CD 15 con desventaja o caes propenso (CD 10 si te la entablillan con kit). Sin magia: kit de médico (Medicina CD 10) y 2d10 días; 1 en 1d20 hay que amputar.', tags: '[Cura: Media]' },
        { range: [5, 7], name: 'Costillas rotas', text: 'Desventaja en pruebas y salvaciones de FUE. Al atacar, salvación de CON CD 10; si fallas, pierdes la acción y recibes 1d4 + tu bono de competencia de daño. Sin magia: dos usos del kit (CD 15) y 2d10 días.', tags: '[Cura: Grave]' },
        { range: [2, 4], name: 'Daños internos', text: 'Costillas rotas con CD 15; si fallas, recibes 1d6 + tu bono de competencia y pierdes la reacción ese turno. Sin magia: tres usos del kit (CD 15) y 3d10 días.', tags: '[Cura: Crítica]' },
        { range: [1, 1], name: 'Conmoción cerebral grave', text: 'El golpe sacudió tu cerebro. Desventaja en la salvación de muerte. Ya estable: desventaja en pruebas de INT, SAB y CAR, fallo automático en salvaciones de INT y SAB, y si recibes daño contundente, de fuerza o psíquico quedas aturdido hasta el final de tu siguiente turno.', tags: '[Cura: Crítica]' }
      ]
    },
    slashing: {
      name: 'Cortante',
      notes: [],
      rows: [
        { range: [20, 20], name: 'Rasguño', text: 'Duele, sin más; una prueba de Medicina lo arregla. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.', tags: null },
        { range: [17, 19], name: 'Corte leve', text: 'Usar Correr te abre el corte: 1d4 de daño. Sin magia: Medicina CD 15 o 1d8 días.', tags: '[Cura: Leve]' },
        { range: [14, 16], name: 'Corte menor', text: 'Usar una reacción o hacer una prueba de DES te hace 1d4 de daño; te cuesta mantener la concentración (CD 10). Sin magia: kit de médico (CD 15) y 1d4 horas. Al tratarlo, 1 en 1d10 deja cicatriz.', tags: '[Cura: Media] [Cicatriz: 1d10]' },
        { range: [11, 13], name: 'Corte medio', text: 'Usar una acción adicional o hacer una prueba de DES te hace 1d4 + tu bono de competencia de daño. Sin magia: kit (CD 15) y 2d4 horas. Al tratarlo, 1 en 1d4 deja cicatriz. Excepción: el hechizo que lo quite no cura PG.', tags: '[Cura: Leve] [Cicatriz: 1d4]' },
        { range: [8, 10], name: 'Corte mayor', text: 'Al actuar en combate, salvación de CON CD 10 o quedas incapacitado; desventaja en pruebas de DES y hacerlas te causa 1d4. Sin magia: kit (CD 15) y 1d4 días. Al tratarlo, 1 en 1d20 deja cicatriz horrible. Excepción: el hechizo no cura PG.', tags: '[Cura: Media] [Cicatriz horrible: 1d20]' },
        { range: [5, 7], name: 'Corte grave', text: 'Corte mayor con CD 15. Riesgo de miembro (1 en 1d20). Sin magia: dos usos del kit (CD 15) y 1d10 días. Al tratarlo, 1 en 1d12 cicatriz horrible. Excepción: el hechizo no cura PG.', tags: '[Cura: Grave] [Miembro: 1d20] [Cicatriz horrible: 1d12]' },
        { range: [2, 4], name: 'Corte profundo', text: 'Corte grave; al moverte más de 20 pies, salvación de CON CD 15 o caes propenso. Riesgo de miembro (1 en 1d10). Sin magia: tres usos del kit (CD 15) y 2d10 días. Al tratarlo, 1 en 1d8 cicatriz horrible. Excepción: el hechizo no cura PG.', tags: '[Cura: Crítica] [Miembro: 1d10] [Cicatriz horrible: 1d8]' },
        { range: [1, 1], name: 'Corte letal', text: 'Desventaja en la salvación de muerte. Corte profundo con CD 20. Riesgo de miembro (1 en 1d4). Al tratarlo, cicatriz horrible segura.', tags: '[Cura: Crítica] [Miembro: 1d4] [Cicatriz horrible: segura]' }
      ]
    }
  },
  phobias: {
    name: 'Fobias',
    formula: '1d20',
    rows: [
      { range: [1, 1], name: 'Hemofobia', text: 'Teme a: La sangre' },
      { range: [2, 2], name: 'Necrofobia', text: 'Teme a: Los cadáveres y los no muertos' },
      { range: [3, 3], name: 'Nictofobia', text: 'Teme a: La oscuridad' },
      { range: [4, 4], name: 'Pirofobia', text: 'Teme a: El fuego' },
      { range: [5, 5], name: 'Acrofobia', text: 'Teme a: Las alturas' },
      { range: [6, 6], name: 'Aracnofobia', text: 'Teme a: Las arañas e insectos grandes' },
      { range: [7, 7], name: 'Claustrofobia', text: 'Teme a: Los espacios cerrados' },
      { range: [8, 8], name: 'Talasofobia', text: 'Teme a: El agua profunda y el mar' },
      { range: [9, 9], name: 'Eisoptrofobia', text: 'Teme a: Los espejos y los reflejos' },
      { range: [10, 10], name: 'Xenofobia', text: 'Teme a: Los extraños y otras razas' },
      { range: [11, 11], name: 'Belonefobia', text: 'Teme a: Las agujas y las inyecciones de maná' },
      { range: [12, 12], name: 'Fobia a las Fugas', text: 'Teme a: Perder el maná propio (Fugas de Maná)' },
      { range: [13, 13], name: 'Hemofagofobia', text: 'Teme a: Los vampiros y ser mordido' },
      { range: [14, 14], name: 'Draconofobia', text: 'Teme a: Los dragones y las criaturas escamosas grandes' },
      { range: [15, 15], name: 'Teratofobia', text: 'Teme a: Las aberraciones y criaturas deformes' },
      { range: [16, 16], name: 'Demonofobia', text: 'Teme a: Los demonios, pactos y símbolos infernales' },
      { range: [17, 17], name: 'Feyfobia', text: 'Teme a: Las hadas y los bosques encantados' },
      { range: [18, 18], name: 'Tanatofobia', text: 'Teme a: Morir sin reencarnar (romper el Ciclo)' },
      { range: [19, 19], name: 'Algofobia', text: 'Teme a: El dolor' },
      { range: [20, 20], name: 'Monofobia', text: 'Teme a: Quedarse solo' }
    ]
  },
  manias: {
    name: 'Manías',
    formula: '1d20',
    rows: [
      { range: [1, 1], name: 'Cleptomanía', text: 'Compulsión: Robar objetos pequeños' },
      { range: [2, 2], name: 'Bibliomanía', text: 'Compulsión: Coleccionar y leer libros y pergaminos' },
      { range: [3, 3], name: 'Nosomanía', text: 'Compulsión: Creer que está enfermo o maldito' },
      { range: [4, 4], name: 'Ablutomanía', text: 'Compulsión: Lavarse una y otra vez' },
      { range: [5, 5], name: 'Aritmomanía', text: 'Compulsión: Contar cosas (pasos, monedas, enemigos)' },
      { range: [6, 6], name: 'Agatomanía', text: 'Compulsión: Ser bueno de forma exagerada e imprudente' },
      { range: [7, 7], name: 'Dicemanía', text: 'Compulsión: Apostar y jugar a los dados' },
      { range: [8, 8], name: 'Geliomanía', text: 'Compulsión: Reírse en momentos inoportunos' },
      { range: [9, 9], name: 'Clazomanía', text: 'Compulsión: Gritar sin control' },
      { range: [10, 10], name: 'Pseudomanía', text: 'Compulsión: Mentir sin motivo' },
      { range: [11, 11], name: 'Amenomanía', text: 'Compulsión: Optimismo delirante, niega el peligro' },
      { range: [12, 12], name: 'Algomanía', text: 'Compulsión: Buscar el dolor propio' },
      { range: [13, 13], name: 'Onomatomanía', text: 'Compulsión: Repetir una palabra o un nombre' },
      { range: [14, 14], name: 'Hipomanía', text: 'Compulsión: No poder estar quieto ni callado' },
      { range: [15, 15], name: 'Manía del maná', text: 'Compulsión: Buscar maná (inyecciones, Excitadores)' },
      { range: [16, 16], name: 'Manía de la Ceniza', text: 'Compulsión: Buscar Inhibidores para no sentir' },
      { range: [17, 17], name: 'Hagiomanía', text: 'Compulsión: Rezar y buscar señales de los dioses' },
      { range: [18, 18], name: 'Doromanía', text: 'Compulsión: Regalar sus cosas' },
      { range: [19, 19], name: 'Paranoia', text: 'Compulsión: Creer que todos conspiran contra él' },
      { range: [20, 20], name: 'Tricotilomanía', text: 'Compulsión: Arrancarse el pelo o las escamas' }
    ]
  },
  episodes: {
    name: 'Episodios de locura',
    formula: '1d20',
    rows: [
      { range: [1, 1], name: 'Pánico', text: 'Huye de la fuente del horror a toda velocidad (usa Correr).' },
      { range: [2, 2], name: 'Parálisis', text: 'Queda incapacitado.', tags: '[Estados: incapacitado]' },
      { range: [3, 3], name: 'Paranoia', text: 'Cree que un aliado es enemigo: desventaja en Perspicacia y rechaza su ayuda.' },
      { range: [4, 4], name: 'Llanto incontrolable', text: 'Desventaja en pruebas de CAR.' },
      { range: [5, 5], name: 'Risa histérica', text: 'No puede callar: desventaja en Sigilo.' },
      { range: [6, 6], name: 'Fijación', text: 'Obsesionado con un objeto o persona: gasta su acción acercándose o vigilándolo.' },
      { range: [7, 7], name: 'Furia', text: 'Ataca a lo más cercano.' },
      { range: [8, 8], name: 'Voces', text: 'Desventaja en concentración y Percepción.' },
      { range: [9, 9], name: 'Apatía', text: 'No actúa: sin acción ni reacción; solo se mueve si lo empujan.' },
      { range: [10, 10], name: 'Amnesia momentánea', text: 'Temporal: olvida lo ocurrido durante el episodio. Indefinido: olvida lo ocurrido en la última hora.' },
      { range: [11, 11], name: 'Mutismo', text: 'No puede hablar ni lanzar hechizos con componente verbal.' },
      { range: [12, 12], name: 'Temblores', text: 'Desventaja en ataques y pruebas de DES.' },
      { range: [13, 13], name: 'Náuseas', text: 'Vomita: incapacitado 1 ronda y envenenado mientras dure el episodio.', tags: '[Estados: envenenado]' },
      { range: [14, 14], name: 'Insomnio', text: 'Temporal: pierde su próximo descanso largo. Indefinido: sin descanso corto ni largo mientras dure.' },
      { range: [15, 15], name: 'Negación', text: 'Finge que nada pasó: no ataca ni se enfrenta a la fuente del horror.' },
      { range: [16, 16], name: 'Delirio de grandeza', text: 'Cree que puede con todo: no se retira ni acepta retirada.' },
      { range: [17, 17], name: 'Alucinación', text: 'Ve enemigos que no están: gasta su acción atacándolos.' },
      { range: [18, 18], name: 'Compulsión', text: 'Repite un gesto (contar, rezar): pierde su acción adicional.' },
      { range: [19, 19], name: 'Acto impulsivo', text: 'El DM decide un acto temerario del personaje.' },
      { range: [20, 20], name: 'Colapso', text: 'Cae propenso e inconsciente 1d4 rondas.', tags: '[Estados: propenso, inconsciente]' }
    ]
  },
  zone: {
    name: 'Zona del cuerpo',
    formula: '1d6',
    rows: [
      { range: [1, 2], name: 'Cabeza', text: '[Tabla: head]' },
      { range: [3, 4], name: 'Brazo', text: 'Herido: desventaja en ataques y pruebas con ese brazo. | Perdido: sin objetos a dos manos ni arma + escudo; los hechizos somáticos necesitan la otra mano libre. | Cicatriz horrible: desventaja en Juego de manos y herramientas finas con esa mano.' },
      { range: [5, 6], name: 'Pierna', text: 'Herido: velocidad −10 pies. | Perdido: velocidad a la mitad y sin Correr; al moverte más de la mitad, salvación de DES CD 15 o caes propenso (con muleta o prótesis: solo −10 pies). | Cicatriz horrible: desventaja en Acrobacias y Sigilo.' }
    ]
  },
  head: {
    name: 'Cabeza',
    formula: '1d4',
    rows: [
      { range: [1, 1], name: 'Ojo', text: 'Herido: desventaja en Percepción con la vista. | Perdido: lo anterior; si es el dominante, desventaja en ataques a distancia. | Cicatriz horrible: ventaja en Intimidación; desventaja en Persuasión y Engaño; y desventaja en Percepción con la vista.' },
      { range: [2, 2], name: 'Oreja', text: 'Herido: desventaja en Percepción con el oído. | Perdido: lo anterior y desventaja en salvaciones contra efectos de sonido. | Cicatriz horrible: ventaja en Intimidación; desventaja en Persuasión y Engaño; y desventaja en Percepción con el oído.' },
      { range: [3, 3], name: 'Mandíbula', text: 'Herido: hechizos con componente verbal piden salvación de CON CD 10. | Perdido: lo mismo con CD 15. | Cicatriz horrible: ventaja en Intimidación; desventaja en Persuasión y Engaño; y los hechizos verbales piden salvación de CON CD 10.' },
      { range: [4, 4], name: 'Rostro', text: 'Herido: sin efecto. | Perdido: cicatriz horrible en el rostro. | Cicatriz horrible: ventaja en Intimidación; desventaja en Persuasión y Engaño.' }
    ]
  }
};

export const DATA = DATA_EN;
export const DATA_BY_LANG = { en: DATA_EN, es: DATA_ES };
export const getDefaultData = lang => DATA_BY_LANG[lang === 'es' ? 'es' : 'en'];
