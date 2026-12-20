---
title: "Evaluasi Studio & Peta Pengembangan Khor-Vael (Pasca-Disiplin & Living Hub)"
type: "synthesis"
category: "LLM Wiki"
status: "Active"
created: "2026-12-15"
updated: "2026-12-15"
sources:
  - "00-Core/Sistem Disiplin Finishing & Meja Spesialis.md"
  - "00-Core/Flowchart & Core Loop.md"
  - "wiki/syntheses/Analisis Kritis Gameplay, Simulasi Ekonomi, & Roadmap Fase 4 Khor-Vael.md"
  - "forge-simulator/src/App.tsx"
  - "forge-simulator/src/data/finishingBenches.ts"
  - "forge-simulator/src/data/economyData.ts"
source_count: 6
tags:
  - llm-wiki
  - synthesis
  - game-evaluation
  - studio-review
  - roadmap
  - game-design
---

# Evaluasi Studio & Peta Pengembangan Khor-Vael (Pasca-Disiplin & Living Hub)

> [!abstract] Ringkasan Penilaian Eksekutif
> Setelah penambahan **Meja Sketsa & Siluet Blueprint di `HOME`**, **4 Meja Disiplin Finishing Terpisah (`DISCIPLINE`) + *Runeword Circuits***, **4 Video Background MP4**, dan **3 Soundtrack Adaptif *Cross-Fade***, **Khor-Vael** telah melompat dari sekadar "simulator tempa" menjadi **prototipe RPG Crafting beridentitas kuat (Skor Keseluruhan: `8.3 / 10`)**. Namun, audit kode mendalam menemukan **5 friksi sistemik baru & lanjutan**—terutama tabrakan antara sistem baru (*Runeword/Hamon* Step 5) dengan sistem lama (*Affinity Stone/RNG Tempering* Step 6 & syarat *Quest*), terkuncinya 17 dari 28 logam di mode RPG, serta belum adanya pembuktian tempur nyata (*Living Expedition Report*) atas senjata yang dirancang pemain.

---

## 1. Scorecard Penilaian Game Saat Ini

| Dimensi Game | Skor | Kekuatan Utama | Titik Lemah Saat Ini |
| :--- | :---: | :--- | :--- |
| **1. Atmosfer, Audio & Visual UI** | **`9.3 / 10`** | HUD *Runeterra* 100vh konsisten, 4 video background hidup, 3 musik *cross-fade* per lokasi, SFX Web Audio & *hit-stop* `55ms`. | Step 3 Anvil di web masih gambar 2D statis (belum 3D interaktif seperti versi Godot). |
| **2. Identitas Crafting & Keunikan Build** | **`9.1 / 10`** | Loop *Belajar/Sketsa Siluet di Home → Praktek di Forge → 4 Meja Disiplin Spesialis* (Hamon, Runeword, Ergonomi Hilt, Kalibrasi Core) sangat anti-mainstream. | Sistem lama di Step 6 (*Affinity Stone* & *RNG Tempering `+1..+99`*) tumpang tindih dengan Meja Disiplin Step 5. |
| **3. Worldbuilding & Kedalaman Sistem** | **`9.5 / 10`** | 154 dokumen Obsidian saling terhubung (`0` broken links), hukum metalurgi 100% deterministik, 6 Ras punya konsekuensi nyata. | **17 dari 28 logam kanon** belum bisa ditambang/dibeli secara organik di mode RPG web. |
| **4. Ekonomi, Pacing & Balance** | **`6.8 / 10`** | *Ingot Budget*, *Recipe Scrolls*, & *Multi-Smith Relay Forging* memberi keputusan bermakna di awal game. | `NEXT DAY` gratis (stamina bisa di-spam), *Coin Smelting* kalah murah dari Merchant tanpa batas stok, tembok XP `Lvl 16→36` terlalu panjang. |
| **5. Payoff & Tujuan Akhir (*Endgame Loop*)** | **`7.2 / 10`** | 7 *Breakthrough Trials* NPC Legendaris & *Runeword* bernilai tinggi. | Senjata selesai ditempa hanya berakhir jadi angka Koin; belum ada **simulasi pertarungan/ekspedisi NPC** yang menguji desain senjata. |
| **6. Onboarding Pemain Baru (*FTUX*)** | **`7.4 / 10`** | Gembok `SKETSA DI HOME` & badge *Native Mastery* cukup komunikatif. | Belum ada *Guided Objective Tracker* 60 detik pertama untuk memandu urutan *Ras → Home Sketsa → Mine/Smelt → Forge*. |

---

## 2. Lima Temuan Kritis dari Audit Kode (Wajib Dibereskan untuk Naik Level)

### Temuan 1 — Tabrakan Sistem Baru (Step 5 `DISCIPLINE`) vs Sistem Lama (Step 6 `ALTAR` & `QUEST_POOL`)
> [!warning] Contradiction / System Disconnect di Kode Aktif
> - Di **Step 5 (`DISCIPLINE`)**, pemain mengukir `Rune Ignis` / *Runeword Solar Cleave* atau melakukan *Differential Tempering Hamon*.
> - Namun di `economyData.ts` (`doesArmoryItemMatchQuest`), kontrak seperti *"Pedang Pendek Bara Api (`reqAffinity: 'Fire'`)"* dan *"Bilah Konduktor Petir (`reqAffinity: 'Lightning'`)"* **hanya membaca `item.affinity` dari *Affinity Stone* Step 6**, sehingga senjata ber-Rune `Ignis`/`Zeth` dari Step 5 **ditolak oleh Quest Board** bila belum ditempel batu lagi di Step 6!
> - Selain itu, di `MarketInventoryView.tsx`, *Recipe Scroll* yang sudah dibeli/dipelajari belum diberi status `OWNED / LEARNED` (tombol beli masih bisa diklik walau state mengabaikannya).
> - **Solusi**: Satukan afinitas Rune/Runeword Step 5 langsung ke `item.affinity` (mis. `Ignis` → `Fire`, `Glacies` → `Cryo`, `Zeth` → `Lightning`, `Nul` → `Void`), jadikan Step 6 murni sebagai **Altar Penyelesaian, Uji Kualitas & Pameran/Penamaan**, dan tandai *Scroll* yang sudah dimiliki dengan gembok `✓ OWNED`.

### Temuan 2 — "Senjata Hebat Tanpa Panggung Pembuktian" (*Missing Combat/Expedition Payoff*)
- Ketika pemain merakit *Tip-Heavy Cleave* + *Ember-Bark Insulation* + *Runeword Delayed Singularity*, kepuasannya berhenti di angka harga jual (`×1.75 Coin`).
- **Solusi Paling Berdampak (*The Signature Hook*)**: Buat **Simulasi Ujian Senjata / *Living Expedition Report***:
  - Setiap senjata yang diserahkan ke NPC Order atau dikirim ke **Proving Grounds / Ekspedisi** diuji secara deterministik melawan profil ancaman nyata (mis. *Cangkang Basalt-Turtle* butuh `Blunt / Tip-Heavy`, *Zona Kaldera* butuh `Heat Insulation`, *Roh Leyline* butuh `Runeword`, *Inkuisitor Void* butuh `Zero-Mana Pure Steel`!).
  - Hasil ujian menampilkan **Log Pertarungan Singkat (3–4 baris dramatis)** dan menghadiahkan **Battle-Tested XP + Material Langka T3–T5** (atau bila desain salah, misal lupa pasang *Ember-Bark* pada bilah *Magmaite*, tangan petualang melepuh dan reputasi turun!). Ini langsung menghidupkan filosofi [[Kreativitas - Siklus Tanpa Henti dari Masalah Menuju Solusi]].

### Temuan 3 — 17 dari 28 Logam Masih Terkunci di Mode RPG
- `MINING_ZONES` baru memiliki 4 zona (`T1–T3`). Seluruh logam `T4–T5` dan logam samudra/keajaiban alam ([[Thalassite]], [[Pelagium]], [[Fulgurite-Gold]], [[Solarite]], [[Lunar Silver]], [[Chronosteel]], [[Primordial Ore]]) belum punya jalur akuisisi di luar tombol `FREE` (*Sandbox*).
- **Solusi**: Buka **7 Zona Tambang & Ekspedisi Lengkap (`T1–T5`)** + **Meja Barter Faksi Tier 3** (tukar *Mana Stone + Renown* untuk bijih kosmik sesuai [[Sistem Ekonomi & Lokasi Mining]]).

### Temuan 4 — Eksploitasi `NEXT DAY` Gratis & Ketimpangan Ekonomi
- `NEXT DAY` memulihkan `100` Stamina tanpa biaya operasional (*Upkeep*), sehingga Stamina untuk *Belajar di Home (`-15 STM`)* dan *Mining* tidak terasa langka.
- **Solusi**: Tambahkan **Biaya Operasional Bengkel Harian (*Daily Upkeep*)** + **Batas Stok Harian Merchant** (reset tiap ganti hari), sehingga *Mining*, *Home Study*, dan *Coin Smelting* masing-masing punya peran ekonomi yang tajam dan tidak saling mematikan.

### Temuan 5 — Strategi Dua Engine (Web React vs Godot 4.8 + Blender 3D)
- Sebagai *One-Man Studio*, menjaga dua codebase paralel tanpa pembagian peran yang tegas berisiko memecah fokus.
- **Solusi Strategis Studio**:
  - Jadikan **Versi Web (`forge-simulator/`)** sebagai **Vertical Slice & Design Testbed 100% Lengkap** (tempat mengunci *balance*, *onboarding*, ekonomi, & ekspedisi dengan iterasi super cepat — sekaligus bisa dipublikasikan di **itch.io / Web Demo** untuk mengumpulkan feedback pemain nyata!).
  - Setelah *loop* Web terbukti 10/10, baru lakukan **Porting Terkunci (*Feature-Locked Port*)** ke **Godot 4.8 + Blender 3D** untuk rilis komersial PC/Steam.

---

## 3. Peta Eksekusi Bertahap yang Direkomendasikan (3 Sprint Pengembangan)

1. **[x] Sprint 1 — *System Unification & Bug Polish* (Selesai)**:
   - Hubungkan otomatis Rune/Runeword Step 5 ke `item.affinity` agar sinkron 100% dengan `QUEST_POOL` & *Trials*.
   - Tandai `✓ LEARNED / OWNED` pada *Recipe Scrolls* di Merchant & rapikan tumpang tindih Step 5 vs Step 6.
   - Tambahkan **Guided Objective Banner** tipis bagi pemain `Lvl 1–5` (*Pilih Ras → Sketsa di Home → Praktek Tempa → Selesaikan Quest*).
2. **[x] Sprint 2 — *The Living Proof* (Selesai)**:
   - Bangun **Weapon Proving & Living Expedition Report** (`src/data/expeditionProving.ts` & tab `PROVING GROUNDS (6)` di `QuestsView.tsx`): 6 ekspedisi deterministik menguji *Hamon*, *Zero-Mana Pure Steel*, *Runeword Circuit*, *Ergonomi Gagang Organik*, dan *Kalibrasi Core*, menghasilkan kronik tempur 4 baris, bijih langka T2–T5, serta **Battle-Tested XP** yang terhubung ke syarat *Singularity Over-Tempering (`+91–+99`)*.
3. **[x] Sprint 3 — *Full 28-Metal Campaign & Economy Lock* (Selesai)**:
   - Seluruh **28/28 logam kanon** kini terbuka organik di mode RPG melalui **7 Zona Tambang (`T1–T5`)** + progresi **Pickaxe `T1–T5` (`Gravity-Rig`)** serta tab **`BARTER` (Meja Barter Faksi Tier 3)** di *Weapon Shop* (termasuk *Barter Relik 1-of-1* untuk [[Chronosteel]] & [[Primordial Ore]]).
   - Menambahkan **Daily Workshop Upkeep** (subsidi gratis s/d Hari 2 / Lvl 3 + proteksi *anti-softlock* `Bara Hemat`), **Stok Harian Merchant** (restock setiap `NEXT DAY`), serta penyeimbangan kurva XP mid-game (`Lvl 16–50`) yang memperhitungkan skala Ingot & meja *Discipline*.

---

## Navigasi Terkait
- [[Rencana Overhaul V2 - Khor-Vael Living Blacksmith UX & Animasi]]
- [[Sistem Disiplin Finishing & Meja Spesialis]]
- [[Analisis Kritis Gameplay, Simulasi Ekonomi, & Roadmap Fase 4 Khor-Vael]]
- [[Benchmark Review Game Blacksmithing & Pelajaran Desain untuk Khor-Vael]]
- [[Architecture - Khor-Vael Godot 4.8 Engine (Master Blueprint)]]
- [[00-START-HERE]] | [[index]] | [[log]]
