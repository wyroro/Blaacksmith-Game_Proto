---
title: "Wiki Core & Modul Energi - Master Index"
category: "Core Modules Catalog"
version: "1.0.0"
status: "Active"
tags:
  - core-module
  - trinity
  - master-index
  - khor-vael
---

# Wiki Core & Modul Energi — Master Index (`03-Cores/`)

> [!abstract] Pilar Pertama Arsitektur Trinity (`Core × Metal × Form`)
> Di dalam [[Arsitektur Trinity - Core Metal Weapon]], logam membentuk tulang dan bilah, sementara **Core** adalah jantung penggerak yang memberi *fungsi aktif*, torsi mekanis, medan gravitasi, resonansi elemen, atau penstabil polaritas. Pemasangan setiap Core tunduk mutlak pada hukum **Resonance Backpressure (`E_core − C_metal`)** pada [[Sistem Kegagalan Tempa & Kerusakan Material]] dan **Anti-Complexity Rule** pada [[Hukum Keterbatasan & Kemustahilan]].

---

## 1. Katalog 12 Core Kanon (`03-Cores/Entries/` — Terekspor ke `world_database.json`)

| # | Nama Core | Kelas Arketipe | Rarity / Tier | Afinitas | `E_core` | Power | Vol / AIS | Mekanis | Peran Utama |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | [[Kinetic Spring]] | [[Kinetic Core]] | `Rare` / `T2` | `Metal` | `20` | `+18` | `+6 / +4` | Ya | Pegas torsi penyimpan energi benturan & senjata transformasi |
| 2 | [[Wind Crystal]] | [[Arcane Core]] | `Rare` / `T2` | `Air` | `35` | `+16` | `+8 / +2` | Tidak | Penguat getaran akustik, biola sonik, & kecepatan ayun |
| 3 | [[Astral Crystal]] | [[Stellar Core]] | `Rare` / `T2` | `Starlight` | `40` | `+14` | `+5 / -4` | Tidak | Lensa spektrum panas, pembaca *Leyline*, & presisi tempa |
| 4 | [[Anti-Rad Core]] | [[Stabilizer Core]] | `Epic` / `T3` | `Earth` | `45` | `+15` | `-10 / -10` | Ya | Penyaring radiasi [[Calamity Ore]] & penstabil sirkuit panas-dingin |
| 5 | [[Magnetic Coil]] | [[Kinetic Core]] | `Epic` / `T3` | `Lightning` | `50` | `+24` | `+10 / +3` | Ya | Induktor medan magnet untuk pelat perisai orbital 360° |
| 6 | [[Aether Turbine]] | [[Aether Core]] | `Epic` / `T3` | `Aether` | `55` | `+28` | `+12 / +6` | Ya | Turbin tenaga tinggi untuk eksoskeleton, bor tambang, & gergaji rantai |
| 7 | [[Monster Heart]] | [[Sanguine Core]] | `Epic` / `T3` | `Blood` | `65` | `+32` | `+16 / +8` | Tidak | Jantung monster hidup pemicu *Symbiotic Bond* & *Lifesteal* |
| 8 | [[Gravity Node]] | [[Gravity Core]] | `Legendary` / `T4` | `Gravity` | `75` | `+38` | `+14 / +4` | Ya | Regulator *Weight-Inversion*, sabuk gravitasi, & peti orbit |
| 9 | [[Dual Polarity Core]] | [[Stabilizer Core]] | `Legendary` / `T4` | `Aether` | `80` | `+36` | `-12 / -18` | Tidak | Penengah dua logam *Opposing Polarity* untuk *Anomaly Forging* |
| 10 | [[Storm Heart]] | [[Thermal Core]] | `Legendary` / `T4` | `Lightning` | `85` | `+42` | `+18 / +6` | Tidak | Generator badai petir untuk *railgun* & tombak pemanggil petir |
| 11 | [[Void Heart]] | [[Void Core]] | `Legendary` / `T4` | `Void` | `88` | `+44` | `+22 / +10` | Tidak | Inti kehampaan penghisap mantra lawan & pemicu *Silence* |
| 12 | [[Dragon Stone]] | [[Thermal Core]] | `Mythos` / `T4` | `Fire` | `90` | `+48` | `+20 / +5` | Tidak | Jantung bara naga purba untuk pasak *piledriver* & bengkel portabel |

---

## 2. Sebelas Kelas Arketipe Core (`03-Cores/Classes/`)

Setiap modul Core di Khor-Vael dikelompokkan ke dalam 11 arketipe energi yang dirujuk pada [[Wiki Armor & Gear - Master Index]], [[Sistem Kitbashing & Kreativitas Bebas]], dan [[Library Sifat & Perilaku (Trait Matrix)]]:

| Kelas Core | Fokus Fungsi | Entri Kanon Perwakilan |
| :--- | :--- | :--- |
| [[Kinetic Core]] | Pegas torsi, piston mekanis, roda gigi, & induksi magnetik | [[Kinetic Spring]], [[Magnetic Coil]] |
| [[Thermal Core]] | Pembangkit api, tekanan uap pijar, & lonjakan badai termal | [[Dragon Stone]], [[Storm Heart]] |
| [[Aether Core]] | Penggerak turbin mana berdaya tinggi untuk eksoskeleton & alat berat | [[Aether Turbine]] |
| [[Arcane Core]] | Amplifikasi mantra, getaran sonik, & penyaluran *Leyline* | [[Wind Crystal]] |
| [[Gravity Core]] | Manipulasi massa, *Weight-Inversion*, & levitasi orbital | [[Gravity Node]] |
| [[Sanguine Core]] | Ikatan simbiotik darah, regenerasi, & kebangkitan *Ego* predator | [[Monster Heart]] |
| [[Stabilizer Core]] | Peredam radiasi, penyeimbang polaritas, & penekan *AIS* | [[Anti-Rad Core]], [[Dual Polarity Core]] |
| [[Stellar Core]] | Pembacaan spektrum astral, resonansi cahaya bintang & bulan | [[Astral Crystal]] |
| [[Void Core]] | Peniadaan sihir (*Anti-Magic*), *Silence*, & serapan ruang hampa | [[Void Heart]] |
| [[Spatial Core]] | Pembelokan jarak, *Spatial-Tether*, & lipatan ruang *Phase-Shift* | — *(Eksklusif anomali [[Aetherium Shard]] / [[Nebulite]])* |
| [[Temporal Core]] | Distorsi jeda waktu, *Stored-Action*, & *Afterimage* kronologis | — *(Eksklusif artefak [[Chronosteel]] `1-of-1`)* |

---

## 3. Hukum Pemasangan Core
1. **Resonance Backpressure (`BP = E_core − C_metal`)**: Bila `BP > 0` terjadi **Mana Leak**; bila `BP > 20` terjadi **Core Fracture** (kegagalan fatal yang **tidak** bisa diselamatkan oleh *Kintsugi Doctrine*). Rujuk [[Sistem Kegagalan Tempa & Kerusakan Material]].
2. **Anti-Complexity Rule**: Core bertipe mekanis (`is_mechanical: true`) akan hancur seketika bila dipasang ke logam `T4–T5` tanpa Keystone **Clockwork Heresy** ([[Hukum Keterbatasan & Kemustahilan]]).

---

## Navigasi Terkait
- [[00-START-HERE]]
- [[Arsitektur Trinity - Core Metal Weapon]]
- [[Ensiklopedia Item Dunia (Canonical Catalog)]]
- [[Sistem Kegagalan Tempa & Kerusakan Material]]
- [[Template - Core Entry]]
