---
title: "Arsitektur Trinity - Core Metal Weapon"
category: "Core Architecture"
status: "Foundation"
tags:
  - core
  - trinity
  - architecture
  - modular
---

# Arsitektur Trinity — Core × Metal × Form (Weapon & Gear)

> [!abstract] Prinsip Desain Trinity
> Setiap peralatan yang ditempa di dalam [[Konsep Game Engine|Blacksmith & Crafting Game Engine]] bukan sekadar gabungan angka stat, melainkan hasil persilangan tiga pilar modular: **Core (`03-Cores/`)** sebagai sumber fungsi & energi aktif, **Metal (`01-Metals/`)** sebagai tubuh fisik & hukum metalurgi, serta **Form (`02-Weapons/` & `04-Armor-and-Gear/`)** sebagai arsitektur mekanis akhir.

---

## 1. Diagram Relasi Trinity

```mermaid
flowchart LR
    CORE["1. CORE (03-Cores)\nEnergi Penggerak, Fungsi Aktif,\n& Mitigasi Debuff"]
    METAL["2. METAL (01-Metals)\nThermal Tier, Mana Conductivity,\nPolarity, Volatility & Base Stats"]
    SYN{"Evaluasi Metalurgi &\nKompatibilitas Modular"}
    WEP["3A. WEAPON FORM (02-Weapons)\nBlade, Polearm, Hammer, Ranged,\nCatalyst & Anomaly Weapon"]
    GEAR["3B. ARMOR & GEAR FORM (04-Armor-and-Gear)\nArmor 3-Lapis, Shields, Accessories,\n& Craftsman/Mining Tools"]

    CORE --> SYN
    METAL --> SYN
    SYN --> WEP
    SYN --> GEAR
```

---

## 2. Tiga Pilar Penyusun Peralatan

| Pilar | Direktori / Indeks | Peran Sistemik | Keterangan |
| :--- | :--- | :--- | :--- |
| **1. Core** | [[Wiki Core & Modul Energi - Master Index]] (`03-Cores/` — 12 Core Kanon & 11 Kelas) | Menentukan perilaku mekanis aktif (*Kinetic*, *Thermal*, *Gravity*, *Arcane*, *Spatial*, *Void*, *Temporal*, *Sanguine*) | Mengubah peralatan pasif menjadi eksoskeleton, perisai orbital, alat tambang berenergi, atau jimat penyeimbang debuff |
| **2. Metal** | [[Wiki Logam - Master Index]] (`01-Metals/` — 28 Logam) | Menentukan berat, durabilitas, kekerasan, volatilitas, polaritas elemen, dan hasil penggabungan | Tunduk sepenuhnya pada [[Sistem Kompleksitas Metalurgi]] dan diperoleh melalui [[Sistem Ekonomi & Lokasi Mining]] |
| **3. Form (Weapon & Armor/Gear)** | [[Ensiklopedia Item Dunia (Canonical Catalog)]] (`02-Weapons/Entries/` — 23 Senjata) & [[Wiki Armor & Gear - Master Index]] (`04-Armor-and-Gear/`) | Menentukan bagaimana sifat Metal dan daya Core diekspresikan di medan perang, tambang, dan bengkel | Mencakup arsitektur senjata modular, **Armor 3-Lapisan**, *Shields*, *Accessories* penyeimbang debuff, dan *Craftsman/Mining Tools* |

---

## 3. Sinergi Lintas Modul: Senjata vs Armor & Gear

1. **Penyeimbangan Beban & Debuff**: Senjata ekstrem (seperti palu [[Neutronium]] atau bilah [[Bloodstone Iron]]) menuntut pendampingan dari [[Wiki Armor & Gear - Master Index|Accessories & Exoskeleton]] (*Gravity-Anchor Belt*, *Hydraulic Juggernaut-Plate*, *Sanguine Stabilizer Amulet*) agar penalti logam tidak melumpuhkan pemain.
2. **Gerbang Ekstraksi & Penempaan**: Logam `T3`–`T5` dalam [[Wiki Logam - Master Index]] tidak dapat diakses hanya dengan senjata kuat—pemain membutuhkan *Hazard Enviro-Suit*, *Rune-Tipped Pickaxe/Drill*, *Harmonic Forging Hammer*, dan *Dimensional Containment Tongs* dari [[Wiki Armor & Gear - Master Index]].
3. **Resonansi Trinity Sempurna**: Ketika `Core`, `Metal`, dan `Form` berada dalam satu garis afinitas yang harmonis, peralatan menerima bonus stabilitas tambahan untuk menembus fase upgrade `+61` s/d `+99` maupun **Anomaly Forging**.

---

## Navigasi Terkait
- [[Wiki Core & Modul Energi - Master Index]] — Katalog 12 Core Kanon & 11 Kelas Energi (`03-Cores/`)
- [[Wiki Armor & Gear - Master Index]] — Katalog Armor 3-Lapis, Shields, Accessories & Craftsman/Mining Tools
- [[Wiki Logam - Master Index]] — Katalog **28 Logam** (`Terrestrial`, `Meteoric`, `Extraterrestrial`, `Abyssal & Wonders`)
- [[Ensiklopedia Item Dunia (Canonical Catalog)]] — Registri lengkap 50 Item Kanon Dunia
- [[Flowchart & Core Loop]] — Alur 5 fase permainan & logika metalurgi
- [[Konsep Game Engine]] — Visi utama, modularitas, & Hukum Tunggal (1-of-1)
- [[Sistem Kompleksitas Metalurgi]] — 4 parameter metalurgi & hasil alloy
- [[Sistem Ekonomi & Lokasi Mining]] — Ekonomi 3-lapis & lokasi tambang
