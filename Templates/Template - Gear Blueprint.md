---
gear_name: "{{title}}"
gear_type: "Armor" # Armor | Shield | Accessory | Tool
layers:
  outer: "" # Logam pelindung luar (01-Metals)
  inner: "" # Logam under-weave / isolator (01-Metals)
  core: "" # Modul inti penggerak (03-Cores)
hazard_protection:
  - "" # Contoh: Thermal T3, Cryo, Gravity Anomaly, Abyssal Corruption
stat_modifiers:
  defense: 0
  mobility: 0
  mana_efficiency: 0
  weight_offset: 0
debuff_mitigation:
  - "" # Contoh: -50% Neutronium Absolute Mass, -60% Bloodstone Blood Toll
tags:
  - gear
  - blueprint
  - template
---

# {{title}}

> [!info] Ringkasan Blueprint
> Deskripsi singkat mengenai fungsi taktis, kategori peralatan (`Armor / Shield / Accessory / Tool`), dan perannya dalam ekosistem [[Wiki Armor & Gear - Master Index]] serta [[Arsitektur Trinity - Core Metal Weapon]].

---

## 1. Komposisi Modular 3 Lapisan

| Lapisan | Material / Modul | Kontribusi Mekanis |
| :--- | :--- | :--- |
| **Outer Plate / Frame** | `[[Nama Logam Outer]]` | Ketahanan fisik, *Hardness*, dan proteksi bahaya eksternal |
| **Under-Weave / Lining** | `[[Nama Logam Inner]]` | Mobilitas, isolasi termal/sihir, dan jalur *Mana Conductivity* |
| **Core / Harness** | `[[Nama Core]]` *(dari `03-Cores/`)* | Penggerak aktif, *Weight Offset*, dan mitigasi debuff ekstrem |

---

## 2. Stat Modifiers & Proteksi Bahaya

| Parameter | Nilai / Status | Keterangan |
| :--- | :--- | :--- |
| **Gear Type** | `Armor / Shield / Accessory / Tool` | Slot perlengkapan aktif |
| **Defense Modifier** | `+0` | Tambahan mitigasi fisik/magis |
| **Mobility Modifier** | `+0%` | Dampak terhadap *Movement / Attack Speed* |
| **Mana Efficiency** | `+0%` | Dampak terhadap aliran & biaya mana |
| **Weight Offset** | `+0` | Kapasitas penyeimbang bobot material berat |
| **Hazard Protection** | `Daftar Hazard` | Zona tambang atau bahaya lingkungan yang dapat ditembus ([[Sistem Ekonomi & Lokasi Mining]]) |

---

## 3. Mitigasi Debuff Logam Ekstrem

- **Target Debuff**: Menjelaskan debuff spesifik dari logam `01-Metals/` yang dinetralkan atau dikurangi oleh gear ini.
- **Syarat Aktivasi**: Kondisi pasif, konsumsi mana, atau batasan *Thermal Tier* agar mitigasi tetap bekerja.

---

## 4. Panduan Penempaan & Sinergi

- **Fasilitas Tungku Minimal**: `T1 – T5` ([[Sistem Kompleksitas Metalurgi]])
- **Alat Bantu Wajib**: Contoh `Harmonic Forging Hammer` atau `Dimensional Containment Tongs`
- **Batas Upgrade (`+1` s/d `+99`)**: Catatan ketahanan lapisan saat melewati fase *Overclock* & *Ascension*.

---

## Navigasi
- Indeks Armor & Gear: [[Wiki Armor & Gear - Master Index]]
- Arsitektur Trinity: [[Arsitektur Trinity - Core Metal Weapon]]
- Indeks Logam: [[Wiki Logam - Master Index]]
- Core Loop: [[Flowchart & Core Loop]]
