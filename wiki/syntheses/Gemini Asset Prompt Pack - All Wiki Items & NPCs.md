---
title: "Gemini Asset Prompt Pack - All Wiki Items & NPCs"
type: "synthesis"
category: "LLM Wiki"
status: "Active"
created: "2026-12-16"
updated: "2026-12-16"
sources:
  - "engine-data/world_database.json"
tags:
  - llm-wiki
  - gemini-prompts
  - art-pipeline
  - khor-vael
---

# Gemini Asset Prompt Pack — All Registered Khor-Vael Wiki Items & NPCs

> [!abstract] Ringkasan Cakupan Aset
> Dari total seluruh entri di `engine-data/world_database.json`:
> - **Sudah Punya PNG Transparan (100%):** 28 Metals (`metals/`), 25 Base Blueprint Forms (`forms/`), 8 Flux & Catalysts (`flux/`), 15 Organic Materials (`organics/`), 12 Power Cores (`cores/`), 10 Runes (`runes/`), 5 Affinity Stones + 4 Supplies (`stones/`), 2 Quench Vessels (`quench/`), 8 Zone Landmark Icons (`zones/`).
> - **Siap Digenerate via 5 Lembar Sprite Sheet di bawah (52 Entri Kanon Wiki):**
>   - **23 Senjata Legendaris / Kanon** (`02-Weapons/Entries/`) → Sheet A & B
>   - **22 Zirah, Gear & Perkakas Kanon** (`04-Armor-and-Gear/Entries/`) → Sheet C & D
>   - **7 NPC Pandai Besi Legendaris** (`10-World-and-NPCs/Legendary-NPCs/`) → Sheet E

---

## Langkah 0: Konteks Gaya Global (Tempel di Awal Chat Gemini)
Lampirkan 1 gambar referensi dari `forge-simulator/public/assets/forms/katana.png` atau `forge-simulator/public/assets/cores/dragon-stone.png` agar gaya lukisan, kontras gelap, dan kilau metaliknya 100% seragam dengan game Khor-Vael.

```text
You are the Lead Item & Character Illustrator for "Khor-Vael", a dark-fantasy blacksmithing RPG.
Match the EXACT 2D hand-painted AAA dark-fantasy RPG item art style (Path of Exile / Diablo / Baldur's Gate 3 / Hades) of the attached reference:
- Crisp hand-painted brushwork, tactile dark metals, antique bronze, glowing arcane runes, dramatic specular rim highlights.
- STRICT GRID RULES FOR ITEM SHEETS (A–D): Exact 4 columns x 3 rows grid on a PURE SOLID PITCH-BLACK (#000000) background with wide uniform spacing between items. ZERO borders, ZERO frames, ZERO boxes, ZERO pedestals, ZERO text, ZERO numbers, ZERO grid lines! Pure floating isolated painted objects.
Confirm you understand and wait for each sprite sheet prompt.
```

---

## Sheet A — 12 Canonical Wiki Weapons (Part 1: #1–#12)
> Output setelah di-slice: `public/assets/wiki-weapons/<id>.png`

```text
Generate a clean 4-column by 3-row (4x3) sprite sheet of 12 dark-fantasy RPG weapons on a PURE SOLID PITCH-BLACK (#000000) background with wide spacing, NO frames, NO boxes, NO pedestals, NO text, NO grid lines.

Exact 12 weapons left-to-right, top-to-bottom:
Row 1:
1. Aethel-Null, The Quiet End (Godly): slender matte pitch-black voidsteel longsword edged with eerie silver-violet null-energy cracks and a stark minimal crossguard.
2. Aether-Rail Cannon (Legendary): sleek twin-barrel dark titanium & antique brass arcane railgun cannon crackling with glowing cyan aether coils along the rails.
3. Bunker-Buster Piledriver (Epic): massive gauntlet-mounted industrial tungsten siege piston piledriver glowing with molten orange Dragon Stone furnace vents.
4. Calamity Censer-Flail (Legendary): heavy chained dark iron war-censer flail whose spiked cage holds a blazing toxic-crimson Calamity Ore core trailing embers.

Row 2:
5. Clockwork Prosthetic Arm Valkyrie (Epic): intricate articulated titanium-and-brass mechanical prosthetic warrior arm with fine exposed clockwork gears and glowing cyan joints.
6. Crescent Moon-Chakram (Epic): sleek twin-bladed silver-and-mythril crescent moon chakram ring gleaming with pale lunar blue arcane sheen.
7. Eclipse Twin-Sabers (Legendary): crossed pair of curved scimitar sabers — one blade glowing fiery magma orange-red, the other glowing icy glacial frost-blue.
8. Frostbite Katana Yukikaze (Epic): slender curved ice-blue frosted steel katana radiating delicate cold silver mist and frost crystals along its hamon edge.

Row 3:
9. Gilded Militia-Blade (Normal): practical forged steel arming sword with a finely hammered antique gold-inlaid crossguard and dark leather-wrapped grip.
10. Nebula-Weave Razor Cloak (Mythos): flowing liquid-metal dark war cloak shimmering with deep galaxy purple, starry gold dust, and razor-sharp metallic hem edges.
11. Neutronium Maul World-Sinker (Mythos): colossal dark gravity-warped war maul whose dense black-star head is ringed by glowing cyan Aetherium anti-gravity halos.
12. Orbiting Coffin Gravedigger (Legendary): heavy ornate blackened Adamantite war coffin bound in iron chains with a glowing violet Gravity Node crystal embedded in its lid.
```

---

## Sheet B — 11 Canonical Wiki Weapons (Part 2: #13–#23) + 1 Masterwork Emblem
> Output setelah di-slice: `public/assets/wiki-weapons/<id>.png`

```text
Generate a clean 4-column by 3-row (4x3) sprite sheet of 12 dark-fantasy RPG weapons/relics on a PURE SOLID PITCH-BLACK (#000000) background with wide spacing, NO frames, NO boxes, NO pedestals, NO text, NO grid lines.

Exact 12 items left-to-right, top-to-bottom:
Row 1:
1. Primordial-Forged Claymore Genesis (Cosmic): breathtaking colossal cosmic claymore forged from iridescent starlight metal with radiant molten-gold creation runes and celestial cyan aura.
2. Resonance Violin Shatterstring (Rare): ornate slender Mythril metal combat violin paired with a razor-edged silver-bladed bow glowing with subtle turquoise acoustic waves.
3. Ripper Gear-Cleaver (Rare): brutal heavy iron war cleaver fitted with a rotating jagged chainsaw-gear edge powered by a glowing brass Aether Turbine at the hilt.
4. Sanguine Spine-Whip (Mythos): segmented crimson-and-black bone-steel whip-sword with jagged crimson bloodstone vertebrae glowing with dark red energy.

Row 2:
5. Siege-Breaker Arbalest (Rare): heavy reinforced steel & dark iron siege crossbow fitted with a coiled brass Kinetic Spring torsion winch and heavy armor-piercing bolt.
6. Solar-Flare Sling (Mythos): minimalist braided radiant golden Solarite battle sling cradling a blazing miniature white-gold sun-ember stone.
7. Storm-Caller Pike (Rare): long slender titanium war pike wrapped in copper lightning coils with a gleaming silver spearhead crackling with bright electric blue arcs.
8. Switch-Glaive Pendulum (Epic): mechanical hinged transforming dark-steel glaive-scythe with antique brass spring-lock pivot and curved wicked blade.

Row 3:
9. Tailor's Giant Shears Fate-Cut (Epic): colossal ornate two-meter twin-bladed tailor's war shears — one blade blazing crimson fire-steel, the other icy frost-silver, joined by a golden pivot bolt.
10. Tuning-Fork Lance Silent Bell (Godly): monumental twin-pronged resonant silver-gold tuning-fork cavalry lance humming with pure golden-white soundwave rings.
11. Wind-Singer Recurve (Normal): graceful lightweight brushed-titanium recurve hunter bow strung with taut luminous sinew and feathered arrow accents.
12. Kintsugi Masterwork Seal (Bonus): cracked dark obsidian blacksmith's crest mended with radiant molten liquid-gold kintsugi veins.
```

---

## Sheet C — 12 Canonical Wiki Armor & Gear (Part 1: #1–#12)
> Output setelah di-slice: `public/assets/wiki-gear/<id>.png`

```text
Generate a clean 4-column by 3-row (4x3) sprite sheet of 12 dark-fantasy RPG armor pieces, shields, and artisan tools on a PURE SOLID PITCH-BLACK (#000000) background with wide spacing, NO frames, NO boxes, NO pedestals, NO text, NO grid lines.

Exact 12 items left-to-right, top-to-bottom:
Row 1:
1. Aegis of the Fallen Star (Legendary): majestic kite tower shield faced with starry midnight-blue Starlight Steel and ribbed with dark Meteoric Iron star-rays.
2. Aether-Lens Monocle (Rare): refined antique silver & starlight-steel artisan monocle fitted with a faceted starry indigo Astral Crystal lens and fine chain.
3. Atlas Gravity-Belt (Mythos): heavy titanium & brass utility belt featuring a glowing cyan Aetherium crystal buckle and compact floating Gravity Node core.
4. Blood-Oath Plate (Epic): menacing dark crimson-and-black heavy plate breastplate veined with pulsing red organic ridges and a glowing crimson heart core in the chest.

Row 2:
5. Calamity-Diver Suit (Epic): sealed heavy Iridium deep-expedition diving cuirass & brass-grilled helmet with glowing orange-blue dual thermal regulator tubes.
6. Calamity-Flask (Epic): reinforced riveted dark Iridium alchemical throwing flask sealed with brass clamps, glowing with volatile crimson-amber Calamity powder inside.
7. Chrono-Pocket Astrolabe (Cosmic): breathtaking ornate golden-and-chronosteel celestial pocket astrolabe with hovering concentric glowing blue-gold time rings.
8. Copper-Coil Brigandine (Normal): rugged dark leather armor vest riveted with iron plates and stitched with bright spiral copper grounding coils.

Row 3:
9. Dimensional Containment Tongs (Epic): long heavy double-insulated Iridium master-smith forge tongs glowing faintly at the jaw tips with violet-cyan stasis bands.
10. Gale-Runner Hauberk (Rare): sleek shimmering silvery Mythril fine chainmail hauberk accented with lightweight sculpted titanium pauldrons.
11. Grandmaster's Tuning-Hammer (Rare): masterwork dark iron blacksmith hammer encased in a polished silvery Mythril resonance sleeve with carved ironwood handle.
12. Gravity-Caltrops (Epic): neat cluster of four sharp heavy dark-tungsten tetrahedral caltrops studded with tiny glowing cyan Aetherium shards at their bases.
```

---

## Sheet D — 10 Canonical Wiki Armor & Gear (Part 2: #13–#22) + 2 Workshop Relics
> Output setelah di-slice: `public/assets/wiki-gear/<id>.png`

```text
Generate a clean 4-column by 3-row (4x3) sprite sheet of 12 dark-fantasy RPG armor pieces, rings, and mechanical gear on a PURE SOLID PITCH-BLACK (#000000) background with wide spacing, NO frames, NO boxes, NO pedestals, NO text, NO grid lines.

Exact 12 items left-to-right, top-to-bottom:
Row 1:
1. Juggernaut-Plate Colossus (Mythos): hulking fortress-like Adamantite & Tungsten siege juggernaut cuirass reinforced with glowing brass steam-piston shoulders.
2. Null-Ward Grimoire Shield (Legendary): arcane rectangular shield shaped like a heavy pitch-black Voidsteel spellbook bound in gleaming silver seals and chains.
3. Orbital Guard-Plates Halo (Legendary): five floating hexagonal Meteoric Iron shield plates inlaid with glowing cyan Aetherium arranged in a hovering defensive halo ring.
4. Phase-Shift Mantle (Mythos): ethereal pale silver-bronze armored shoulder mantle and short cloak whose edges shimmer with translucent ghostly phase-afterimages.

Row 2:
5. Portable Forge-Cube (Mythos): intricate palm-sized mechanical Adamantite & golden Orichalcum puzzle cube glowing fiercely through its seams with molten Dragon Stone fire.
6. Purifier's Silver Signet (Rare): gleaming pure white-silver signet ring engraved with a crisp radiant purification crest.
7. Resonance Signet Harmony (Legendary): glowing imperial gold-and-copper Orichalcum signet ring cradling a twin-colored fire-and-ice Dual Polarity gemstone.
8. Rune-Tipped Adamantite Drill (Legendary): heavy rotary mining drill with a glowing cyan Aether Turbine engine, lightweight titanium frame, and dark spiral Adamantite drill bit.

Row 3:
9. Star-Forge Exoskeleton (Mythos): heroic silver-and-gold articulated workshop & combat exoskeleton back-rig powered by twin glowing cyan Aether Turbines.
10. Whispering Umbrella Monsoon (Epic): sleek aristocratic silver-grey armored steel parasol umbrella with a concealed needle-sharp lance tip and wind-etched ribs.
11. Obsidian Master Anvil (Bonus): ornate rune-carved dark obsidian-and-gold grandmaster blacksmith anvil glowing with molten gold seams.
12. Khor-Vael Guild Charter Crest (Bonus): weathered antique bronze and gold guild medallion featuring crossed forging hammers and an eight-point star.
```

---

## Sheet E — 7 Legendary Blacksmith NPCs (Breakthrough Trials & Lore)
> Output setelah di-slice: `public/assets/npcs/<id>.png`
> *(Gunakan background **PUTIH POLOS `#FFFFFF`** agar jubah gelap NPC tidak ikut terpotong saat slicing!)*

```text
Generate a clean 4-column by 2-row (4x2) sprite sheet of 8 dark-fantasy RPG character bust portraits (chest-up, facing slightly 3/4) on a PURE SOLID FLAT WHITE (#FFFFFF) background, matching the hand-painted 2D RPG art style of Khor-Vael (Hades / Baldur's Gate 3 / Path of Exile).
STRICT RULES: Wide uniform white spacing between portraits, ZERO borders, ZERO circular frames, ZERO pedestals, ZERO floor shadows, ZERO text!

Exact 8 portraits left-to-right, top-to-bottom:
Row 1:
1. Borin Anvil-Heart Kael (Grandmaster): weathered scarred human veteran smith with grey-streaked beard, heavy leather apron, warm stoic eyes, holding a golden-veined kintsugi hammer.
2. Lyraen of the Spire (Mythic-Smith): regal silver-haired Aethel-Born runesmith with glowing cyan leyline veins on face, antique gold rune monocle, dark cobalt artisan collar.
3. Magnar Iron-Lung (Mythic-Smith): massive volcanic Ferrok-Kin giant smith with dark cracked-basalt skin glowing amber, braided charcoal beard with copper rings, blackened iron pauldrons.
4. Nerissa of the Atoll (Mythic-Smith): poised deep-sea Pelagian master smith with iridescent teal-blue scaled cheeks, finned ears, dark wet hair braided with pearls and patina-bronze ornaments.

Row 2:
5. Unit-00 The Clockwork Heretic (Grandmaster): eerie brilliant ancient Kineti-Construct automaton with sculpted antique brass face, glowing amber optical lenses, exposed clockwork collar gears.
6. Vaelen The Fractured Null (Forge-Ascendant): enigmatic hooded Star-Scarred pariah smith with ashen skin cracked by glowing violet-and-gold astral veins and one luminous purple eye.
7. Valkor, The First Smith (Primordial Sovereign): awe-inspiring mythic primordial forge deity in dark charred obsidian mantle with a crown of living molten solar-gold embers and calm ancient eyes.
8. Traveling Black-Market Caravan Master (Bonus NPC): shrewd cloaked dark-fantasy smuggler merchant wearing brass goggles, holding a glowing lantern and velvet pouch of rare ingots.
```

---

## Cara Integrasi ke Game Setelah Generate
Begitu Anda selesai men-generate lembar **Sheet A, B, C, D, dan/atau E** di Gemini:
1. Unggah gambar-gambarnya langsung ke chat ini.
2. Saya akan memotong semuanya menjadi **PNG transparan tanpa frame** ke `public/assets/wiki-weapons/`, `public/assets/wiki-gear/`, dan `public/assets/npcs/`.
3. Saya akan menambahkan **Khor-Vael Compendium / Codex** atau langsung menyambungkannya ke **Weapon Reveal Showcase**, **Breakthrough Trials (7 NPC Legendaris)**, dan **Blueprint/Armory** sehingga seluruh item Wiki tampil hidup di dalam game!
