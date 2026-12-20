---
title: "Analisis Kritis Gameplay, Simulasi Ekonomi, & Roadmap Fase 4 Khor-Vael"
type: "synthesis"
category: "LLM Wiki"
status: "Active"
created: "2026-12-15"
updated: "2026-12-15"
sources:
  - "forge-simulator/src/utils/progressionMath.ts"
  - "forge-simulator/src/data/economyData.ts"
  - "forge-simulator/src/data/phase3Data.ts"
  - "forge-simulator/src/store/useGameStore.tsx"
source_count: 4
tags:
  - llm-wiki
  - synthesis
  - game-balance
  - economy
  - playtest-critique
  - roadmap
  - phase-4
---

# Analisis Kritis Gameplay, Simulasi Ekonomi, & Roadmap Fase 4 Khor-Vael

> [!abstract] Executive Summary
> Simulasi playthrough kuantitatif terhadap build aktif `forge-simulator/` (pasca-Fase 3) menunjukkan bahwa **loop tempa inti (Step 2–4)** sudah sangat memuaskan secara taktil, namun ditemukan **6 celah kritis pada ekonomi, pacing XP, akses 28 logam, dan motivasi endgame** yang membuat pemain *Campaign* berisiko *burnout* atau mentok sebelum menyentuh konten terbaik *Khor-Vael*. Dokumen ini membukukan seluruh temuan beserta blueprint solusi siap eksekusi untuk **Fase 4 (*Gameplay Balance & Living Loop Overhaul*)**.

---

## 1. Simulasi Playthrough Kuantitatif (Berdasarkan Kode Aktif)

### A. Data Kurva XP & Profitabilitas Riil (`progressionMath.ts` & `economyData.ts`)

| Rentang Level | Total XP Dibutuhkan | Rata-Rata XP / Level | Perkiraan Jumlah Tempaan | Catatan Pacing |
| :--- | :---: | :---: | :---: | :--- |
| `Lvl 1 → 16` (*Apprentice → Journeyman*) | `2.557 XP` | `~170 XP` | `~28–35×` | Masih nyaman bila dibantu kontrak awal |
| `Lvl 16 → 36` (*Journeyman → Master*) | `8.345 XP` | `~417 XP` | `~75×` | **Titik awal *grinding wall* & kelelahan minigame** |
| `Lvl 36 → 52` (*T3 → T4 Gate*) | `11.085 XP` | `~693 XP` | `~90×` | Terlalu lama sebelum menyentuh `T4` (*Solarite*, *Adamantite*) |
| `Lvl 52 → 70` (*T4 → T5 Gate*) | `17.423 XP` | `~968 XP` | `~120×` | Risiko *burnout* tinggi di mode *Campaign* |
| `Lvl 70 → 100` (*Mythic → Ascendant*) | `41.258 XP` | `~1.375 XP` | `~220×` | Mustahil dicapai secara organik tanpa *Battle-Tested XP* |

### B. Margin Profit Tempa vs Biaya Merchant (`T1 Iron = 14c/ingot`)

| Blueprint | Biaya Ingot | Modal Beli Ingot | Jual Grade `B` | Jual Grade `A` | Jual Grade `S` | Catatan Ekonomi |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Dagger** | `2` | `28c` | `25c` (**`-3c` Rugi**) | `32c` (`+4c`) | `40c` (`+12c`) | **Rugi jika Grade B**; pemain pemula terhukum |
| **Hatchet** | `3` | `42c` | `42c` (`0c`) | `52c` (`+10c`) | `65c` (`+23c`) | Margin terlalu tipis |
| **Shortsword** | `5` | `70c` | `79c` (`+9c`) | `99c` (`+29c`) | `124c` (`+54c`) | Jauh lebih dominan dibanding Dagger/Hatchet |
| **Greatsword** | `10` | `140c` | `220c` (`+80c`) | `277c` (`+137c`) | `346c` (`+206c`) | Sehat, tapi terkunci di `Lvl 16` |

### C. Anomali ROI *Coin Smelting* & *Tempering*
- **Coin Smelting (`phase3Data.ts`)**: Melebur `Copper Coin` butuh **`40 Coin` + `+14% Mint Heat`** untuk `1 Copper Ingot`, sedangkan Merchant menjual `6 Copper Ingot = 72 Coin` (**`12 Coin/Ingot`**, legal, `0%` risiko).
- **Tempering `+0 → +25`**: Memakan **`1.425 Coin`** (belum termasuk biaya *Annealing*), namun harga jual hanya naik **`×1.25`** (`+30c` s/d `+80c` di T1/T2 → **rugi bersih >1.300 Coin**).

---

## 2. Enam Kritik Kritis (Akar Masalah Gameplay)

> [!warning] Prioritas Masalah yang Menghambat Kesenangan Pemain
> 1. **Dead-End 17 dari 28 Logam di Mode Campaign**: `MINING_ZONES` baru memiliki 4 tambang (hanya men-drop **11 logam**), dan `MERCHANT_CATALOG` hanya menjual 4 logam. Sebanyak **17 logam kanon** ([[Gold]], [[Tungsten]], [[Mythril]], [[Bloodstone Iron]], [[Meteoric Iron]], [[Iridium]], [[Aetherium Shard]], [[Calamity Ore]], [[Lunar Silver]], [[Solarite]], [[Neutronium]], [[Nebulite]], [[Chronosteel]], [[Primordial Ore]], [[Thalassite]], [[Pelagium]], [[Fulgurite-Gold]]) tidak bisa diperoleh secara organik tanpa tombol *Sandbox*.
> 2. **Ekonomi Terbalik (*Coin Smelting* & *Tempering* Merugi)**: Tanpa pembatasan stok Merchant / bonus *Royal-Alloy Purity* dan tanpa kurva ROI *sellPrice* Tempering yang eksponensial, kedua sistem keren tersebut secara matematis menjadi *trap* bagi pemain rasional.
> 3. **Tembok XP & *Repetition Fatigue***: Mengulang minigame penuh (Furnace → 6–8× Strike → Quench) puluhan kali hanya untuk *Iron Dagger* / kontrak rutin memicu kejenuhan sebelum pemain mencapai `T3–T5`.
> 4. **Exploit Spam `NEXT DAY` & Stamina Tak Bernilai**: `NEXT DAY` 100% gratis → langsung memulihkan `100/100` Stamina, menjual rak `+15%`, menurunkan *Mint Heat* `-20%`, dan memutar *Market Trend*. Akibatnya *Spiced Ale* (`-15c`) dan *Clear Mint Heat* (`-80c`) kehilangan bobot strategis.
> 5. **Angka `EPI` Terasa Abstrak (Belum Ada *Living Combat Feedback*)**: Senjata `+25` / *Anomaly* / *Affinity* langsung hilang setelah dijual atau diserahkan ke kontrak—belum ada simulasi ekspedisi NPC ([[Sistem NPC Customer & Order Bengkel]]) yang mengembalikan laporan pertempuran, *Battle-Tested XP*, dan *rare drop*.
> 6. **Mana Stone Bottleneck & Sistem Kurang Mengunci**: *Tempering `+31–+99`* dan *Stabilizer* mengonsumsi banyak *Mana Stone*, namun pasokan *Mana Stone* sangat minim; selain itu **Upgrade Tungku `T1–T5`** ([[06 - Infrastruktur Tungku & Arsitektur Bengkel (T1-T5)]]) belum hadir secara fisik di simulator.

---

## 3. Blueprint Solusi — Roadmap Fase 4 (*Gameplay Balance & Living Loop Overhaul*)

### A. *Quick Wins* — Balance & Economy Surgery
- [ ] **Akses 100% dari 28 Logam di Mode Campaign**:
  - Tambahkan **3 Zona Mining/Ekspedisi baru** (`Abyssal Trench T4`, `Solar & Lunar Rift T4`, `Akashic Singularity T5`) + lengkapi tabel drop zona `T1–T3` (*Gold*, *Tungsten*, *Mythril*, *Bloodstone Iron*, *Meteoric Iron*, *Iridium*).
  - Tambahkan tab **Barter Tier 3 / Black Market** di *Shop* (tukar **Mana Stone + Renown** untuk logam `T3–T5` sesuai [[Sistem Ekonomi & Lokasi Mining]]).
  - Tambahkan sumber **Mana Stone** reguler (drop tambang `T2–T5` + bonus penjualan karya Grade `S`).
- [ ] **Perbaikan ROI *Coin Smelting* & *Tempering `+1–+99`***:
  - Batasi stok harian *Ingot* di Merchant (reset setiap *Next Day*) + berikan bonus **`Royal Mint Purity (+8 Quality)`** pada ingot hasil *Coin Smelting*, sehingga *Coin Smelting* menjadi taktik *clutch* berisiko tinggi yang benar-benar berguna.
  - Pangkas biaya Coin Tempering Fase 1 (`+1–+30`) sebesar `~50%` dan naikkan skala *sellPrice* Tempering secara eksponensial (`+10` ≈ `×1.8`, `+25` ≈ `×3.5`, `+50` ≈ `×7.5`, `+99` ≈ `×25`).
  - Naikkan margin *Dagger* / *Hatchet* Grade `B` agar tidak pernah rugi terhadap harga bahan baku.
- [ ] **Tutup Exploit `NEXT DAY` (*Daily Workshop Upkeep*)**:
  - Terapkan **Biaya Operasional Harian** sesuai tier bengkel (`15c` di T1 → `80c` di T4) saat klik `NEXT DAY` + tampilkan rincian *Upkeep* di *Day Report*, agar manajemen Stamina, *Home Regen*, *Spiced Ale*, dan *Clear Mint Heat* kembali strategis.
- [ ] **Kompresi Kurva XP & Pembukaan Tier Lebih Awal**:
  - Rampingkan kurva XP mid-game (`~40%` lebih cepat) dan geser *unlock* logam menjadi `T2: Lvl 10`, `T3: Lvl 24`, `T4: Lvl 42`, `T5: Lvl 60` agar pemain menikmati *Cores*, *Alloy*, dan *Anomaly Forging* dalam 20–30 menit pertama.

### B. *Core Fun Upgrades* — Sistem Pengikat Emosional & Anti-Bosan
- [ ] **Living Expedition Battle Report (*Next Day Feedback Loop*)**:
  - Setiap senjata yang dijual di *Shop* atau diserahkan ke kontrak dicatat dalam antrean ekspedisi NPC dan menghasilkan **Battle Report** pada `NEXT DAY` berdasarkan `EPI`, *Durability*, *Affinity*, *Temper Level*, & status `Stressed`:
    - *Kemenangan Heroik*: **`+Battle-Tested XP`**, **`+Renown`**, & peluang **Rare Drop** (*Mana Stone* / *Affinity Stone* / bijih langka).
    - *Kegagalan Medan* (barang rapuh / *Unstable* / *Stressed*): **`-Renown`** & peringatan reputasi bengkel.
- [ ] **Mastery Quick-Forge (Anti *Repetition Fatigue*)**:
  - Setelah menempa pasangan `Form + Logam` sebanyak `3×` dengan Grade `A/S`, buka tombol **`⚡ QUICK FORGE`** untuk produksi rutin resep tersebut; minigame penuh tetap wajib untuk *Tier baru*, *Alloy baru*, *Anomaly Forging*, dan *Breakthrough Trials*.
- [ ] **Infrastruktur Tungku `T1 → T5` & *Guided Objective Tracker***:
  - Implementasikan 5 tingkatan upgrade tungku sesuai [[06 - Infrastruktur Tungku & Arsitektur Bengkel (T1-T5)]] (*Charcoal Hearth* → *Singularity Anvil*) yang memperlebar *Optimal Heat Window* & membuka logam tier tinggi.
  - Tambahkan **1 baris Guided Objective Tracker** di Top HUD bagi pemain baru (`Lvl 1–10`) agar alur belajar 60 detik pertama mulus tanpa kebingungan.
- [ ] **Adopsi Mekanik Terbaik Riset Benchmark ([[Benchmark Review Game Blacksmithing & Pelajaran Desain untuk Khor-Vael]])**:
  - **Apprentice Assistant**: Rekrut murid bengkel di rank *Journeyman+* untuk mengerjakan pesanan rutin `T1–T2`.
  - **VIP Collector Haggling (Khusus `Grade S` / *Anomaly* / *Kintsugi*)**: Negosiasi singkat `1–2` ronde berhadiah `+35% Coin` tanpa membebani penjualan harian.
  - **Edge-vs-Balance Tuning Slider (Step 5)** & **Komisi Dilema 5 Negara** (*Bladesong-style*).

---

## 4. Halaman Wiki Terkait
- [[Riset Desain dan Pasar Game Blacksmith Kustomisasi Senjata]]
- [[Blueprint - Layered Weapon Renderer & Akashic Manifestation (AI Portrait)]]
- [[Benchmark Review Game Blacksmithing & Pelajaran Desain untuk Khor-Vael]]
- [[Implementasi - Khor-Vael Forging Simulator (Studio HUD, Gelombang A & B)]]
- [[Audit Menyeluruh Obsidian Vault & Paritas Engine Khor-Vael]]
- [[06 - Infrastruktur Tungku & Arsitektur Bengkel (T1-T5)]]
- [[Sistem Ekonomi & Lokasi Mining]]
- [[Sistem Enhancement & Tempering (+1 to +99)]]
- [[Sistem NPC Customer & Order Bengkel]]
- [[Sistem Leveling & Spesialisasi Langka]]
- [[Kreativitas - Siklus Tanpa Henti dari Masalah Menuju Solusi]]

## Navigation
- [[00-START-HERE|Vault Dashboard]]
- [[index|Master Wiki Index]]
- [[log|Wiki Operation Log]]
