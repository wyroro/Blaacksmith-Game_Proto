---
title: "Sistem Disiplin Finishing & Meja Spesialis"
category: "Core Architecture"
type: "concept"
status: "Active"
created: "2026-12-15"
updated: "2026-12-15"
tags:
  - gamedev
  - finishing-benches
  - runesmith
  - tempering
  - organic-hilt
  - core-calibration
  - relay-forging
  - build-identity
---

# Sistem Disiplin Finishing & Meja Spesialis (*Forked Post-Forge Architecture*)

> [!abstract] Filosofi Anti-Mainstream: Identitas Build Sejak Awal
> Di dalam [[Konsep Game Engine|Khor-Vael]], **Tempering**, **Rune Carving**, **Organic Hilt Binding**, dan **Core Calibration** **DILARANG** disatukan menjadi satu layar *dropdown/checklist* seragam pasca-quenching. Setiap disiplin adalah **meja kerja terpisah (*Specialized Finishing Bench*)** dengan ritual fisik, risiko, dan keistimewaan unik yang ditentukan oleh **Ras awal** ([[08 - Ras, Fisiologi Tempa, & Politik Spesies]]) dan cabang **The Forge Constellation** ([[The Forge Constellation (Passive Web)]]).

---

## 1. Pemisahan Alur: *Universal Forging* → *Tempered Blank* → *4 Meja Disiplin*

```mermaid
flowchart LR
    A["Universal Forge\n(Blueprint -> Furnace -> Anvil -> Quench)"] --> B["Tempered Blank\n(Bilah / Rangka Jadi)"]
    B -->|"Jual / Pakai Langsung\n(Pure Steel)"| S["Armory / NPC Order"]
    B -->|"Bawa ke Meja Spesialis\n(Atau Relay Forging NPC)"| F1["🔥 Differential Tempering Bench\n(Pyro / Ferrok-Kin / Pelagian)"]
    B --> F2["⚡ Rune Carving & Ley-Circuit\n(Runesmith / Aethel-Born)"]
    B --> F3["🌿 Organic Hilt & Ergonomics\n(Hazard-Tailor / Manusia)"]
    B --> F4["⚙️ Core & Kinetic Calibration\n(Artificer / Kineti-Construct)"]
    F1 & F2 & F3 & F4 --> S
```

- **Bilah mentah hasil *Quench* sudah sah selesai** (*Tempered Blank*). Pandai besi pemula atau penganut *Pure Steel* tidak dipaksa melewati menu Rune atau Core.
- Untuk memoles senjata melampaui batas fana, pemain membawa bilah tersebut ke **salah satu atau beberapa Meja Disiplin Spesialis**.
- **Aturan Akses Build (*Build-Gated Mastery*)**:
  - Setiap ras & jalur awal otomatis membuka **Meja Disiplin Alaminya** dengan kontrol penuh (tanpa biaya sewa).
  - Untuk memakai meja di luar keahlian awal, pemain memiliki **2 pilihan strategis**:
    1. **Menyewa *Multi-Smith Relay Forging*** ([[Hierarki & Spesialisasi Penempa]]) ke faksi/NPC spesialis (*Konklaf Aethel*, *Ironbound Guild*, *Crater Scavengers*, *Pelagian Atoll*) dengan biaya *Coin + Mana Stone* dan risiko bagi reputasi; ATAU
    2. **Membuka cabang hibrida** pada [[The Forge Constellation (Passive Web)]] untuk membangun meja tersebut di bengkel sendiri.

---

## 2. Empat Meja Disiplin Spesialis & Ritual Uniknya

### A. 🔥 Meja *Differential Tempering & Hamon* (Domain: Pyro-Metallurgist / Ferrok-Kin & Pelagian)
- **Ritual *Clay-Coating (Hamon)* & *Thermal Gradient***: Bukan sekadar tombol *upgrade* probabilitas `+1..+99` ([[Sistem Enhancement & Tempering (+1 to +99)]]), pemain mengatur rasio perlakuan antara **Mata Bilah (*Edge*)** dan **Punggung Bilah (*Spine*)**:
  - **Razor Edge Bias** *(70–100% Edge)*: Ketajaman & *Crit/Pierce* ekstrem, namun *Durability* lebih tipis.
  - **Balanced Hamon** *(40–60%)*: Melahirkan pola ombak *Hamon* klasik dengan keseimbangan *EPI* & ketahanan.
  - **Fortress Spine Bias** *(0–30% Edge)*: *Durability* raksasa & tahan patah saat menangkis hantaman berat.
  - **Hydrostatic Pressure Mode** *(Eksklusif [[08 - Ras, Fisiologi Tempa, & Politik Spesies|Pelagian]])*: Mengganti panas dengan ruang tekanan air ekstrem (*0% Quench Shock* & bonus untuk [[Thalassite]] / [[Pelagium]]).
- **Keunggulan Mutlak dibanding Rune (*Pure Steel Advantage*)**:
  - Senjata yang ditempa lewat *Differential Tempering* **tanpa Rune/Core** menyandang status **Zero-Mana Pure Steel**: **kebal *Silence***, **kebal *Anti-Magic* [[Voidsteel]]**, bebas risiko *Resonance Backpressure*, dan menerima bonus penuh Keystone *Absolute Purity*.

---

### B. ⚡ Meja *Rune Carving & Ley-Circuit* (Domain: Runesmith / Aethel-Born — Sektor Utara)
- **Kenapa Rune Harus Terpisah & Luar Biasa**: Penanaman Rune ([[Wiki Rune & Ukiran]]) bukan sekadar stat tambahan, melainkan **operasi bedah energi berisiko tinggi** pada senjata yang sudah selesai ditempa!
- **Ritual *Precision Chisel & Ley-Flow Tracing***:
  - Pemain memahat simpul energi secara langsung di sepanjang bilah. **Etch Precision (`0–100%`)** menentukan besarnya amplifikasi kekuatan Rune dan apakah terjadi **Rune Backlash** (goresan meleset dapat meretakkan bilah *Grade S* yang sudah jadi!).
- **Sistem *Runeword Circuit Grammar* (Kalimat Sihir Luar Biasa)**:
  Menghubungkan **2 Rune secara berurutan** melahirkan *Runeword* berkemampuan dahsyat yang jauh melampaui proses tempa biasa:

| Rangkaian Rune (*Circuit*) | Nama *Runeword* | Efek Luar Biasa (Di Atas Tempa Biasa) | Nilai Jual |
| :--- | :--- | :--- | :---: |
| `Vael` → `Ignis` | **Solar Cleave** | Tebasan memancarkan gelombang api jarak menengah penembus zirah (`+45% EPI`) | `×1.45` |
| `Glacies` → `Zeth` | **Superconductor Shatter** | Membekukan target lalu meledakkan rantai petir bertegangan tinggi (`+50% EPI`) | `×1.50` |
| `Oros` → `Sanguis` | **Immortal Bulwark** | Menyerap darah musuh untuk memulihkan *Durability* senjata secara otomatis (`+42% EPI`) | `×1.42` |
| `Grav` → `Kronos` | **Delayed Singularity** | Hantaman bobot & luka tertunda 2 detik yang mustahil ditangkis (`+65% EPI`) | `×1.75` |
| `Nul` → `Vael` | **Quiet Severance** | Memutus mantra & segel sihir lawan dalam satu tebasan sunyi (`+55% EPI`, kompatibel [[Voidsteel]]) | `×1.60` |
| `Ael` → `Zeth` | **Tempest Conduit** | Menjadikan senjata penangkal & penyimpan petir berkecepatan ekstrem (`+40% EPI`) | `×1.38` |

---

### C. 🌿 Meja *Organic Hilt & Ergonomic Binding* (Domain: Hazard-Tailor / Armorsmith / Manusia)
- **Fungsi Nyata Material Organik** ([[Wiki Flora & Kayu Fantasi]], [[Wiki Fauna & Bagian Monster]], [[Wiki Material Manusia & Tabu]]): Bukan sekadar memilih kayu dari daftar untuk `+14% Attack`, melainkan menjawab **3 masalah fisika & keselamatan pengguna**:
  1. **Center of Gravity (*Balance Point*)**: Menggeser titik keseimbangan antara **Pommel-Heavy** *(ayunan cepat, presisi tinggi)*, **Neutral**, atau **Tip-Heavy** *(momentum tebas/hantam raksasa)*.
  2. **Hazard Insulation (*Wielder Safety*)**: Bilah panas ([[Magmaite]], [[Solarite]]) membutuhkan isolasi *Ember-Bark* atau *Ancient Dragonbone* agar tidak membakar tangan pemakainya; bilah super-padat ([[Tungsten]], [[Adamantite]]) membutuhkan *Wyvern Sinew* untuk meredam getaran (*Recoil*).
  3. **Symbiotic & Ego Binding**: Mengikat material *Fauna* atau *Tabu* (*Craftsman's Blood*, *Condensed Soul-Shard*) untuk membangkitkan *Ego* senjata—dengan risiko pelanggaran *The Flesh Edict* ([[04 - Hukum Sosial, Ekonomi, & Moralitas Tabu]]).

---

### D. ⚙️ Meja *Core Calibration & Kinetic Artifice* (Domain: Kinetic Artificer / Kineti-Construct — Sektor Barat Laut)
- **Ritual *Backpressure Valve & Torque Calibration***: Pemasangan 12 Core ([[Wiki Core & Modul Energi - Master Index]]) mengharuskan penempa menyeimbangkan *Core Energy Output* terhadap *Mana Conductivity* logam menggunakan *Venting Valve* atau *Torque Spring*:
  - **Under-Calibrated**: Output aman, tapi potensi *Core* hanya keluar `60%`.
  - **Harmonic Sweet-Spot**: Output `100%` + membuka **Active Mechanism Trait** (*Transformasi, Orbital Guard, Overcharge*).
  - **Over-Clocked**: Output `130%` dengan risiko *Mana Leak* / *Core Fracture*!

---

## 3. Matriks Akses Awal Berdasarkan Ras & Spesialisasi

| Ras Awal | Meja Terbuka Alami (*Native Mastery*) | Meja Lain (*Via Relay Forging / Constellation*) |
| :--- | :--- | :--- |
| **Manusia** *(The Tempered)* | **Organic Hilt & Ergonomics** + Diskon `-30%` biaya *Relay Forging* semua meja | *Differential Tempering*, *Rune Carving*, *Core Calibration* |
| **Ferrok-Kin** *(The Iron-Lunged)* | **Differential Tempering & Hamon** *(+15% Hamon Power)* | *Rune Carving* (biaya `+25%` di Konklaf), *Organic Hilt*, *Core Calibration* |
| **Aethel-Born** *(The Ley-Veined)* | **Rune Carving & Ley-Circuit** *(+1 Slot Rune, +12% Etch Precision)* | *Differential Tempering*, *Organic Hilt*, *Core Calibration* |
| **Kineti-Construct** *(The Self-Forged)* | **Core & Kinetic Calibration** *(+15% Tolerance Window, tanpa sinergi Blood)* | *Differential Tempering*, *Rune Carving*, *Organic Hilt (Non-Blood)* |
| **Pelagian** *(The Tide-Forged)* | **Differential Tempering (Hydrostatic)** + **Organic Hilt (Abyssal)** | *Rune Carving*, *Core Calibration* |
| **Star-Scarred** *(The Fractured)* | **Rune Carving (Void/Nul)** + **Core Calibration (Entropy)** | *Differential Tempering*, *Organic Hilt* |

---

## Navigasi Terkait
- [[Flowchart & Core Loop]] — Fase 4 (*Forked Finishing Benches*)
- [[Wiki Rune & Ukiran]] — Katalog 10 Rune & aturan *Runeword Circuit*
- [[Sistem Enhancement & Tempering (+1 to +99)]] — Integrasi *Differential Tempering* & `+1..+99`
- [[Hierarki & Spesialisasi Penempa]] — *Multi-Smith Relay Forging*
- [[08 - Ras, Fisiologi Tempa, & Politik Spesies]] — Fisiologi 6 Ras
- [[00-START-HERE]]
