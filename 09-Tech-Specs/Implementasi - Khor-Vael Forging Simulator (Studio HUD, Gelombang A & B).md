---
title: "Implementasi - Khor-Vael Forging Simulator (Studio HUD, Gelombang A & B)"
status: "Implemented"
tags:
  - gamedev
  - tech-spec
  - simulator
  - react
  - game-feel
  - progression
  - ui-hud
---

# Implementasi — Khor-Vael: Metallurgy & Anomaly Forging Simulator

> [!success] Status Implementasi: Aktif & Terverifikasi (`forge-simulator/`)
> Aplikasi web interaktif **Khor-Vael: Metallurgy & Anomaly Forging Simulator** (React + TypeScript + Tailwind CSS + HTML5 Canvas + Web Audio API) telah selesai dibangun hingga **Gelombang B** dan terhubung langsung ke *Single Source of Truth* `engine-data/world_database.json` (86 entri dari pipeline `npm run parse-vault`). Seluruh logika kegagalan dan penyelamatan tetap **100% deterministik** sesuai [[Blueprint - Metallurgy Math & Vault Parser]].

---

## 1. Arsitektur UI: Locked `100vh` Immersive Game HUD

Antarmuka meninggalkan bentuk *web form* statis dan mengadopsi tata letak **Locked `100vh` Game HUD** (`h-screen w-screen overflow-hidden`, tanpa scrollbar halaman luar) dengan visual *Dark Fantasy / Obsidian / Antique Bronze / Molten Gold / Crimson*:

| Lapisan HUD | Komponen | Peran Utama |
| :--- | :--- | :--- |
| **Backdrop & 60 FPS VFX** | `CinematicStageBackdrop.tsx` | Latar penuh `forge-hall-bg.jpg` (Step 1–2, 4–6) dengan transisi cross-fade + zoom ke `forge-anvil-closeup.jpg` (Step 3), partikel *embers / gravity sparks / steam*, screen-shake, serta *diegetic danger vignettes*. |
| **Top Minimal HUD** | `TopMinimalHud.tsx` | Peringkat & Level Penempa + **XP Progress Bar**, pill **World Event** aktif, stepper 6 fase, tombol **Coin / Vault / Orders**, **Forge Audio Mixer**, dan tombol **Profile Drawer**. |
| **Left Sliding Drawer** | `BlueprintLeftDrawer.tsx` | Panel kartu visual Target Form, 28 Logam (filter T1–T5 + badge kesulitan `forging_level`), Alloy 2, & Flux. Otomatis **melipat keluar (`-translate-x-full`)** begitu **NYALAKAN TUNGKU** ditekan. |
| **Right Compact HUD** | `RightCompactHud.tsx` | Checklist kontrak NPC live + strip badge ringkas (*World Event*, *Level Gap*, *Burn Margin*, *Volatility*, *Tool Wear*, *Anti-Complexity*, *No Reheat*, *Backpressure*) dengan rumus detail muncul saat *hover*. |
| **Center Stage Overlay** | `CenterStageOverlay.tsx` | Transparan penuh di Step 1–3 agar panggung sinematik terbuka; menampilkan **Blazing Quench Altar** (Step 4), **3-Column Assembly Altar** (Step 5), serta **BDO Geometric Diamond Conduit + Commission Verdict + Forge Mastery Strip** (Step 6). |
| **Bottom ARPG Action Bar** | `BottomArpgBar.tsx` | Bar aksi RPG dengan *full keyboard hotkeys*: `[ENTER]` lanjut tahap, `[SPACE]` *Pump Bellows / Strike / Submerge*, `[1]` *Heavy*, `[2]` *Precision*, `[3]` *Fold & Flux*, `[R]` *Reheat*, dan `[1–5]` pilih media Quench. |

---

## 2. Gelombang A — *Instant Fun & Game Feel*

Dirancang berdasarkan audit prinsip *game design*, *game audio*, *2D game feel*, dan *UI states* agar setiap sesi tempa terasa taktil, tegang, dan memuaskan:

### A. NPC Commission & Guild Order Board (`src/data/npcOrders.ts`, `OrderBoardModal.tsx`)
- Mengimplementasikan 8 kontrak kanon dari faksi [[Faksi & Wilayah Dunia]] dan [[Sistem NPC Customer & Order Bengkel]] (*Easy* → *Moderate* → *Hard* → *Brutal* → *Special*), termasuk kontrak awal *Standard Militia Patrol Blade* untuk *Early Win* hingga tantangan khusus *Eclipse Anomaly Katana* dan *Kintsugi Golden Vessel*.
- **Live Pre-Forge Checklist**: Syarat kontrak dievaluasi secara real-time di `RightCompactHud` saat memilih bentuk, logam, dan organik.
- **Deterministic Delivery Verdict**: Saat selesai di Step 6, klien menilai karya secara eksak (**Grade `S` / `A` / `B` / `FAILED`**), menampilkan kutipan dialog klien, serta memberikan hadiah **Guild Coins**, **XP**, dan **Renown** (termasuk `25%` *Insight XP* meski gagal).

### B. Step 2 — Mekanik *Core Soak* (`0–100%`)
- Menahan suhu tungku tetap stabil di dalam zona hijau optimal (`[optimalMin, optimalMax]`) selama ~2 detik mengisi bar **Core Soak** hingga `100%` (disertai audio chime khusus dan aura hangat emas).
- **Reward Permanen**: Memberi trait **`Deep Core Soak (+15 Quality & Homogeneous Grain)`**, memotong Stress *Heavy Strike* sebesar **`-20%`**, dan memperlambat pendinginan bilah di Anvil sebesar **`20%`** (pemain tetap bebas pindah lebih awal ke Paron jika terburu-buru).

### C. Step 3 — `55ms` *Hit-Stop* & *Perfect Strike Streak* (`×2`, `×3`, `×4+`)
- **Hit-Stop (`55ms`)**: Setiap kali jarum *Timing Bar* menghantam *Sweet Spot*, fase jarum membeku persis di titik tumbukan selama `55ms` dengan bingkai emas menyala sebelum melaju kembali—memberikan sensasi bobot logam nyata.
- **Streak Combo**: *Perfect Strike* beruntun membangun **Streak `×N`** dengan tambahan **`+4 × N` Quality**, **`-2` Stress**, nada dentingan harmonik yang naik per semitone, dan badge melayang `🔥 PERFECT STREAK ×N`. *Sloppy Hit* mereset streak.

### D. Procedural Web Audio Engine & Audio Mixer (`src/utils/forgeAudio.ts`)
- **Hearth Ambient Loop**: Sintesis Web Audio murni berupa deru api tungku (*lowpass noise*) + letupan bara stokastik (*bandpass crackles*) yang intensitasnya mengikuti suhu tungku dan otomatis ***ducking* (`-6 dB`)** saat modal atau Step 6 dibuka.
- **Metal Timbre Variations + Micro Pitch Jitter**: Dentingan palu menyesuaikan jenis logam (`heavy` untuk [[Tungsten]]/[[Adamantite]]/[[Neutronium]], `crystal` untuk [[Mythril]]/[[Starlight Steel]]/[[Silver]], `void` untuk [[Voidsteel]]/[[Chronosteel]], dan `standard`) ditambah variasi pitch acak `±4.5%` agar tidak pernah terdengar repetitif.
- **UI Foley & Independent Mixer**: Klik logam/perunggu halus pada tab/kartu + popover **Forge Audio Mixer** di Top HUD untuk mengatur volume **Anvil & UI SFX** dan **Hearth Ambient Fire** secara terpisah.

### E. Diegetic Screen-Edge Danger Vignettes & Optimasi Canvas
- Vignette tepi layar berdenyut oranye-merah muncul saat `burnLimit - heat ≤ 7%` di Step 2 (`⚠ BURN LIMIT CRITICAL`) dan vignette crimson saat `structuralStress ≥ 75%` di Step 3 (`⚠ STRESS CRITICAL`).
- Resize resolusi HTML5 Canvas dipindahkan dari loop per-frame `requestAnimationFrame` ke listener `window.resize` agar tetap stabil di 60 FPS.

---

## 3. Gelombang B — *Persistent Progression, Forging Economy, & Discovery Loop*

Mengubah simulator satu-sesi menjadi *crafting RPG loop* yang persisten dan penuh dorongan eksplorasi:

### A. Auto-Save Persistensi (`src/utils/saveState.ts`)
- Seluruh progres otomatis tersimpan ke `localStorage` (`khorvael_forge_save_v2`): profil penempa (Ras, Level, Thermal Control, Hammer Tier, Keystones), saldo **Guild Coins**, **XP dalam level**, **Renown**, hingga **36 item Armory Vault**, arsip **Compendium**, kontrak selesai, dan siklus **World Events**.
- Dilengkapi proteksi fallback jika data korup serta tombol **Reset Progres Save** dengan konfirmasi dua langkah.

### B. Automatic Leveling & *Diminishing Returns* (`src/utils/progressionMath.ts`)
- Mengimplementasikan aturan [[Sistem Leveling & Spesialisasi Langka]]:
  - **Precision XP**: Dihitung dari Thermal Tier, `forging_level`, `qualityScore`, `perfectStrikes`, `coreSoak`, `maxComboStreak`, serta bonus besar untuk *Anomaly Alloy* / *Kintsugi-Forged*.
  - **Insight from Failure XP**: Bahkan hasil *Shattered / Slag* tetap memberikan XP pembelajaran agar kegagalan mendorong penguasaan.
  - **Diminishing Returns**: Menempa logam yang levelnya `> 15` tingkat di bawah level penempa menurunkan perolehan XP (`65%` → `35%` → `20%`), memotivasi naik tier.
  - **Auto Level-Up**: Bar XP emas tampil langsung di `TopMinimalHud`; setiap naik level otomatis menambah **`+1 Thermal Control`** (maks. 100) disertai banner **LEVEL UP!** di Step 6.

### C. Armory Vault, Discovery Compendium, & Workshop Upgrades (`ArmoryCompendiumModal.tsx`)
Modal 3 tab yang bisa dibuka kapan saja dari tombol **Vault** atau **Coin Pill** di Top HUD:
1. **Armory Vault**: Filter seluruh karya tersimpan (`Semua / Utuh / Anomaly / Kintsugi / Slag`), tombol **Buka di Altar** untuk memuat item lama kembali ke **Step 6 Enhancement Conduit** ([[Sistem Enhancement & Tempering (+1 to +99)]]), serta tombol **Jual / Salvage Slag** untuk mengubah karya menjadi **Guild Coins** berdasarkan rumus valuasi EPI × Rarity × Outcome × World Event.
2. **Compendium (Codex)**: Melacak progres **28 Logam Khor-Vael** (logam belum pernah ditempa tampil sebagai siluet `???` dengan petunjuk asal & level), jumlah **Kombinasi Alloy unik**, **5 Fenomena Outcome**, dan **Kontrak Guild (`X/8`)**. Penemuan baru langsung diumumkan lewat badge **`✦ NEW CODEX`** di Step 6.
3. **Workshop & World Events**: Memberi kegunaan nyata bagi Guild Coins untuk membeli **Upgrade Palu Tempa (`T1 → T5`)** (menghilangkan *Tool Degradation*) dan **Pelatihan Thermal Control (`+3 TC`)** secara permanen.

### D. Siklus Dinamis 6 *World Events* (`src/data/worldEvents.ts`)
Mengadaptasi [[Siklus Dunia & World Events]] langsung ke dalam mesin matematika deterministik [[Blueprint - Metallurgy Math & Vault Parser]] dengan rotasi otomatis setiap **3 tempaan** (serta opsi pemilihan manual di tab Workshop):

| World Event | Tag Ringkas | Dampak Deterministik pada Simulasi |
| :--- | :--- | :--- |
| **Calm Forge Skies** | `Normal` | Kondisi standar tanpa modifier ekstrim (`1.0×`). |
| **Meteor Shower** | `Meteoric +` | Logam *Meteoric*: **`-10` Volatility** & **`+15%` Base Power**; `+10%` XP. |
| **Total Eclipse** | `Anomaly +12` | **`+12` Anomaly Mastery** & `+5` `C_metal` (ideal untuk [[Solarite]] × [[Lunar Silver]] / [[Magmaite]] × [[Froststeel]]); `+15%` XP, `+10%` Coin. |
| **Leyline Surge** | `Mana +15` | **`+15` Metal Mana Capacity (`C_metal`)** (meredam *Backpressure* Core) & **`+15%` Forge XP**. |
| **Calamity Drift** | `Coin +25%` | **`+25%` Nilai Jual & Hadiah Coin** + `+20%` XP, tetapi **`+10` Volatility** pada logam `T3+` (*high risk, high reward*). |
| **Dimensional Fracture** | `Cosmic -20 Vol` | Logam *Extraterrestrial & Abyssal*: **`-20` Volatility**, **`+10%` Base Power**, & `+6` Anomaly Mastery. |

---

## 4. Peta Modul Kode Utama (`forge-simulator/src/`)

- **Engine Matematika & Data**:
  - `src/utils/metallurgyMath.ts` — 4 kelompok rumus kegagalan deterministik + modifier *World Event* + *Core Soak* & *Streak*.
  - `src/utils/difficultyMath.ts` — Kalkulasi `forging_level` (`1–100`) & *Level Gap* (`ΔL`) untuk lebar zona optimal, kecepatan Timing Bar, dan *Sweet Spot*.
  - `src/utils/progressionMath.ts` — *Precision/Insight XP*, *Diminishing Returns*, *Auto Level-Up*, harga jual Guild, & biaya upgrade workshop.
  - `src/utils/saveState.ts` — Persistensi `localStorage` versi skema `2`.
  - `src/utils/forgeAudio.ts` — Web Audio API murni (ambient hearth, ducking, 4 timbre logam, combo pitch, UI foley).
  - `src/data/npcOrders.ts` & `src/data/worldEvents.ts` — Database 8 kontrak NPC & 6 World Events Khor-Vael.
- **Komponen HUD & Modal**:
  - `src/components/hud/CinematicStageBackdrop.tsx`, `TopMinimalHud.tsx`, `BlueprintLeftDrawer.tsx`, `RightCompactHud.tsx`, `CenterStageOverlay.tsx`, `BottomArpgBar.tsx`
  - `src/components/hud/OrderBoardModal.tsx`, `ArmoryCompendiumModal.tsx`, `src/components/ProfileDrawerModal.tsx`, `src/components/EnhancementPanel.tsx`

---

## 5. Gelombang C — Integrasi *The Forge Constellation* (Terimplementasi)

- [x] **Integrasi [[Blueprint - The Forge Constellation App]]**: Peta skill pasif radial **300+ node** bergaya *Path of Exile* (`ConstellationModal.tsx`, `treeGenerator.ts`, `graphEngine.ts`) telah tersambung langsung ke **Khor-Vael Forging Simulator** lewat tombol **Skills (`+FP`)** di `TopMinimalHud`:
  - **1 Level = 1 Forge Point**: Poin dari auto-leveling bisa langsung dibelanjakan pada 5 sektor radial, 20 *Notable Wheels*, 5 *Relic Sockets* beradius `210px`, dan 8 *Keystone* tepi luar.
  - **6 Starting Node Berbasis Ras**: Berpindah ras ([[08 - Ras, Fisiologi Tempa, & Politik Spesies]]) otomatis memindahkan *root node* graf & melakukan validasi *connected-component*.
  - **Koneksi Live ke Mesin Tempa**: Bonus *Thermal Control*, *Anomaly Mastery*, *Mana Capacity (`C_metal`)*, *AIS Reduction*, *Extra Rune Slots*, *Durability*, *Weight Reduction*, *Hammer Precision* (melebarkan *Sweet Spot* Timing Bar di Step 3), serta 8 *Keystone* langsung memengaruhi rumus deterministik `metallurgyMath.ts` & `difficultyMath.ts`, plus *Auto-Save* `localStorage` dan *Export/Import Build JSON*.

## 6. Gelombang D — *104 Painted Dark Fantasy PNG Icons & Hold-to-Quench* (Terimplementasi)

- [x] **104 Painted PNG Iconography Set (`256×256`)** bergaya bingkai perunggu-emas berbintang seragam:
  - `public/assets/skills/` (**56 PNG**): 6 *Starting Nodes*, 8 *Keystones*, 20 *Notable Nodes*, 7 *Relic Sockets/Cores*, dan 15 *Small Travel Nodes* dipasang langsung ke Canvas 60 FPS & Tooltip `ConstellationModal.tsx` via `skillIconMap.ts`.
  - `public/assets/metals/` (**28 PNG**): Seluruh 28 logam Khor-Vael dari [[Copper]] hingga [[Primordial Ore]], [[Thalassite]], [[Pelagium]], & [[Fulgurite-Gold]] tampil di *Blueprint Drawer*, *Right HUD*, dan *Compendium Codex* (siluet terkunci sebelum ditempa).
  - `public/assets/forms/` (**20 PNG**): Seluruh 19 *Target Forms* (Melee, Exotic/Kitbashing, Armor/Shield, Tools) + `shattered-slag.png` tampil di *Blueprint Drawer*, *Quench Altar*, *BDO Diamond Conduit AltarSlot*, dan *Armory Vault*.
- [x] **Step 4 — *Hold-to-Quench* Immersion Micro-Interaction**: Menahan `[SPACE]` atau tombol `HOLD TO QUENCH` mengisi *Immersion Depth* (`0–100%`); melepas di zona manis **`70%–92%`** memicu **Perfect Quench** (`-0.25 QSI` peredaman kejut termal + `+6 Hardness` + trait *Masterwork Immersion*).

## 7. Gelombang E — *Legends of Runeterra (LoR) RPG Architecture & Full Economy Loop* (Terimplementasi)

- [x] **Centralized GameState & Auto-Save (`src/store/useGameStore.tsx`)**: React Context + auto-save `localStorage` (`khorvael_lor_save_v3`) + Reset Save di Profile Drawer, dimulai bersih dari **Level 1 Apprentice** (`250` Coin, `10` Mana Stones, `100/100` Stamina, Hari ke-1, `Pickaxe Tier 1`, `44` Ingot awal: `24 Copper + 20 Iron`, `35` Ore, & stok *Affinity Stones*).
- [x] **Gated Mastery, Ingot Budget, & Failure Recovery (`src/data/economyData.ts`)**:
  - **Rank 1 (Lvl 1–15)**: T1 (`Copper`/`Iron`), *Dagger* (`2`), *Hatchet* (`3`), *Iron Pickaxe* (`4`), *Shortsword* (`5`).
  - **Rank 2 (Lvl 16–35)**: T2, *Steel Pickaxe* (`6`), *Greatsword* (`10`), *Kite Shield* (`10`), *Katana* (`7`).
  - **Rank 3 (Lvl 36+)**: T3–T5, *Full Plate* (`20`), *Mining Drill* (`12`), *Alloy*, *Core*, & *Kitbashing* (tersedia juga tombol toggle `CAMPAIGN / SANDBOX` di Top Header untuk uji bebas).
  - Pemotongan stok Ingot saat **IGNITE**, **Batch Smelt (`2 Ore → 1 Ingot`)**, serta **25% Scrap Recovery** jika gagal *Slag*.
- [x] **Resource-Based Enchantment (`ResourceEnchantPanel.tsx`)**: Konsumsi *Affinity Stone* (`Whetstone`, `Fire Stone`, `Volt Quartz`, `Frost Crystal`, `Void Essence`), cek sinergi deterministik (`+25%` *Resonant Synergy* vs *Thermal Shock*), dan kalkulasi ulang otomatis `sellPrice` (`(BiayaBahan + NilaiBatuAffinity) × FormMult × GradeMult × MarketTrendMult`).
- [x] **5-Tab Legends of Runeterra Locked `100vh` HUD (`src/components/lor/`)**:
  - `RuneterraPanel` (sudut chamfered `clip-path`, border 1px Brushed Gold `#C8AA6E`, ornamen diamond brass) + **Left Navigation Rail (`64px`)** 5 tab (`Forge`, `Quests`, `Constellation` embedded, `Market & Inventory`, `Mining`) + **TopLoRHeader** (*Next Day* cycle) + **Iconic Circular Mechanical Dial Button** (`IGNITE / PUMP / STRIKE / QUENCH / FORGE`) di pojok kanan bawah.

## 8. Gelombang F — *Living Idle Hub, Dynamic Scene Director, & Multi-Room Economy* (Terimplementasi)

- [x] **Dynamic Scene Director (`src/components/scene/SceneDirector.tsx`)**: Panggung fullscreen `h-screen w-screen overflow-hidden` dengan transisi *cross-fade 500ms*, *subtle mouse parallax*, vignette tepi, dan 60 FPS HTML5 Canvas ambient VFX terkalibrasi koordinat % di 5 lokasi:
  - **Home (`scene-home-hearth.jpg`)**: Bara & asap hangat perapian + kerlip lilin, pemulihan pasif **`+2 Stamina/detik`**, aktivitas *Minum Spiced Ale* (`-15 Coin`, `+20 Stamina`, buff **`Steady Hand`** pelebar *Sweet Spot*), *Baca Jurnal Konstelasi*, dan *Tidur / Next Day* (`HomeView.tsx`).
  - **Mining (`scene-mining-cave.jpg`)**: Debu gua, lentera gantung, kilau kristal amber & cyan, aksi **Mine** manual, serta toggle **Auto-Mine (Idle)** yang menggali otomatis tiap `2.6s` selama Stamina tersedia (`MiningView.tsx`).
  - **Smelting & Forging (`scene-forging-outdoor.jpg` → `forge-anvil-closeup.jpg`)**: Denyut cahaya api + bara di mulut tungku (`65% X, 52% Y`) & kuali *crucible* (`71% X, 70% Y`), uap bak *quench* (`11% X, 65% Y`), antrean **Real-Time Smelt Queue (`2 Ore → 1 Ingot`)** yang tetap berjalan di latar belakang lintas ruangan (`SmeltingView.tsx`), serta transisi *zoom + cross-fade* ke *Anvil Close-Up* saat fase mengetuk paron.
  - **Weapon Shop (`scene-weapon-shop.jpg`)**: Partikel debu emas di berkas sinar matahari jendela kiri, etalase **Auto-Customer NPC** (pelanggan datang otomatis tiap `~14s` membeli barang di rak dengan `+15%` bonus), *Quick Sell*, *Merchant*, *Gudang & Upgrade*, serta tab *Quest Board* terintegrasi (`MarketInventoryView.tsx`).
- [x] **Blacksmith Character Actor (`src/components/scene/BlacksmithActor.tsx`)**: 4 pose transparan hasil potongan presisi dari `blacksmith-poses-sheet.png` (`public/assets/chars/char-home.png`, `char-mining.png`, `char-forge.png`, `char-shop.png`) dengan animasi napas alami, *ground shadow*, ayunan aksi singkat saat bekerja, *status bubble* berbingkai emas, dan **`fade-out` otomatis** saat masuk *Anvil Close-Up* (Step 3).
- [x] **5-Location Navigation Rail & Cinema Mode (`[H]`)**: Navigasi kiri mencakup 5 lokasi utama (*Home*, *Mining*, *Smelt*, *Forge*, *Shop*) + dock *Skills* & *Quests*, dilengkapi tombol **Hide HUD / Cinema Mode (`[H]`)** di `TopLoRHeader.tsx` untuk menikmati seluruh ruangan dan animasi karakter secara penuh.

## 9. Gelombang G (Fase 3) — *Coin Smelting, Breakthrough Trials (7 NPC), & Tempering `+1–+99` + Annealing* (Terimplementasi)

- [x] **Coin Smelting & Risiko *Mint Defacement* (`SmeltingView.tsx`, `phase3Data.ts`)**: Tab `COIN SMELT` di ruang *Smelt* menerapkan mekanik [[Sistem Ekonomi & Lokasi Mining]] (`Copper 40c → 1 Copper Ingot`, `Silver 95c → 1 Silver Ingot`, `Gold 190c → 1 Gold Ingot`, `Platinum 420c → Noble Catalyst + 2 Mana Stone`) lengkap dengan meteran **Mint Heat (`0–100%`)**, sanksi **Treasury Inspection** (`-65 Coin` & `-8 Renown` jika mencapai `100%`), pendinginan `-20%` per *Next Day*, serta opsi *Clear Mint Heat*.
- [x] **Breakthrough Trials — 7 Penempa Legendaris (`QuestsView.tsx`, `useWorldDatabase.ts`)**: Membaca langsung 7 profil dari `engine-data/world_database.json` ([[Borin Anvil-Heart Kael]], [[Unit-00 The Clockwork Heretic]], [[Nerissa of the Atoll]], [[Magnar Iron-Lung]], [[Lyraen of the Spire]], [[Vaelen The Fractured Null]], & [[Valkor, The First Smith]]) menjadi 7 ujian berjenjang (*Trial I–VII*) dengan hadiah Coin, XP, Renown, Mana Stone, Affinity Stone, dan **Mentor Blessing (`+3%` Temper Rate permanen per Trial)**.
- [x] **Tempering `+1–+99`, *Annealing*, *Milestone Evolutions*, & *1-of-1 Synchronization* (`ResourceEnchantPanel.tsx`, `MarketInventoryView.tsx`)**: Mengimplementasikan [[Sistem Enhancement & Tempering (+1 to +99)]] secara penuh pada Step 6 Altar & seluruh item Armory:
  - 4 Fase Tempering (*Structural* `+1–30`, *Resonant Infusion* `+31–60`, *Over-Tempering* `+61–90`, *Singularity* `+91–99`), tombol *Stabilizer Flux* (`+18%` & anti-*Shatter*), dan **Annealing** untuk menghapus status `Stressed` & *Metal Fatigue*.
  - 4 tingkat kegagalan (*Thermal Slip*, *Metal Fatigue*, *Warping*, & *Catastrophic Shock* yang diselamatkan oleh Keystone *Kintsugi Doctrine*).
  - Pilihan interaktif **Milestone Evolution (`+25`, `+50`, `+75`, `+99`)** dan mode khusus **Akashic Synchronization (`0–100%`)** untuk artefak `1-of-1` (`Godly`/`Cosmic`).

## 10. Rencana Pengembangan Berikutnya (Fase 4)

> Rincian lengkap simulasi angka, 6 kritik gameplay/ekonomi, dan checklist perbaikan terdokumentasi di [[Analisis Kritis Gameplay, Simulasi Ekonomi, & Roadmap Fase 4 Khor-Vael]].

- [ ] **Balance & Economy Surgery (Fase 4A)**: Akses 28/28 logam di Campaign (7 zona mining + Barter Tier 3), perbaikan ROI *Coin Smelting* & *Tempering `+1–+99`*, *Daily Workshop Upkeep*, kompresi kurva XP, & sumber *Mana Stone* reguler.
- [ ] **Living Loop & Anti-Fatigue (Fase 4B)**: *Living Expedition Battle Report* saat *Next Day* (*Battle-Tested XP*), *Mastery Quick-Forge*, *Upgrade Tungku T1–T5*, & *Guided Objective Tracker*.
- [ ] **Visual Hibrida 2-Lapis & *Akashic Manifestation***: *Layered 2D Weapon Renderer* (`0ms`) + ritual *High-Tier AI Portrait* dengan *Collector Multiplier* (`×2.2–×5.0`) (lihat [[Blueprint - Layered Weapon Renderer & Akashic Manifestation (AI Portrait)]] dan pemilahan riset [[Riset Desain dan Pasar Game Blacksmith Kustomisasi Senjata]]).
- [ ] **Step 5 Interactive Rune Carving**: Micro-interaction menggambar pola Rune saat menyematkan ukiran.
- [ ] **Geopolitik 5 Negara & Reputasi Per-Faksi**: Diskriminasi rasial & diskon pajak antar 5 kota besar.
