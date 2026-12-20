# Khor-Vael — UI Design System Lock (`Runeterra Chamfered Gold & Obsidian`)

> **Paket Aset Kanon:** `forge-simulator/public/assets/ui-kit/` (merujuk pada `ui-assets-manifest.json`)
> **Kode Primitives Tunggal:**
> - `forge-simulator/src/styles/runeterra-theme.css`
> - `forge-simulator/src/components/ui/RuneterraPrimitives.tsx`
> - `forge-simulator/src/components/layout/GameSceneShell.tsx`
> - `forge-simulator/src/data/uiKitManifest.ts`

## 1. Visual Rules (100% Mandatory Across ALL Screens)
- **Surfaces:** `#090D14` base, `rgba(13, 19, 29, 0.84)` + `backdrop-blur-md` for panels, modals, and tooltips (`.kv-chamfer-panel`).
- **Geometry:** Chamfered corners (`clip-path`), `1px solid rgba(200, 170, 110, 0.42)` gold hairline borders, gold diamond divider (`RuneterraDivider` menggunakan `/assets/ui-kit/03_ui_primitives_svg/panels/divider-gold-diamond.svg`). **DILARANG** memakai `rounded-xl`, `bg-slate-*`, `bg-zinc-*`, atau `bg-gray-*`.
- **Colors:** Active Gold `#C8AA6E`, Bright Gold `#F3D68C`, Dark Brass `#785A28`, Molten Amber `#F59E0B`, Arcane Teal `#0AC8B9`, Danger `#EF4444`.
- **Typography:** `Cinzel` (`kv-font-display`) uppercase `tracking-[0.14em]`–`tracking-[0.16em]` untuk heading & tombol; `Inter` dengan `kv-tabular` (`tabular-nums`) untuk angka.

## 2. Universal 3-Zone Scene Shell (`GameSceneShell.tsx`)
1. **Top Header (`56px` / `h-14`):** Pita tunggal berbingkai emas (Level/XP kiri, Stepper 6 tahap Forge atau Judul Lokasi + Event/Buff tengah, Resources + `NEXT DAY` + Audio + `Hide HUD [H]` kanan).
2. **Left Rail (`68px`) + Left Panel (`310px`):** 7 nav items (`HOME`, `MINING`, `SMELT`, `FORGE`, `SHOP`, `SKILLS`, `QUESTS`) + 1 baris `RuneterraTabBar` + grid 2 kolom `RuneterraCard` (dengan SVG rarity gem `gem-t1..t5`) + 1 baris footer.
3. **Center Stage:** Hero Foreground Character (`h-[90vh]`, `bottom-[-14vh]`, *thighs-up framing*, *scene-matched rim light* `.kv-rim-*`, tanpa label pill di atas kepala, latar ruangan `blur-[0.8px]`).
4. **Right Column (`280px`):** `RuneterraPanel` Inspector di atas + 1 tombol sirkular `RuneterraDialButton` (`128px`, menggunakan `dial-button-amber.svg` / `dial-button-teal.svg`) di pojok kanan bawah.

## 3. Peta Aset `public/assets/ui-kit/` (`ui-assets-manifest.json`)
- **Scenes (`01_scenes/`):** `scene-home-hearth.jpg`, `scene-forging-outdoor.jpg`, `scene-mining-cave.jpg`, `scene-weapon-shop.jpg`
- **Characters (`02_characters/`):** `char-home.png`, `char-mining.png`, `char-forge.png`, `char-shop.png`
- **SVG Primitives (`03_ui_primitives_svg/`):** 24 vektor SVG (5 rarity gems, 4 keyword pills, 3 card frames, 2 circular dials, timing gauge bar, gold diamond divider, header ribbon, 3 progress bars)
- **Skill & Keystone Icons (`04_icons_skills/`):** `action_01_pump_bellows.png`, `action_02_heavy_strike.png`, `action_03_precision_tap.png`, `action_04_fold_flux.png`, `keystone_01_kintsugi_doctrine.png`, `keystone_02_clockwork_heresy.png`, `keystone_03_absolute_purity.png`, `keystone_04_calamity_vessel.png`
- **Constellation Node Icons (`05_icons_constellation/`):** 24 PNG transparan (`constellation_01_r1c1.png` – `constellation_24_r4c6.png`)
- **Sliced Sheets (`sliced_output/`):** Siap menampung potongan otomatis dari `06_ui_sheets_to_slice/` kapan saja 3 sheet PNG ditambahkan dan `slice-ui-sheets.py` dijalankan ulang.
