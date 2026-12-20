---
title: "Desain Redesign UI & Proses - Anticipation Pause, Drawing Desk & 5-Stage Forge (Khor-Vael)"
type: "synthesis"
category: "LLM Wiki"
status: "Active"
created: "2026-12-17"
updated: "2026-12-17"
sources:
  - "wiki/syntheses/Desain Sistem Mining Dungeon - Scan, Strike & Pry (Khor-Vael).md"
  - "wiki/syntheses/Progress Pengembangan - Khor-Vael Forge Simulator & ANTIGRAVITY VN STUDIO.md"
  - "00-Core/Sistem Ekonomi & Lokasi Mining.md"
source_count: 3
tags:
  - llm-wiki
  - game-design
  - ui-ux
  - forging-pipeline
  - blueprint
  - anticipation-pause
  - diorama-ui
  - khor-vael
  - backlog
---

# Desain Redesign UI & Proses — *Anticipation Pause, Drawing Desk & 5-Stage Forge* (Khor-Vael)

> [!abstract] Status & Tujuan Dokumen
> **Status:** `APPROVED AS FEATURE BACKLOG` *(belum dieksekusi ke kode `forge-simulator/`)*.
> Dokumen ini mengarsipkan rancangan lengkap redesign alur & antarmuka **Khor-Vael Forge Simulator** yang telah divisualisasikan melalui 4 mockup image-by-image dan disetujui Creative Director sebagai fitur pengembangan berikutnya.

---

## 1. Alur Inti End-to-End (*Core Gameplay Flow*)

```mermaid
flowchart LR
    M["1. MINE<br/>Scan -> Strike & Pry<br/>Gacha Pause & Loot Cards"] --> D["2. HOME: DRAWING DESK<br/>Imajinasi, Design Intent<br/>& Blueprint Portfolio"]
    D --> S["0. SMELT<br/>Ore -> Ingot<br/>(Difficulty / Black Market)"]
    S --> F["3. FORGE WORKBENCH (1-4)<br/>Heat -> Shape -> Quench & Prep<br/>-> Hilt & Core Assembly"]
    F -->|"Cepat (T1 / Standar)"| STD["FINISH STANDARD"]
    F -->|"Masterwork"| R["4. STEP 5: REFINE & INFUSE<br/>Final Honing + Rune/Soul + Affinity<br/>-> Masterwork Reveal"]
```

---

## 2. Empat Pilar Fitur yang Dicatat

### Pilar 1 — *Anticipation Pause* (*Gacha Suspense*) & Floating Visual Loot
*(Melengkapi [[Desain Sistem Mining Dungeon - Scan, Strike & Pry (Khor-Vael)]])*
- **Prinsip Ritme Tunggu (*Pacing*)**:
  - Aksi berulang (*Strike* biasa): jeda singkat & renyah (**0.7–0.9 detik**) agar tetap taktil tanpa terasa lambat.
  - Aksi penentu (*Pry Ore* / *Quench* / *Masterwork Reveal*): jeda dramatis (**1.4–2.2 detik**) dengan bar progres berjalan (`MINING VEIN... 82%`).
- ***Gacha Tell* (Sinyal Warna Rarity)**: Saat bar hampir penuh, aura progres berpendar mengikuti kelas hasil (abu-abu/normal → biru/uncommon → emas-ungu/rare) untuk membangun ketegangan sebelum item muncul.
- **Notifikasi Loot Visual Non-Blocking**: Hasil tambang muncul sebagai kartu PNG bergambar (`+3 IRON ORE`, `+2 SILVER ORE`, `+1 VOLT QUARTZ (RARE)`) yang melayang keluar di atas urat batu sambil otomatis masuk ke `SATCHEL LOOT PREVIEW`.

### Pilar 2 — Pemisahan *Home: Drawing Desk* (Imajinasi & Perancangan Blueprint)
- **Identitas Ruang Terpisah**: Aktivitas merancang blueprint dikunci khusus di **`HOME → DRAWING DESK`**, terpisah total dari kegiatan fisik di tungku (`FORGE`) maupun tambang (`MINE`).
- **Pengalaman Berpikir & Merancang**:
  - **Blueprint Portfolio (Panel Kiri)**: Koleksi sketsa perkamen/siluet (`SWORD`, `MACE`, `SHIELD`, `SPEAR`) — dibuat sekali, lalu bisa langsung dipilih 1 klik saat masuk Forge.
  - **Kanvas Perkamen (Tengah)**: Menampilkan siluet teknis & proporsi rancangan lengkap dengan nama kustom pemain (contoh: `IRONHEARTH DAWNBLADE MK.I`), bukan render senjata jadi.
  - **Design Intent & Estimasi Bahan (Panel Kanan)**: Pemilihan karakter rancangan (`AGILE & SHARP`, `HEAVY IMPACT`, `RUNIC CHANNEL`, `KINETIC CORE`), estimasi bahan mentah (`Iron Ingots`, `Boar Leather`, dll.), dan tombol dial **`DRAFT SKETCH`**.

### Pilar 3 — Pipeline *5-Stage Realistic Forge* (Setelah `0. SMELT: Ore → Ingot`)
Urutan proses menempa disusun realistis mengikuti logika pandai besi sekaligus fleksibel untuk senjata tier awal maupun Masterwork:

| Tahap | Nama Tahap | Aktivitas & Logika Realistis |
| :--- | :--- | :--- |
| **0 (Pra-Forge)** | **`SMELT`** | Peleburan *Ore → Ingot* sesuai tingkat kesulitan logam (logam tingkat lanjut dapat diperoleh dari event / *Black Market* jika skill belum cukup). |
| **Step 1** | **`1. HEAT`** | Pemanasan ingot di tungku hingga suhu tempa optimal. |
| **Step 2** | **`2. SHAPE`** | Penempaan di paron mengikuti siluet blueprint yang dipilih dari Portfolio. |
| **Step 3** | **`3. QUENCH & PREP`** | Pencelupan ke bak pendingin (*Quench* dengan animasi uap + celah Kintsugi) dilanjutkan persiapan kasar adaptif (*Rough Bevel Grind* untuk bilah tajam, *Weight Balancing* untuk gada/palu, *Plate Planishing* untuk perisai/armor — **bukan** penajaman akhir sebelum gagang terpasang). |
| **Step 4** | **`4. HILT & ASSEMBLY`** | Pemasangan komponen organik & mekanis (`Grip`, `Leather Wrap`, `Power Core`). Di akhir tahap ini, senjata fisik selesai dan pemain mendapat dua pilihan: **`FINISH STANDARD`** (jalur cepat T1) atau **`CONTINUE TO REFINE`**. |
| **Step 5** | **`5. REFINE & INFUSE`** | Tahap opsional/Masterwork untuk mendorong kualitas ke puncak (rincian di Pilar 4). |

### Pilar 4 — *Step 5: Final Refining & Masterwork Reveal*
- **3 Socket Penyempurnaan Akhir** (terpisah tergantung spesialisasi build karakter):
  1. **`FINAL HONING`** — Penajaman & pemolesan akhir setelah gagang aman terpasang.
  2. **`RUNE & SOUL`** — Penanaman ukiran rune atau jiwa (*Vael*) yang memberi kemampuan unik di luar proses tempa biasa.
  3. **`AFFINITY`** — Penyematan batu afinitas unsur (misal `Volt Quartz`).
- **Masterwork Reveal**:
  - Tampilan senjata **besar & frameless (tanpa kotak frame)** dengan backlight dinamis sesuai tier kelas (Normal abu-abu hingga Mythic/Masterwork emas + arcane teal).
  - Kartu stat kanan menampilkan nama senjata, lencana Grade (`GRADE S+`), bar stat (`Attack Power`, `Sharpness`, `Durability`, `Resonance`), teks lore singkat, dan aksi akhir (`STORE IN ARMORY` / `LIST IN SHOP`).

### Pilar 5 — *2.5D Side-Cutaway Living Diorama* (Opsi A — Approved Visual Direction)
Mengganti latar belakang 2D statis/datar menjadi **ruang miniatur potongan samping (*side-cutaway dollhouse*)** yang hidup di atas latar obsidian gelap agar seluruh proses inti terasa taktil dan berdimensi:
- **Gaya Kamera Terpilih**: **Opsi A (*2.5D Side-Cutaway Diorama*)** — selaras langsung dengan seluruh sprite karakter ras yang sudah ada tanpa merombak perspektif isometrik penuh, sekaligus ringan di browser (layer PNG parallax + partikel CSS/Canvas).
- **Lapisan Kedalaman (*3–4 Layer Parallax*)**:
  1. *Back*: Dinding batu, jendela lengkung yang warna langitnya berubah dinamis mengikuti **`DAWN → NOON → DUSK → NIGHT`**.
  2. *Mid (Interactive Floor)*: Stasiun-stasiun fisik dengan **Diegetic Hotspots** yang berpendar saat di-hover dan bisa diklik langsung, plus karakter Blacksmith yang berpindah posisi ke stasiun aktif.
  3. *Foreground*: Fondasi batu potong, balok kayu atap, rantai besi gantung, dan percikan bara/uap di lapisan depan untuk efek *mouse-tilt parallax* halus.
- **Dynamic Camera Focus**: Saat pemain klik salah satu stasiun, kamera diorama melakukan **zoom-in & pan halus** fokus ke stasiun tersebut (membuka panel aksi/bar proses ringkas), lalu *zoom-out* kembali ke ruangan utuh saat selesai. HUD utama dijaga super ramping agar **80–85% layar** didominasi diorama.
- **Penerapan 4 Ruang Diorama**:
  - **`FORGE DIORAMA`**: 4 stasiun kiri-ke-kanan dalam 1 bengkel — `SMELTING FURNACE` → `ANVIL & HEARTH` (karakter menempa) → `QUENCH & GRIND` → `HILT & RUNE ALTAR`.
  - **`HOME DIORAMA`**: Pondok hangat dengan `Drawing Desk`, perapian `Hearth` (*Short Rest*), rak `VN Chronicle`, dan jendela real-time.
  - **`MINE DIORAMA`**: Irisan tebing tambang bertingkat (`Depth 1 → Depth 2 → Depth 3`) dengan urat ore tertanam langsung di dinding batu.
  - **`MERCHANT DIORAMA`**: Kios pasar dengan rak senjata tempaan pemain + sudut gang gelap yang menyala pada `DUSK / NIGHT` untuk `Black Market`.

---

## 3. Rencana Eksekusi Bertahap (Saat Siap Diimplementasikan)

1. **Fase A — Mining Anticipation Pause & Floating Visual Loot** (`forge-simulator/src/components/MiningView.tsx`, `useGameStore.tsx`)
   - Tambah state durasi tunggu (`0.7–0.9s` Strike, `1.4–1.8s` Pry), pendaran *Gacha Tell*, dan floating PNG loot cards di atas urat ore.
2. **Fase B — Home Drawing Desk Blueprint Designer** (`forge-simulator/src/components/HomeView.tsx`, `types/game.ts`)
   - Ubah panel blueprint di `HOME` menjadi *Drawing Desk* perkamen dengan `Design Intent`, nama rancangan kustom, dan `Blueprint Portfolio` siap pakai 1 klik di Forge.
3. **Fase C — 5-Stage Forge Workbench & Step 5 Masterwork Reveal** (`forge-simulator/src/components/ForgeView.tsx`, `CenterStageOverlay.tsx`)
   - Terapkan breadcrumb konsisten `1. HEAT → 2. SHAPE → 3. QUENCH & PREP → 4. HILT & ASSEMBLY → 5. REFINE & INFUSE`, jalur cepat `FINISH STANDARD` di Step 4, dan layar frameless closeup reveal di Step 5.
4. **Fase D — *2.5D Side-Cutaway Living Diorama* Stage** (`ForgeView.tsx`, `HomeView.tsx`, `MiningView.tsx`, `MerchantView.tsx`)
   - Migrasi latar belakang flat menjadi 4 diorama cutaway ber-layer dengan diegetic hotspot per stasiun, perpindahan posisi karakter, efek *mouse-tilt parallax*, zoom kamera fokus, dan tinting jendela `DAWN–NIGHT`.

> [!NOTE] Catatan Pertanyaan Terbuka Saat Mulai Eksekusi
> - Pastikan sprite karakter ras pemain tetap tampil di sisi kiri stage (di samping vein / tungku) agar representasi pemain tetap hadir.
> - Kunci label header 5 tahap secara konsisten di seluruh layar Forge (`1. HEAT | 2. SHAPE | 3. QUENCH & PREP | 4. HILT & ASSEMBLY | 5. REFINE & INFUSE`).

---

## Referensi Terkait
- [[Desain Sistem Mining Dungeon - Scan, Strike & Pry (Khor-Vael)]]
- [[Progress Pengembangan - Khor-Vael Forge Simulator & ANTIGRAVITY VN STUDIO]]
- [[Sistem Ekonomi & Lokasi Mining]]
- [[03 - Atlas Geografi & Ekosistem Bioma]]
