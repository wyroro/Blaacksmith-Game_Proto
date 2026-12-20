---
title: "Wiki Operation Log"
category: "LLM Wiki Infrastructure"
type: "log"
status: "Active"
updated: "2026-12-14"
tags:
  - llm-wiki
  - log
  - chronicle
---

# Wiki Operation Log (`log.md`)

> [!info] Chronological Append-Only Chronicle
> Every **Ingest**, **Query** (when filed), **Lint**, and **Update** operation appends a new entry below. **Never rewrite or delete past entries.**
>
> Quick CLI query for the last 10 entries:
> - PowerShell: `Select-String -Path log.md -Pattern '^## \[' | Select-Object -Last 10`
> - Bash/Unix: `grep "^## \[" log.md | tail -10`

---

## [2026-12-14] init | LLM Wiki System Setup (Karpathy Pattern)
- Instantiated the complete 3-layer **LLM Wiki** architecture inside `d:\Blacksmith-Engine-Wiki` without disrupting existing Khor-Vael vault entries or `scripts/vaultParser.ts`.
- **Layer 1 (`raw/`)**: Created immutable raw sources directory (`raw/articles/`, `raw/papers/`, `raw/notes/`, `raw/assets/`) and `raw/README.md`.
- **Layer 2 (`wiki/`)**: Created compiled knowledge synthesis layer (`wiki/sources/`, `wiki/concepts/`, `wiki/entities/`, `wiki/syntheses/`) bridging seamlessly with existing `00-Core/`–`12-World-Bible/` domain folders.
- **Layer 3 (Schema & Skills)**: Authored canonical `AGENTS.md`, `CLAUDE.md` pointer, `.agents/skills/llm-wiki/SKILL.md`, and 4 Dataview-ready templates (`Template - Source Summary`, `Template - Concept Page`, `Template - Entity Page`, `Template - Synthesis Report`).
- **Indexing, Logging & Tooling**: Built `scripts/wikiTools.ts` (`wiki:status`, `wiki:search`, `wiki:lint`, `wiki:index`, `wiki:log`), configured `.obsidian/app.json` (`attachmentFolderPath: "raw/assets"`), and generated master [[index]].

## [2026-12-14] lint | Baseline Vault Health Check
- Scanned 119 compiled pages: 0 orphans, 0 missing frontmatter, 0 index drift, 0 duplicate basenames; identified 26 forward wikilink candidates led by [[Primordial Weapons - The Unforged]] (15 refs) and planned 03-Cores entries.

## [2026-12-14] lint | Audit Menyeluruh Obsidian Vault & Paritas Engine Khor-Vael
- Audited 119 pages and 86 JSON entries; identified 5 structural/parity gaps (empty 03-Cores, missing Primordial Weapons, Mythic/Mythos drift, UTF-8 mojibake, and Vault-to-Simulator gaps) and filed full synthesis report to wiki/syntheses/.

## [2026-12-14] update | Pembersihan Menyeluruh Obsidian Vault (0 Broken Links, 0 Orphans, 03-Cores & Bab 06)
- Membangun pilar 03-Cores (12 entri Core kanon + 11 kelas energi + Template - Core Entry + Master Index), melengkapi 06-Primordial-Weapons (5 senjata Primordial #46-#50), 12-World-Bible Bab 06 (Infrastruktur Tungku T1-T5), serta konsep Problem Solving & Desain & Iterasi. Memulihkan UTF-8 mojibake di 28 file logam, menyeragamkan tier Mythic -> Mythos, menyinkronkan 28 logam & 50/50 item kanon lintas dashboard/indeks, serta mengekspor 98 entri (termasuk 12 Cores asli) ke engine-data/world_database.json dengan 0 broken links, 0 orphan pages, dan 0 warnings pada 148 halaman terkompilasi.

## [2026-12-14] update | Pengayaan Bab 06 World Bible — Infrastruktur Tungku & Arsitektur Bengkel (T1-T5)
- Memperluas 12-World-Bible/06 - Infrastruktur Tungku & Arsitektur Bengkel (T1-T5).md dengan diagram Mermaid T1-T5, tabel biaya/material/alat/faksi, 5 subsistem mekanis bengkel, 4 stasiun Living Hub, arsitektur khas 6 ras, kelima Natural Wonders sebagai tungku liar, dan protokol keselamatan/kegagalan tungku.

## [2026-12-14] update | Fase 3 Simulator — Coin Smelting, Breakthrough Trials (7 NPC), & Tempering +1-+99 + Annealing
- Menambahkan Coin Smelting (+ Mint Defacement Heat) di SmeltingView.tsx, 7 Breakthrough Trials terhubung langsung ke legendaryNpcs world_database.json di QuestsView.tsx, serta Tempering +1-+99 (4 fase, 4 kegagalan, Kintsugi rescue), Annealing, Milestone Evolutions (+25/+50/+75/+99), dan 1-of-1 Akashic Synchronization di ResourceEnchantPanel.tsx & MarketInventoryView.tsx. Build tsc + vite lulus tanpa error.

## [2026-12-15] query | Analisis Kritis Gameplay, Simulasi Ekonomi, & Roadmap Fase 4 Khor-Vael
- Menyimpan hasil simulasi playthrough kuantitatif (kurva XP, margin profit, ROI Coin Smelting & Tempering), 6 akar masalah gameplay/ekonomi, serta checklist solusi Fase 4A/4B ke wiki/syntheses/Analisis Kritis Gameplay, Simulasi Ekonomi, & Roadmap Fase 4 Khor-Vael.md dan menghubungkannya ke 00-START-HERE.md serta 09-Tech-Specs/.

## [2026-12-15] query | Benchmark Review Game Blacksmithing & Pelajaran Desain untuk Khor-Vael
- Menyimpan riset ulasan pemain dari 9 game referensi (Bladesong, KCD2, Vintage Story, Jacksmith, Blacksmith Master, Weapon Shop Fantasy, My Little Blacksmith Shop, Potion Craft, Recettear/Moonlighter), 4 hukum desain, dan 7 mekanik adopsi ke wiki/syntheses/Benchmark Review Game Blacksmithing & Pelajaran Desain untuk Khor-Vael.md serta menautkannya ke Roadmap Fase 4 dan 00-START-HERE.md.

## [2026-12-15] ingest | Riset Game Blacksmith Kustomisasi Senjata & Blueprint Akashic Manifestation
- Menyimpan ringkasan & pemilahan 3 zona (Hijau/Kuning/Merah) dari Google Doc Riset Desain dan Pasar Game Blacksmith ke wiki/sources/Riset Desain dan Pasar Game Blacksmith Kustomisasi Senjata.md serta spesifikasi Sistem Visual Hibrida 2-Lapis & Akashic Manifestation (AI Portrait High-Tier + Collector Multiplier x2.2-x5.0 + Anti-P2W) ke 09-Tech-Specs/Blueprint - Layered Weapon Renderer & Akashic Manifestation (AI Portrait).md. Terhubung ke 00-START-HERE.md dan Roadmap Fase 4 (status catatan/planning, belum diterapkan ke kode).

## [2026-12-15] update | Koneksi Obsidian Vault -> Proyek Godot 4.8 (khor-vael-godot/)
- Membangun pipeline sinkronisasi otomatis scripts/syncGodot.ts (npm run sync-godot) yang mengekspor 98 entri world_database.json & 114 aset visual ke proyek Godot 4.8 baru (khor-vael-godot/). Membuat 3 Autoload GDScript 4 (WorldDatabase, MetallurgyMath dengan Asimetri Fisika Cut/Blunt/Pierce & Kintsugi, GameState dengan Save/Load), scene playable Main.tscn bergaya HUD Runeterra (6 ruangan + minigame Furnace/Anvil/Quench + partikel bara/percikan api), serta lulus uji runtime headless di Godot v4.8-stable dengan 0 error.

## [2026-12-15] update | Integrasi Pipeline 3D Blender 4.5 -> Godot 4.8 (ForgeStage3D + 8 Model .blend/.glb)
- Membuat generator Blender Python (blender-pipeline/build_khorvael_assets.py) yang mengekspor 8 file .blend siap edit & 8 .glb (anvil, hammer, ingot, quench_tank, weapon_longsword, weapon_dagger, weapon_katana, weapon_warhammer) ke khor-vael-godot/assets/models/. Membangun ForgeStage3D.tscn dengan PBR dinamis 28 logam, heat emission, animasi ayunan Palu 3D, 3D sparks & quench steam, serta orbit 360 derajat mouse drag di tengah HUD Main.tscn. Lulus import & verifikasi headless Godot 4.8 dengan 0 error.

## [2026-12-15] update | Upgrade Art Style: Simple Stylized Low-Poly + 2D Hand-Painted (Blender 4.5 + Godot 4.8 Shaders)
- Menambahkan 6 tekstur 2D hand-painted (painted_metal_brush, painted_trim_brass, painted_wood_grain, painted_leather_wrap, painted_anvil_iron, painted_kintsugi_mask), meng-upgrade 8 model Blender (.blend + .glb) ke siluet chunky stylized low-poly dengan Smart UV unwrap, serta memasang 2 custom Godot 4.8 shaders (stylized_painted_metal.gdshader dengan soft-stepped warm/cool painterly lighting + triplanar brush strokes + Kintsugi molten gold mask, dan stylized_ink_outline.gdshader) pada ForgeStage3D.

## [2026-12-15] update | 2D+3D Hybrid Interactive Forge Stage (Blender + Godot 4.8)
- Generated clean 16:9 2D painted forge backdrop (forge-anvil-clean-bg.png) from user reference, upgraded Blender 3D stylized models (Nordic knotwork anvil, runic hammer, iron tongs, 3-stage morphing ingot_blank -> weapon), added procedural ForgeAudio SFX autoload, and wired mouse-tracked 3D hammer aiming + click-on-3D-metal hammering in Godot 4.8 (0 errors).

## [2026-12-15] update | Full Studio Rebuild of Khor-Vael Godot 4.8 from 152-Page Obsidian Vault
- Authored LLM Wiki architecture blueprint (09-Tech-Specs/Architecture - Khor-Vael Godot 4.8 Engine (Master Blueprint).md + khor-vael-godot/GODOT_LLM_WIKI.md) and rebuilt khor-vael-godot/ into 6 modular Autoloads (WorldDatabase, ConstellationEngine, MetallurgyMath, WorldDirector, GameState, ForgeAudio) + RuneterraUI + interactive Pan/Zoom ConstellationCanvas + 6-Race Physiology Modal + 7-Room HUD with full Trinity Forging, 5 Factions, 5 World Events, Problem-Driven NPC Orders, Workshop T1-T5, and Akashic 1-of-1 Ledger. Verified 0 errors in Godot 4.8 headless.

## [2026-12-15] update | Canonize Forked Specialized Finishing Benches (Anti-Mainstream)
- Created 00-Core/Sistem Disiplin Finishing & Meja Spesialis.md and updated Flowchart & Core Loop, Wiki Rune & Ukiran (Runeword Circuit Grammar & Precision Chisel), Sistem Enhancement & Tempering (Differential Tempering Hamon & Pure Steel Zero-Mana Immunity), and 00-START-HERE.md.

## [2026-12-15] update | Web Simulator: 4 Specialized Finishing Benches & Runeword Circuits
- Replaced mainstream 3-column Step 5 assembly in forge-simulator/ with build-gated DisciplineFinishingHub (finishingBenches.ts + DisciplineFinishingHub.tsx): Differential Tempering Hamon SVG + Pure Steel Zero-Mana Immunity, Precision Chisel Rune Carving + 6 Runeword Circuits, Organic Ergonomics Center-of-Gravity + Hazard Insulation, Core Backpressure Calibration, and Multi-Smith Relay Forging. Passed tsc -b && vite build with 0 errors.

## [2026-12-15] update | Home Study Drafting Desk & Technical Blueprint Silhouettes
- Canonized Home Study & Blueprint Drafting loop in Flowchart & Core Loop + 12-World-Bible/06 and implemented BlueprintSilhouette.tsx, HomeView Drafting Desk (Study -> Sketch Insight -> Draft Blueprints + Recipe Scrolls in Shop), gated ForgeBlueprintPanel (starts with Dagger & Iron Pickaxe only; silhouettes only during Blueprint stage), and Fresh Sketch +10 Quality first-practice bonus in forge-simulator/.

## [2026-12-15] update | Khor-Vael: Anvil of Ages — Web RPG Baru dari Nol (khor-vael-rpg/)
- Membangun aplikasi Web RPG Blacksmithing baru dari nol di khor-vael-rpg/ (React 19 + TypeScript + Tailwind v4 + HTML5 Canvas + Procedural Web Audio) yang terhubung penuh ke world_database.json (28 logam, 12 cores, 23 senjata, 22 gear, 7 NPC legendaris) serta seluruh mekanik Obsidian Vault: 6 Ras, 5 Faksi, progresi penuh T1-T5 (Charcoal Hearth -> Singularity Anvil), 6 Rank & Breakthrough Trials, Studio Tempa interaktif 4-tahap (Furnace Soak, Anvil Hotspot Strike, Quench Plunge), Meja Repair interaktif 6 cacat + Kintsugi Gold-Weld + Restorasi 5 Primordial Weapons 1-of-1, Tempering +1-+99, 6 Bioma Tambang 28/28 logam, The Forge Constellation (20 node + 4 Keystone), Living Battle Reports, & Vault Codex. Lulus tsc -b && vite build dengan 0 error.

## [2026-12-15] update | Live Looping MP4 Scene Backgrounds (Forge, House, Mine, Merchant)
- Added 4 custom animated MP4 videos to forge-simulator/public/assets/videos/ (scene-home.mp4, scene-mining.mp4, scene-forge.mp4, scene-merchant.mp4) and updated SceneDirector.tsx to render smooth cross-fading looping <video> backdrops with active-only playback while removing the idle BlacksmithActor overlay.

## [2026-12-15] update | Adaptive Location BGM Soundtracks in Web Simulator
- Copied Morning_at_the_Hearth.mp3 (Home & Shop), Hearth_of_the_Artisan.mp3 (Forge & Smelt), and Anvil_at_Twilight.mp3 (Mining) into forge-simulator/public/assets/music/ and built smooth cross-fading scene soundtrack switching with autoplay unlock, modal ducking, and Audio Mixer now-playing display in forgeAudio.ts, App.tsx, and TopLoRHeader.tsx.

## [2026-12-15] query | Evaluasi Studio & Peta Pengembangan Khor-Vael (Pasca-Disiplin & Living Hub)
- Conducted full quantitative & systemic audit of current Khor-Vael web + Godot builds (score 8.3/10), identified 5 high-impact disconnects (Step 5 Rune/Runeword vs Step 6 Quest Affinity & Scroll owned state, missing Weapon Proving/Living Expedition combat payoff, 17/28 unobtainable RPG metals, free Next Day upkeep gap, and Web-vs-Godot studio strategy), and filed synthesis report in wiki/syntheses/.

## [2026-12-15] update | Sprint 1: System Unification, Scroll Lock, & Guided Compass
- Unified Step 5 Discipline Runes/Runewords/Cores/Hamon directly with item.affinity & QUEST_POOL, added BlueprintSilhouette & OWNED/LEARNED lock state to Merchant Recipe Scrolls, clarified Step 6 Altar (matching Quest alert + non-Runesmith auxiliary stone note), and added GuidedObjectiveBar early-game onboarding compass in forge-simulator/.

## [2026-12-15] update | Sprint 2: Weapon Proving Grounds & Living Expedition Report
- Implemented deterministic 6-scenario Proving Grounds in expeditionProving.ts, Battle-Tested XP + Singularity (+91..+99) gate in phase3Data.ts & useGameStore.tsx, Living Client Feedback on Guild Contracts, and 3-tab QuestsView with 4-line Combat Chronicle.

## [2026-12-15] update | Sprint 3: Full 28-Metal Campaign, Tier-3 Faction Barter & Economy Lock
- Unlocked 28/28 canonical metals in RPG mode via 7 Mining Zones (T1-T5 + Gravity-Rig Pickaxe T5) and 8 Tier-3 Faction Barter contracts (including 1-of-1 Relic Barter for Chronosteel & Primordial Ore); added Daily Workshop Upkeep, Daily Merchant Stock limits, and rebalanced mid-game XP curve.

## [2026-12-16] update | Rencana Overhaul V2: Living Blacksmith UX, Animasi & Cinematic Weapon Reveal
- Filed V2 overhaul blueprint covering BlacksmithActor restoration, Clean UI detox, pure Home Sanctuary, Settings drawer + shortcuts, Forge/Smelt animations, Wuthering Waves-style Cinematic Close-Up Weapon Reveal, multi-material recipes + RPG stats, and Smelting difficulty + Black Market.

## [2026-12-16] update | Overhaul V2 Gelombang 1: Avatar Restoration, Clean UI Detox, Pure Home & Settings/Shortcuts
- Restored BlacksmithActor in SceneDirector with floor shadow & Settings toggle, purified HomeView strictly to Hearth Sanctuary (Spiced Ale, Hearth Stew, Sleep, Profile) & Drawing Desk, built SettingsDrawerModal ([Esc]), full Hide UI ([H]), room shortcuts ([1-7]), widened panels to fix tab/card truncation, and removed stacked header banners.

## [2026-12-16] update | Overhaul V2 Gelombang 2: Anvil Trigger, Crucible Pour & Cinematic Weapon Reveal
- Implemented AnvilStrikeStage (triggered Hammer swing + 4-stage glowing ingot morphing), CrucibleSmeltStage (tilting molten crucible pour into ingot mold), weaponStats.ts (deterministic RPG Base Stats + 3-line procedural forge inscription), and Wuthering Waves-style fullscreen WeaponRevealShowcase.

## [2026-12-16] update | Checkpoint Overhaul V2 (Gelombang 1-2 Selesai, Gelombang 3-4 Siap Dilanjutkan)
- Saved session checkpoint in Rencana Overhaul V2 synthesis note; Gelombang 1 & 2 complete and verified, Gelombang 3 (Multi-Material Recipes + Full RPG Stat Sheet) and Gelombang 4 (Smelting Difficulty + Black Market/World Event) queued for next session.

## [2026-12-16] update | Overhaul V2 Gelombang 3: Multi-Material Weapon Recipes & Full RPG Stat Sheet
- Added 6 canonical non-metal crafting components (Ironwood, Boar Leather, Pine Oil, Ember-Bark, Wyvern Sinew, Dragonbone) required across all 24 blueprints with organic drops in Mining/Proving Grounds and Merchant stock; upgraded Altar & Armory inspectors to full 6-stat RPG Weapon Sheets with instant Close-Up Showcase trigger.

## [2026-12-16] update | Overhaul V2 Gelombang 4: Smelting Difficulty Gate, Black Market & World Event Caravan
- Implemented per-metal T1-T5 Smelting Difficulty & Thermal Control gate (smeltingSystem.ts), 6 Black Market contraband ingot packs (+Heat), and 6-event rotating World Event Caravan & Travelling Master Smelter service in SmeltingView, ForgeBlueprintPanel & useGameStore; fixed GuidedObjectiveBar overlap at 1280x720; verified build & live browser.

## [2026-12-16] update | Path of Exile Raster Stone UI Redesign & game-ui-ux Audit
- Applied game-ui-ux skill to redesign Khor-Vael HUD from flat Runeterra SVG/vector UI to hand-painted Path of Exile carved obsidian stone, riveted wrought-iron 9-slice PNG frames, Bottom Stamina/Mana Liquid Globe Dock, oil-painted HUD icons & Anvil/Crucible props (public/assets/poe-ui/), Screen Stack + Focus Trap (useScreenStack.ts), and container-anchored compass; verified at 1280x720 and 1920x1080 with 0 errors.

## [2026-12-16] update | Khor-Vael Artisan Atelier Relayout & Warm Background Harmonization
- Redesigned HUD layout into bespoke Artisan Atelier asymmetric split: unified Left Artisan Folio (Selection Grid + Docked Inspector & Bronze Medallion for zero eye ping-pong), 62%-74% wide-open Right Living Workshop Stage with shifted BlacksmithActor (left-[69%]), warm smoked-oak & torchlit bronze raster color harmony matching painted backgrounds, sleek Top-Right Workshop Ledger (ArtisanTopBar.tsx) and compact Bottom-Right Room Bar (ArtisanRoomBar.tsx) replacing giant combat globes; verified at 1280x720 & 1920x1080 with 0 overlaps & full modal focus trap.

## [2026-12-16] update | Seamless Flush-Left Workbench, Frameless Pure-PNG Items, Zoomed Blacksmith & 31MB Optimization
- Stripped baked square frames from all 48 metal & weapon PNGs into pure transparent floating items; redesigned RuneterraCard & GameSceneShell into 1 continuous flush-left dark-oak Workbench drawer with full-width action footer; upscaled BlacksmithActor to heroic zoom-in portrait (h-[106vh]); deleted 24 unused legacy source files and 31.21 MB of unused asset sheets/folders; optimized SceneDirector to mount only 1 active video decoder (down from 4) + 1x canvas DPR; verified 0 errors & 0 overlaps at 1280x720.

## [2026-12-16] update | Global Compact Reference Layout & Full English Copywriting
- Adopted the compact 3-zone global layout (62px painted Left Rail, single 44px Top Ribbon, 278-304px Left Panel with pure frameless PNG items, centered 102vh zoomed-in Blacksmith, compact auto-height Right Inspector & 118px Bronze Medallion), switched all UI copy to clean English RPG terminology, removed floating ceiling guide bar by default, and fixed pickaxe frameless icons + tab fit; verified 0 errors & 0 overlaps at 1280x720 and 1920x1080.

## [2026-12-16] update | Redesigned All 24 Bespoke Frameless Blueprint Icons
- Painted and sliced 24 clean, simple forged-steel, dark-oak & antique-bronze transparent PNG icons covering every weapon, shield, armor, tool, accessory, and exotic kitbashing form (public/assets/forms/*.png); removed fallback sharing in assetIcons.ts and replaced vector SVG paths in BlueprintSilhouette.tsx with pure PNG renders; verified 24/24 HTTP 200, 0 SVG in drafting grid, 0 errors.

## [2026-12-16] update | Painted Action Button Emblems & 8 Frameless Flux/Catalyst PNG Icons
- Generated and sliced 12 hand-painted action emblems (public/assets/poe-ui/actions/*.png) and 8 frameless Flux/Catalyst transparent PNG icons (public/assets/flux/*.png); upgraded RuneterraDialButton medallions (IGNITE, PUMP, STRIKE, QUENCH, MINE, SMELT, SKETCH, DRINK, EAT, SLEEP, BUY, DISPLAY, BARTER, SMUGGLE), embossed rivet RuneterraButton plates with auto-matched painted PNG icons, NEXT DAY sun emblem, HOME HEARTH painted cards, and FORGE FLUX 2-column pure-PNG card grid; verified 0 errors & 0 404s at 1280x720.

## [2026-12-16] update | Weapon Reveal Showcase Rarity Color Theory & Frameless Backlight
- Refactored weaponStats.ts and WeaponRevealShowcase.tsx to follow canonical RPG rarity color theory (Normal grey/silver through Legendary gold, Mythos crimson, Godly/Cosmic astral prismatic), removed all square/diamond frames around the weapon PNG in favor of a pure frameless floating PNG with multi-layered rarity backlight, and standardized lore/buttons to English with zero-SVG painted icons.

## [2026-12-16] update | Complete Wiki Material Icon Suite (48 Frameless PNGs)
- Generated and sliced 48 bespoke dark-fantasy frameless transparent PNG icons covering 100% of registered wiki forging materials: 15 Organic Materials (Ironwood, Ember-Bark, Ley-Silk Vine, Frost-Willow, World-Tree Heartwood, Dire-Boar Leather, Giant Spider-Silk, Wyvern Sinew, Basalt-Turtle Carapace, Ancient Dragonbone, Abyssal Leviathan-Scale, Craftsman's Blood, Saint's Hair, Hero's Marrow-Ash, Condensed Soul-Shard), 12 Power Cores, 10 Canonical Runes, 5 Affinity Stones, 2 Quench Vessels, and 4 Specialty Supplies; wired across assetIcons.ts, economyData.ts, skillIconMap.ts, DisciplineFinishingHub.tsx, BottomArpgBar.tsx, ForgeInspectorPanel.tsx, HomeView.tsx, MiningView.tsx, and MarketInventoryView.tsx.

## [2026-12-16] update | Khor-Vael Mining Expedition Atlas, 7 Zone Icons & Dynamic Biome Backgrounds
- Built interactive Khor-Vael Expedition Atlas (MiningExpeditionMap.tsx) in both docked Mini-Map and widescreen Expanded Atlas ([M] hotkey) modes locked to Khor-Vael obsidian-and-gold HUD styling; generated parchment continent map (khor-vael-expedition-map.jpg), 7 zone landmark icons (icon-*.png), and 7 dynamic per-zone mining backgrounds (bg-*.jpg) with biome-specific Canvas weather particles in SceneDirector while keeping BlacksmithActor centered in every zone; standardized all 7 mining zones to English RPG names and lore.

## [2026-12-16] update | Installed Final Custom Khor-Vael Atlas, 8 Landmark Icons & 6 Biome Backgrounds
- Installed user-generated bespoke hand-painted dark-fantasy artwork into public/assets/zones/: candle-lit Khor-Vael parchment map (khor-vael-expedition-map.jpg), 8 sliced frameless landscape landmark PNG icons (icon-*.png + compass), and 6 unique biome backgrounds (Thunder Ridge, Ferrum Caverns, Basalt Gorge, Frostfall Crater, Volcanic Caldera, Cosmic Rift); calibrated all 7 expedition pin coordinates and widescreen trail aspect ratio.

## [2026-12-16] update | In-Game Fullscreen Toggle & One-Click Fullscreen PC Launcher
- Added native Fullscreen toggle ([F] hotkey + [⛶] top-bar button + Cinema Mode control) in App.tsx and CompactTopRibbon.tsx; created zero-dependency production launcher (scripts/launch-game.mjs + launch-silent.vbs), root Play Khor-Vael.bat, custom khor-vael.ico, and Windows Desktop shortcut (Khor-Vael Forge.lnk) launching directly in frameless fullscreen app mode.

## [2026-12-16] update | Gemini Asset Prompt Pack for All 52 Wiki Weapons, Gear & Legendary NPCs
- Compiled complete 5-sheet Gemini prompt pack (wiki/syntheses/Gemini Asset Prompt Pack - All Wiki Items & NPCs.md) extracted directly from engine-data/world_database.json covering all 23 canonical weapons, 22 armor/gear entries, and 7 legendary blacksmith NPCs.

## [2026-12-16] update | 60 Unique Pyramid Items Catalog (T1-T5) & 5-Sheet Gemini Prompt Pack
- Designed and registered 60 brand-new unique weapons, armor, shields, tools, rings & relics in a pyramid rarity distribution (T1:20, T2:16, T3:12, T4:8, T5:4) with zero overlap against existing wiki entries; wrote complete 5-sheet (4x3) Gemini prompt pack in wiki/syntheses/Katalog 60 Item Unik Piramida (T1-T5) & Prompt Gemini.md and typed registry in forge-simulator/src/data/uniqueItemsPyramid.ts.

## [2026-12-16] update | Installed 60 Pyramid Unique PNGs + 12 Live 30-Frame Animated Tier 4-5 WebP Relics & Home Codex
- Sliced all 60 full-res (2720x1530) unique pyramid items into frameless transparent PNGs and sliced the 30-frame animated Tier 4-5 GIF into 12 looping transparent animated WebPs (public/assets/uniques/*.webp) with smooth screen-glow alpha; wired HomeView Pyramid Codex tab (ALL/T1/T2/T3/T4/T5 filters), full-viewport portal UniqueRelicShowcaseModal, WeaponRevealShowcase, and MarketInventoryView Armory/Shelf.

## [2026-12-16] update | Unified 5-Category RPG Equipment Classification (Weapons, Off-Hand, Armor, Accessories, Tools)
- Created single-source-of-truth equipment taxonomy (equipmentCategories.ts) separating Weapons, Off-Hand, Armor, Accessories, and Tools across all 24 playable Blueprints (itemForms.ts) and all 60 Pyramid Unique Relics (uniqueItemsPyramid.ts: 30 Weapons, 8 Off-Hand, 12 Armor, 5 Accessories, 5 Tools); added compact ALL|WEAP|OFF|ARMOR|ACC|TOOLS filter strips to Home Codex, Home Drafting Desk, Forge Blueprint Panel, and Shop Armory/Shelf.

## [2026-12-16] update | Integrate 6 Playable Races, 8 NPC Portraits & 45 Canonical Wiki Artifacts (76 PNGs)
- Sliced 76 full-res 2720x1530 transparent PNGs (5 non-human playable races x 4 poses completing all 6/6 races, 7 Legendary Mentors + Caravan Master busts, 23 Canonical Wiki Weapons + Kintsugi Seal, 22 Canonical Wiki Gear + Obsidian Anvil & Guild Crest). Wired live race switching in BlacksmithActor/SceneDirector/BlacksmithPanel, 7 NPC portraits in QuestsView Breakthrough Trials, Caravan Master in SmeltingView Black Market, and expanded HOME -> CODEX from 60 to 105 classified items (60 Pyramid Uniques + 45 Wiki Canon Artifacts).

## [2026-12-16] update | Draft Story Mode Campaign (World Bible Ch. 10)
- Authored 12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md (Chronicle of the Fractured Spark): 6 Racial Origin Prologues, full cast arcs for all 7 Legendary NPCs + Shadow Caravan Master, 5-Act campaign (Lvl 1-100) tied to Kintsugi, Cold War of Metals, The Flesh Edict, Grand Relay of Five Forges, The Akashic Anvil finale, 4 canonical endings, and forge-simulator technical hooks.

## [2026-12-16] update | Implement Interactive 5-Act Story Mode, Narration & NPC Dialogue System in forge-simulator
- Built full interactive Story Mode (Chronicle of the Fractured Spark) in forge-simulator/: src/data/storyCampaign.ts (6 dynamic Racial Origin prologues, 11 chapters across Acts I-V starring all 8 NPCs, 4 branching moral/philosophical choices, 4 canonical endings, live objective evaluators), src/components/story/StoryDialogueModal.tsx (cinematic split-stage player race vs NPC bust dialogue overlay with typewriter reveal, Space/Click advance, Skip, & choice cards), persistent story state in useGameStore.tsx, top-ribbon STORY button ([J] hotkey), and default QUESTS -> STORY MODE tab. Verified live at 1280x720 with 0 console errors, 0 HTTP 404s, and 0 broken images.

## [2026-12-16] update | Complete ANTIGRAVITY VN STUDIO (Phases 1-8)
- Built modular AI Visual Novel Development Studio in antigravity-vn-studio/ (13 core modules, 21-table SQLite DB, Read-Only Obsidian Connector, 9 Antigravity specialist agent skills in .agents/skills/vn-*, Branching VN Runtime, 8-type Quest Engine, 7-type Achievement Chain Engine, Continuity Validator, Hash-Bound Approval Center with Backup/Rollback, Engine-Agnostic JSON/Markdown/Ren'Py Export Adapters, and FastAPI 8-View Dark Web Dashboard live on http://127.0.0.1:8765). All 18 automated unit/API/E2E tests passed.

## [2026-12-16] update | Progress Snapshot: Khor-Vael Forge Simulator & ANTIGRAVITY VN STUDIO (10-Arc Master Campaign)
- Recorded full milestone snapshot in wiki/syntheses/Progress Pengembangan - Khor-Vael Forge Simulator & ANTIGRAVITY VN STUDIO.md covering VN Studio Phases 1-8, 5 Main Acts + 5 Character Bond Side Stories (45 scenes, 25 quests, 29 achievements, 0 continuity errors), Studio VN Chronicle Player integration in forge-simulator, and 6 pending Approval Center proposals.

## [2026-12-16] update | Khor-Vael Gameplay Overhaul: 4-Slot Time System, Balanced Stamina, 4-Stage Animated Forging & VN Prelude
- Implemented 4-slot Time-of-Day system (DAWN/NOON/DUSK/NIGHT), level-scaled Stamina & quality-over-quantity rewards, 4-stage animated forging visuals (Heat -> Hammer -> Quench -> Hone), and full-bleed location backgrounds + opening Prelude Narration curtain in both StoryDialogueModal and StudioVnPlayerModal.

## [2026-12-17] query | Desain Sistem Mining Dungeon - Scan, Strike & Pry (Khor-Vael)
- Saved comparative mining analysis and 4-phase dungeon delve design (Enter -> Scan -> Strike & Pry -> Extract/Push Deeper) to wiki/syntheses/Desain Sistem Mining Dungeon - Scan, Strike & Pry (Khor-Vael).md.

## [2026-12-17] update | Desain Redesign UI & Proses Khor-Vael
- Menyimpan blueprint fitur backlog Anticipation Pause, Home Drawing Desk, dan 5-Stage Forge & Masterwork Reveal ke wiki/syntheses/ beserta rencana Fase A-C.

## [2026-12-17] update | Backlog Diorama Opsi A (2.5D Side-Cutaway)
- Menambahkan Pilar 5 (2.5D Side-Cutaway Living Diorama untuk Forge/Home/Mine/Merchant) dan Fase D ke wiki/syntheses/Desain Redesign UI & Proses - Anticipation Pause, Drawing Desk & 5-Stage Forge (Khor-Vael).md.
