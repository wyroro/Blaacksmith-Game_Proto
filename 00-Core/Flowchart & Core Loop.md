---
title: "Flowchart & Core Loop"
status: "Foundation"
tags:
  - gamedev
  - flowchart
  - core-loop
---

# Flowchart & Core Loop — Blacksmith & Crafting Engine

> [!abstract] Arsitektur Alur Dasar
> Dokumen ini memetakan **Core Gameplay Loop** serta **Logika Inti Metalurgi** sebagai fondasi perancangan sistem di dalam [[Konsep Game Engine|Blacksmith & Crafting Game Engine]]. Diagram disusun modular agar mudah diperluas saat fitur lanjutan ditambahkan.

---

## 1. Core Gameplay Loop (5 Fase)

```mermaid
flowchart TD
    F1["Fase 1: Mining & Akuisisi Material\n(Tambang Terrestrial/Meteoric/Extraterrestrial,\nCoin Smelting, Recipe Scrolls, atau Barter)"]
    F2["Fase 2: Belajar & Sketsa Ide di Rumah (HOME)\n(Meja Sketsa: Kumpulkan Sketch Insight, Baca Resep,\nGambar Blueprint Siluet -> Buka untuk Praktek)"]
    F3["Fase 3: Praktek Forging & Alloying (FORGE)\n(Pilih Blueprint Terpelajari, Tungku T1-T5,\nAnvil & Quenching -> Tempered Blank)"]
    F3_FAIL["Gagal Tempa / Slag\n(Recycled Scrap & Pengalaman Metalurgi)"]
    F4["Fase 4: Meja Disiplin Finishing Terpisah (Build-Gated)\n(Differential Tempering | Rune Carving Circuit |\nOrganic Ergonomic Hilt | Core Calibration / Relay Forging)"]
    F5["Fase 5: Ekonomi & Upgrade Bengkel\n(Jual via Coin / Mana Stone / Barter,\nNaikkan Renown, Upgrade Tungku, Anvil & Alat Tambang)"]

    F1 --> F2
    F2 --> F3
    F3 -->|Sukses / Anomaly Alloy| F4
    F3 -->|Shattered / Slag| F3_FAIL
    F3_FAIL -->|Analisis Kegagalan & Re-smelt| F1
    F4 --> F5
    F5 -->|Akses Bioma & Tier Lebih Tinggi| F1
```

---

## 2. Logika Inti Metalurgi (Alloying Decision Flow)

```mermaid
flowchart LR
    IN["Input Material\n(Logam A + Logam B)"] --> T_CHECK{"Cek Selisih\nThermal Tier (ΔT)"}

    T_CHECK -->|"ΔT <= 1\n(Sinkron)"| P_CHECK{"Cek Elemental\nPolarity"}
    T_CHECK -->|"ΔT == 2\n(Rentan Pisah)"| K_THERM{"Ada Thermal\nStabilizer?"}
    T_CHECK -->|"ΔT >= 3\n(Ekstrem)"| K_EXT{"Ada Katalis /\nRitual Anomaly?"}

    K_THERM -->|Ya| P_CHECK
    K_THERM -->|Tidak| OUT_UNSTABLE["Unstable Blend\n(Stat Puncak Tinggi,\nDurability & Stabilitas Turun)"]

    K_EXT -->|Tidak| OUT_SLAG["Shattered / Slag\n(Gagal Total,\nSisa 10-25% Scrap)"]
    K_EXT -->|Ya| K_ANOM

    P_CHECK -->|"Harmonic / Neutral\n(AIS <= 40)"| OUT_STD["Standard Alloy\n(Stabil, Sinergi Penuh,\nAman Di-Upgrade)"]
    P_CHECK -->|"Opposing / Paradoxical\n(AIS > 40)"| K_ANOM{"Cek Katalis &\nControlled Instability\n(Mana >= A + Master Forge)"}

    K_ANOM -->|"Terkendali di\nJendela Kritis"| OUT_ANOM["Anomaly Forging\n(Anomaly Alloy Langka\ndengan Efek Paradoks)"]
    K_ANOM -->|"Stabilizer Parsial\n(AIS 41-75)"| OUT_UNSTABLE
    K_ANOM -->|"Gagal Kontrol\n(AIS > 75)"| OUT_SLAG
```

---

## 3. Lima Pilar Game Engine

Setiap siklus permainan bertumpu pada lima pilar sistemik yang saling terikat di seluruh wiki:

| Pilar | Peran dalam Core Loop | Mekanik Kunci | Rujukan Dokumen |
| :--- | :--- | :--- | :--- |
| **1. Input** | Menyediakan bahan mentah, bijih, katalis, dan blueprint sebagai titik awal penempaan | Lokasi mining 3 asal (*Terrestrial*, *Meteoric*, *Extraterrestrial*), risiko bahaya tambang, kebutuhan *Mining Tools / Enviro-Suit*, serta suplai darurat *Coin Smelting* | [[Sistem Ekonomi & Lokasi Mining]], [[Wiki Logam - Master Index]] & [[Wiki Armor & Gear - Master Index]] |
| **2. Process** | Mengolah input melalui simulasi metalurgi nyata dari peleburan hingga *quenching* | Evaluasi 4 parameter (`Thermal Tier T1–T5`, `Mana Conductivity E–EX`, `Elemental Polarity`, `Structural Volatility`), risiko kerusakan logam/organik/Core/alat, *Salvage & Re-Smelting*, serta sistem material modular | [[Sistem Kompleksitas Metalurgi]], [[Sistem Kegagalan Tempa & Kerusakan Material]], [[Konsep Game Engine]] & [[Arsitektur Trinity - Core Metal Weapon]] |
| **3. Modifier** | Membelokkan, memperkuat, atau memutasi hasil tempaan melampaui batas standar | Katalis *Flux/Quench* ([[Wiki Katalis & Media Pendingin]]), 10 Rune ukiran ([[Wiki Rune & Ukiran]]), *Enchantment & Soul-Infusion* ([[Wiki Enchantment & Soul-Infusion]]), ritual **Anomaly Forging**, *Behavioral Traits*, & *Accessories* mitigasi debuff | [[Sistem Kompleksitas Metalurgi]], [[Wiki Katalis & Media Pendingin]], [[Wiki Rune & Ukiran]], [[Wiki Enchantment & Soul-Infusion]] & [[Library Sifat & Perilaku (Trait Matrix)]] |
| **4. Output** | Melahirkan peralatan unik dengan identitas, statistik, risiko, dan sejarah tersendiri | Hasil *Standard Alloy* hingga *Anomaly Alloy*, senjata, Armor 3-Lapis/Shields/Tools, kreasi *Freeform Kitbashing*, sistem Enhancement `+1` s/d `+99` (*Milestone Evolution* & *Annealing*), serta **Synchronization (`0–100%`)** untuk tier `Godly`/`Cosmic` (`1-of-1`) | [[Konsep Game Engine]], [[Sistem Enhancement & Tempering (+1 to +99)]], [[Wiki Armor & Gear - Master Index]] & [[Sistem Kitbashing & Kreativitas Bebas]] |
| **5. Progression** | Mengubah hasil tempaan menjadi modal, reputasi, dan akses menuju tier kosmik | Ekonomi 3-lapis (`Coin` → `Mana Stone` → `Barter/Renown/Kontrak`), *Living Feedback Loop* pesanan NPC, reputasi 5 Faksi, 5 *World Events* dinamis, kenaikan 6 Peringkat Penempa (*Apprentice* → *Forge-Ascendant*), & peningkatan tungku (`T1`→`T5`) | [[Sistem Ekonomi & Lokasi Mining]], [[Sistem NPC Customer & Order Bengkel]], [[Faksi & Wilayah Dunia]], [[Siklus Dunia & World Events]] & [[Hierarki & Spesialisasi Penempa]] |

---

## 🚧 Area Pengembangan Berikutnya

Checklist fitur yang direncanakan untuk diintegrasikan ke dalam flowchart dan arsitektur engine pada iterasi berikutnya:

- [x] **Sistem Peringkat, Spesialisasi & Kolaborasi Penempa**: 6 Hierarki Rank (*Apprentice* s/d *Forge-Ascendant*), 5 Cabang Spesialisasi, & *Multi-Smith Relay Forging* (lihat [[Hierarki & Spesialisasi Penempa]]).
- [x] **Sistem NPC & Customer Request**: 3 tipe pesanan berbasis masalah, *Living Feedback Loop*, & 5 Faksi utama dunia (lihat [[Sistem NPC Customer & Order Bengkel]] dan [[Faksi & Wilayah Dunia]]).
- [x] **Minigame Tempa (*Interactive Forging*)**: Mekanik kontrol suhu tungku + *Core Soak*, ritme palu + `55ms` *Hit-Stop* & *Perfect Streak*, *Fold & Flux*, *Quenching* QSI, dan *World Events* telah diimplementasikan di aplikasi simulator (lihat [[Implementasi - Khor-Vael Forging Simulator (Studio HUD, Gelombang A & B)]]).
- [x] **Sistem Enchantment, Soul-Infusion & Rune Carving**: 10 Rune ukiran berbasis *Mana Conductivity* (`E–EX` + pengecualian [[Voidsteel]]) dan 7 *Enchantment & Soul-Infusion* (lihat [[Wiki Rune & Ukiran]] dan [[Wiki Enchantment & Soul-Infusion]]).
- [x] **Sistem Armor, Shields, Accessories & Craftsman/Mining Gear**: Fondasi 3 lapisan modular, mitigasi debuff logam ekstrem, & alat ekstraksi/tempa (lihat [[Wiki Armor & Gear - Master Index]]).
- [x] **Freeform Kitbashing & Infinite Trait System**: Arsitektur 3 lapisan rakit bebas, 6 kategori non-konvensional, matriks sifat unik, & penyeimbang hukum keterbatasan (lihat [[Sistem Kitbashing & Kreativitas Bebas]], [[Library Sifat & Perilaku (Trait Matrix)]], dan [[Hukum Keterbatasan & Kemustahilan]]).
- [x] **Sistem Blueprint & Arsitektur Senjata (`02-Weapons/`) & Modul Inti (`03-Cores/`)**: Katalog 23 senjata kanon di [[Ensiklopedia Item Dunia (Canonical Catalog)]] serta 12 Core Kanon & 11 Kelas Energi di [[Wiki Core & Modul Energi - Master Index]] untuk [[Arsitektur Trinity - Core Metal Weapon]].
- [x] **Katalog Katalis, Flux & Media Quenching**: 8 Katalis *Flux* dan media *Quench* (`Pine-Resin Oil` hingga `Primordial Ash`) yang mengubah kurva *Alloy Instability Score* (lihat [[Wiki Katalis & Media Pendingin]]).
- [x] **Progresi Bengkel & Fasilitas Tungku (`T1–T5`)**: Alur upgrade infrastruktur dari *Charcoal Hearth* (`T1`) hingga *Singularity Anvil* (`T5`) serta 4 stasiun *Living Hub* (lihat [[06 - Infrastruktur Tungku & Arsitektur Bengkel (T1-T5)]]).
- [x] **World Events & Singularity Registry**: 5 *World Events* dinamis (*Meteor Shower*, *Total Eclipse*, *Leyline Surge*, *Calamity Drift*, *Dimensional Fracture*) yang memengaruhi tambang, pasar, & *Anomaly Forging* (lihat [[Siklus Dunia & World Events]]).

---

## Navigasi Inti
- [[00-START-HERE]]
- [[Konsep Game Engine]]
- [[Arsitektur Trinity - Core Metal Weapon]]
- [[Sistem Kompleksitas Metalurgi]]
- [[Sistem Kegagalan Tempa & Kerusakan Material]]
- [[Sistem Enhancement & Tempering (+1 to +99)]]
- [[Sistem Disiplin Finishing & Meja Spesialis]]
- [[Sistem Ekonomi & Lokasi Mining]]
- [[Wiki Logam - Master Index]]
- [[Wiki Core & Modul Energi - Master Index]]
- [[Ensiklopedia Item Dunia (Canonical Catalog)]]
- [[Primordial Weapons - The Unforged]]
- [[06 - Infrastruktur Tungku & Arsitektur Bengkel (T1-T5)]]
- [[Wiki Armor & Gear - Master Index]]
- [[Sistem Kitbashing & Kreativitas Bebas]]
- [[Library Sifat & Perilaku (Trait Matrix)]]
- [[Hukum Keterbatasan & Kemustahilan]]
- [[Wiki Katalis & Media Pendingin]]
- [[Wiki Rune & Ukiran]]
- [[Wiki Enchantment & Soul-Infusion]]
- [[Hierarki & Spesialisasi Penempa]]
- [[Sistem NPC Customer & Order Bengkel]]
- [[Faksi & Wilayah Dunia]]
- [[Siklus Dunia & World Events]]
- [[Implementasi - Khor-Vael Forging Simulator (Studio HUD, Gelombang A & B)]]
