---
title: "Katalog 60 Item Unik Piramida (T1-T5) & Prompt Gemini"
type: "synthesis"
category: "LLM Wiki"
status: "Active"
created: "2026-12-16"
updated: "2026-12-16"
sources:
  - "engine-data/world_database.json"
  - "forge-simulator/src/data/uniqueItemsPyramid.ts"
tags:
  - llm-wiki
  - unique-items
  - pyramid-progression
  - gemini-prompts
  - khor-vael
---

# Katalog 60 Item Unik Khor-Vael — Skema Piramida (T1 → T5) & Prompt Gemini

> [!abstract] Filosofi Distribusi Piramida (60 Item Unik Baru)
> Semakin tinggi Tier tempaan, semakin langka, sulit, dan ikonik item uniknya. Total **60 item unik baru** (melengkapi 23 senjata & 22 gear kanon sebelumnya tanpa duplikat) disusun dalam **skema piramida 20 → 16 → 12 → 8 → 4** dan dipaketkan rapi ke dalam **5 lembar Sprite Sheet 4×3 (`Sheet P1` – `Sheet P5`)** agar cepat digenerate di Gemini.

```text
                ▲           Tier 5 — Singularity / Cosmic (4 Item  ·  6.7%)
              █████         Tier 4 — Grandmaster / Abyssal (8 Item  · 13.3%)
            █████████       Tier 3 — Master / Caldera      (12 Item · 20.0%)
          █████████████     Tier 2 — Journeyman / Rift     (16 Item · 26.7%)
        █████████████████   Tier 1 — Apprentice / Frontier (20 Item · 33.3%)
```

| Tier | Rank & Level | Jumlah Item | Rarity | Komposisi Kategori |
| :--- | :--- | :---: | :--- | :--- |
| **T1** | Apprentice (Lvl 1–15) | **20** | Normal – Uncommon | 10 Weapons · 6 Armor/Shields · 4 Tools/Gear |
| **T2** | Journeyman (Lvl 16–35) | **16** | Uncommon – Rare | 8 Weapons · 5 Armor/Shields · 3 Tools/Gear |
| **T3** | Master Artisan (Lvl 36–55) | **12** | Rare – Epic | 6 Weapons · 4 Armor/Shields · 2 Tools/Gear |
| **T4** | Grandmaster (Lvl 56–75) | **8** | Epic – Legendary | 4 Weapons · 2 Armor/Shields · 2 Tools/Gear |
| **T5** | Mythic / Ascendant (Lvl 76–100) | **4** | Mythos – Cosmic | 2 Weapons · 1 Armor · 1 Crown Relic |
| **TOTAL** | **T1 – T5** | **60** | **Normal → Cosmic** | **30 Weapons · 18 Armor/Shields · 12 Tools/Rings/Gear** |

---

## Langkah 0: Konteks Gaya Global (Tempel di Awal Chat Gemini)
Lampirkan 1 referensi visual dari `forge-simulator/public/assets/forms/katana.png` atau `forge-simulator/public/assets/forms/heavy-plate.png` agar gaya lukisan, siluet, dan kilau metalik seluruh 60 item konsisten 100% dengan Khor-Vael.

```text
You are the Lead Equipment Illustrator for "Khor-Vael", a dark-fantasy blacksmithing RPG.
Match the EXACT 2D hand-painted AAA dark-fantasy RPG item art style (Path of Exile / Diablo / Baldur's Gate 3) of the attached reference:
- Crisp hand-painted brushwork, tactile dark iron, hammered bronze, worn leather, glowing elemental veins, dramatic specular highlights.
- STRICT GRID RULES FOR EVERY SHEET (P1–P5):
  * Exact 4 columns x 3 rows (12 items) on a PURE SOLID PITCH-BLACK (#000000) background.
  * Wide, uniform pitch-black spacing between every item so nothing touches or overlaps.
  * ABSOLUTELY NO frames, NO boxes, NO borders, NO pedestals, NO text, NO numbers, NO grid lines! Pure floating isolated painted objects.
Confirm you understand and wait for Sheet P1 to P5.
```

---

## Sheet P1 — Tier 1 Apprentice Base, Part 1 (Item #1–#12)
> **Tier 1 (Normal / Uncommon):** Tampilan fungsional, jujur, besi/tembaga/kulit kasar, tanpa aura magis berlebihan.

```text
Generate a clean 4-column by 3-row (4x3) sprite sheet of 12 Tier-1 Apprentice dark-fantasy blacksmith weapons and shields on a PURE SOLID PITCH-BLACK (#000000) background with wide spacing, NO frames, NO boxes, NO pedestals, NO text, NO grid lines. Keep styling grounded, rugged, hammered frontier iron, copper, and dark leather (NO over-the-top magic aura).

Exact 12 items left-to-right, top-to-bottom:
Row 1:
1. Copper-Spark Stiletto (T1 Dagger): slender forged iron parrying dagger inlaid with a thin hammered copper center fuller and dark ironwood hilt.
2. Ferrum Trench-Knife (T1 Dagger): rugged dark iron knuckle-guard utility trench knife with rough boar-leather wrapped grip.
3. Hearthguard Cleaver (T1 Hatchet): broad bearded frontier forging hatchet with forged iron head, soot marks, and sturdy ironwood handle.
4. Storm-Copper Tomahawk (T1 Hatchet): sleek throwing tomahawk with hammered reddish-copper blade edge bound with twine to a dark shaft.

Row 2:
5. Watchman's Shortsword (T1 Shortsword): practical frontier iron shortsword with simple brass disc pommel and brown leather grip.
6. Silvered Fang Gladius (T1 Shortsword): narrow bright silver-edged leaf-blade gladius with dark iron guard and wood handle.
7. Gilded Squire-Blade (T1 Longsword): clean forged iron arming longsword accented with a subtle hammered gold-inlaid crossguard.
8. Miner's Boar-Spear (T1 Spear): sturdy ironwood-shafted lugged iron boar-spear with dark leather grip wrap below the head.

Row 3:
9. Cobble-Crusher Mace (T1 Warhammer): six-flanged heavy dark forged iron mace with studded ironwood haft.
10. Apprentice Slag-Breaker (T1 Warhammer): heavy square-faced forge-yard maul with copper collar bands and soot-darkened iron head.
11. Riveted Iron Buckler (T1 Shield): compact round bossed dark-iron parrying buckler lined with steel rivets along the rim.
12. Copper-Rimmed Targe (T1 Shield): round dark ironwood wooden targe reinforced with hammered reddish-copper straps and center boss.
```

---

## Sheet P2 — Tier 1 Part 2 (#13–#20) + Tier 2 Journeyman Part 1 (#21–#24)
> **Transisi T1 → T2:** 8 item T1 terakhir (perisai, zirah kulit/rantai, perkakas, cincin, lentera) + 4 senjata T2 pertama (Dark Iron, Bloodstone, Froststeel, Meteoric Iron).

```text
Generate a clean 4-column by 3-row (4x3) sprite sheet of 12 dark-fantasy RPG armor, tools, rings, and early Tier-2 weapons on a PURE SOLID PITCH-BLACK (#000000) background with wide spacing, NO frames, NO boxes, NO pedestals, NO text, NO grid lines.

Exact 12 items left-to-right, top-to-bottom:
Row 1 (Tier 1 Armor & Shields):
1. Ferrum Heater Shield (T1 Shield): classic kite-shaped forged iron shield embossed with a hammered anvil-chevron crest.
2. Boarhide Smith-Jerkin (T1 Armor): thick rugged dark-brown dire-boar leather jerkin with riveted iron shoulder studs and heavy belt buckles.
3. Iron-Ring Byrnie (T1 Armor): short-sleeved dark riveted iron chainmail shirt draped naturally with leather collar trim.
4. Copper-Plate Gauntlets (T1 Armor): pair of sturdy dark leather sparring gauntlets reinforced with hammered copper knuckle and wrist plates.

Row 2 (Tier 1 Tools & Gear):
5. Vein-Seeker Pick (T1 Tool): balanced twin-pronged iron mining pickaxe with a copper resonance collar band on its ironwood shaft.
6. Soot-Tempered Tongs (T1 Tool): long dark oil-quenched iron wolf-jaw blacksmith forging tongs with subtle metallic sheen.
7. Copper Grounding Band (T1 Ring): handcrafted twisted reddish-copper wire ring with a tiny hammered lightning stamp.
8. Hearth-Ember Lantern (T1 Gear): rugged caged antique brass-and-iron mining lantern glowing with a warm steady orange flame inside.

Row 3 (Tier 2 Journeyman Weapons):
9. Dark-Iron Misericorde (T2 Dagger): razor-thin blackened dark-iron armor-piercing stiletto wrapped in silvery-shadow spider-silk.
10. Bloodstone Kukri (T2 Dagger): inward-curved dark crimson-veined bloodstone iron kukri with dark brass bolster and faint red glint.
11. Froststeel Tanto (T2 Shortsword): short crisp frost-blue steel tanto dagger with pale icy sheen and frosted silver-wood hilt.
12. Meteoric Bastard Sword (T2 Longsword): finely balanced hand-and-a-half sword forged from rippled dark star-pitted meteoric iron with wyvern-sinew wrap.
```

---

## Sheet P3 — Tier 2 Journeyman Layer, Part 2 (Item #25–#36)
> **Tier 2 (Rare):** Material mulai eksotis — Mythril berkilau biru-perak, Tungsten super berat, Froststeel es, Titanium ringan, dan Dark Iron pekat.

```text
Generate a clean 4-column by 3-row (4x3) sprite sheet of 12 Tier-2 Journeyman dark-fantasy weapons, armor, shields, and expedition tools on a PURE SOLID PITCH-BLACK (#000000) background with wide spacing, NO frames, NO boxes, NO pedestals, NO text, NO grid lines.

Exact 12 items left-to-right, top-to-bottom:
Row 1 (Tier 2 Weapons):
1. Mythril Moon-Katana (T2 Katana): sleek featherlight shimmering silver-blue mythril katana wrapped with faint glowing cyan ley-silk cord.
2. Tungsten Halberd (T2 Spear): heavy dark-grey dense tungsten poleaxe halberd mounted on a charred ember-bark shaft.
3. Dark-Iron Executioner (T2 Greatsword): imposing wide square-tipped blackened dark-iron greatsword with riveted crossguard and crimson sinew wrap.
4. Titanium Wind-Chakram (T2 Exotic): razor-thin brushed titanium aerodynamic throwing ring inlaid with a pale emerald wind-crystal core.

Row 2 (Tier 2 Armor & Shields):
5. Froststeel Pavise (T2 Shield): tall rectangular froststeel tower pavise shield rimmed with delicate crystalline ice along its edges.
6. Dark-Iron Kite Ward (T2 Shield): heavy matte-black dark-iron kite shield reinforced with antique brass cross straps and bolts.
7. Spider-Silk Brigandine (T2 Armor): sleek dark shadow-silk armored coat reinforced with concealed brushed titanium overlapping plates.
8. Bloodstone Vambraces (T2 Armor): pair of heavy forged dark-iron bracers veined with glowing crimson bloodstone iron lines.

Row 3 (Tier 2 Helm, Tools & Gear):
9. Mythril Visored Sallet (T2 Armor): graceful shimmering silver-blue mythril gothic sallet helmet with fine rune-etched visor rim.
10. Basalt-Core Pickaxe (T2 Tool): heavy hexagonal dark-iron and titanium expedition pickaxe with scorched ember-bark handle.
11. Kinetic Caliper Gauntlet (T2 Gear): articulated antique brass-and-titanium smith's mechanical glove with tiny tension springs and caliper gauge.
12. Leyline Compass Signet (T2 Ring): bright silver-blue mythril signet ring set with a tiny glowing indigo astral crystal needle.
```

---

## Sheet P4 — Tier 3 Master Artisan / Caldera Layer (Item #37–#48)
> **Tier 3 (Rare / Epic):** Logam kaldera & mekanik elit — Magmaite membara, Orichalcum emas-perunggu, Adamantite gelap tak tergores, Iridium presisi, dan tulang naga purba.

```text
Generate a clean 4-column by 3-row (4x3) sprite sheet of 12 Tier-3 Master Artisan dark-fantasy caldera weapons, armor, shields, and master tools on a PURE SOLID PITCH-BLACK (#000000) background with wide spacing, NO frames, NO boxes, NO pedestals, NO text, NO grid lines. Rich volcanic bronze, glowing magmaite, obsidian adamantite, and polished iridium textures.

Exact 12 items left-to-right, top-to-bottom:
Row 1 (Tier 3 Weapons):
1. Magmaite Flamberge (T3 Greatsword): dramatic wave-bladed blackened volcanic greatsword glowing with bright molten orange magmaite fissures down the spine.
2. Orichalcum Sun-Halberd (T3 Spear): regal burnished golden-bronze orichalcum war halberd mounted on a carved ivory-charcoal dragonbone shaft.
3. Adamantite World-Cleaver (T3 Warhammer): massive unyielding dark hexagonal adamantite siege warhammer wrapped with ancient dragonbone handle bindings.
4. Iridium Clockwork Sabre (T3 Longsword): sleek mirror-silver iridium dueling sabre featuring a miniature spinning brass aether-turbine hilt guard.

Row 2 (Tier 3 Exotic Weapons & Shields):
5. Caldera Piston-Lance (T3 Exotic): industrial tungsten-and-magmaite pneumatic siege lance with coiled brass springs and superheated orange tip.
6. Dragonbone Greatbow (T3 Exotic): monumental curved ivory dragon-rib warbow tipped with gilded orichalcum horn caps and crimson wyvern-sinew string.
7. Basalt Caldera Aegis (T3 Shield): imposing hexagonal volcanic turtle-shell & adamantite tower shield veined with faint glowing orange heat-seams.
8. Orichalcum Centurion Plate (T3 Armor): heroic sculpted golden-bronze orichalcum breastplate engraved with blazing Ignis flame filigree.

Row 3 (Tier 3 Armor, Tools & Ring):
9. Iridium Hazard Mask (T3 Armor): heavy riveted dark-silver iridium foundry respirator helmet with glowing amber visor lenses and filtration canisters.
10. Adamantite Bulwark Greaves (T3 Armor): pair of massive angular fortress-grade dark adamantite armored leg greaves with bronze knee-locks.
11. Orichalcum Crucible Tongs (T3 Tool): ornate master-smith golden-bronze and iridium double-insulated heavy crucible tongs glowing faintly at the tips.
12. Ember-Heart Signet (T3 Ring): sculpted antique gold band cradling a cracked glowing molten-orange caldera magmaite jewel.
```

---

## Sheet P5 — Tier 4 Grandmaster (8 Item) + Tier 5 Singularity Apex (4 Item) (Item #49–#60)
> **Puncak Piramida (T4 Legendary & T5 Mythos/Godly/Cosmic):** Hanya 12 mahakarya tertinggi di seluruh benua Khor-Vael!

```text
Generate a clean 4-column by 3-row (4x3) sprite sheet of 12 endgame Legendary, Mythos, and Cosmic dark-fantasy RPG artifacts on a PURE SOLID PITCH-BLACK (#000000) background with wide spacing, NO frames, NO boxes, NO pedestals, NO text, NO grid lines. Breathtaking masterwork detail, luminous oceanic turquoise, crackling fulgurite gold, celestial starlight, blazing solarite, and cosmic void energy.

Exact 12 artifacts left-to-right, top-to-bottom:
Row 1 (Tier 4 Legendary Weapons):
1. Thalassite Trench-Trident (T4 Spear): ornate deep-sea translucent turquoise thalassite war trident inlaid with iridescent abyssal leviathan scales.
2. Fulgurite Arc-Rapier (T4 Longsword): slender midnight-silver starlight-steel rapier braided with glowing golden fulgurite glass veins crackling with bright arcs.
3. Starlight Astral Nodachi (T4 Katana): long sweeping midnight-indigo starlight-steel great-katana sparkling with tiny silver constellations and golden world-tree wood hilt.
4. Aetherium Resonance Maul (T4 Warhammer): colossal dark adamantite warhammer encircled by hovering luminous cyan aetherium crystal tuning rings.

Row 2 (Tier 4 Legendary Armor, Shield, Tool & Ring):
5. Leviathan Abyss-Cuirass (T4 Armor): majestic layered turquoise-and-indigo abyssal leviathan scale breastplate rimmed with luminescent thalassite ribs.
6. Glass-Spire Prism Buckler (T4 Shield): faceted translucent sapphire-cyan crystalline prism shield framed in silver starlight steel.
7. Storm-Glass Rune Engraver (T4 Tool): exquisite golden fulgurite-gold master runesmith chisel tipped with a faceted glowing indigo astral crystal point.
8. Star-Warden Astral Band (T4 Ring): shimmering midnight-silver starlight-steel ring woven with glowing sacred golden threads.

Row 3 (Tier 5 Mythos / Godly / Cosmic Apex Relics):
9. Solarite Dawnbreaker (T5 Mythos Greatsword): awe-inspiring radiant greatsword forged from living golden solarite, encircled by a blazing white-gold solar corona halo at the guard.
10. Chronosteel Time-Scythe (T5 Godly Exotic): breathtaking gilded chronosteel war-scythe with a floating glowing golden hourglass pivot and shimmering time-echo twin blade edge.
11. Voidsteel Eclipse Mantle (T5 Mythos Armor): terrifying pitch-black light-devouring voidsteel pauldrons and ragged starry nebulite cloak rimmed by eerie violet event-horizon fire.
12. Crown of the First Anvil (T5 Cosmic Relic): mythic primordial forge crown of dark floating neutronium spikes mended with radiant liquid-gold primordial veins and a tiny star-core jewel.
```

---

## Tabel Referensi Lengkap & Path File (`public/assets/uniques/`)
Seluruh 60 item di atas sudah didaftarkan secara terstruktur dalam kode game di `forge-simulator/src/data/uniqueItemsPyramid.ts`. Begitu Anda mengunggah gambar **Sheet P1 – P5** dari Gemini ke chat, setiap sel akan dipotong otomatis ke `public/assets/uniques/<id>.png` dan langsung siap ditampilkan di dalam game!
