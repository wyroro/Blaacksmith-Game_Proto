---
metal_name: "{{title}}"
origin: "Terrestrial" # Terrestrial | Meteoric | Extraterrestrial
rarity_tier: "Normal" # Normal | Uncommon | Rare | Epic | Legendary | Mythos | Godly | Cosmic
thermal_tier: "T1" # T1 | T2 | T3 | T4 | T5
forging_level: 1 # 1-100 (T1: 1-20, T2: 21-45, T3: 46-70, T4: 71-89, T5: 90-100)
mana_conductivity: "C" # E | D | C | B | A | S | EX
primary_affinity: "Metal"
secondary_affinity: "Earth"
base_stats:
  weight: 50
  durability: 50
  hardness: 50
  volatility: 10
mining_location: ""
mining_hazard: ""
base_value: ""
currency_tier: "Coin / Mana Stone / Barter"
tags:
  - metal
  - template
---

# {{title}}

> [!info] Ringkasan Material
> Deskripsi singkat mengenai asal-usul, karakter visual, dan peran utama logam ini di dalam ekosistem penempaan [[Konsep Game Engine|Blacksmith & Crafting Game Engine]].

---

## 1. Profil Fisik & Metalurgi

| Parameter | Nilai | Keterangan |
| :--- | :--- | :--- |
| **Origin** | `Terrestrial / Meteoric / Extraterrestrial` | Sumber ekstraksi atau kejatuhan bijih |
| **Rarity Tier** | `Normal – Cosmic` | Tingkat kelangkaan di dunia game |
| **Thermal Tier** | `T1 – T5` | Rentang suhu tempa (lihat [[Sistem Kompleksitas Metalurgi]]) |
| **Mana Conductivity** | `E – EX` | Kapasitas dan efisiensi penyaluran enchantment |
| **Primary Affinity** | `Elemen Utama` | Polaritas dominan saat reaksi alloy & enchant |
| **Secondary Affinity** | `Elemen Sekunder` | Polaritas pendukung/resonansi |

### Base Stats (`0–100`)

| Stat | Nilai | Dampak Mekanis |
| :--- | :---: | :--- |
| **Weight** | `0` | Memengaruhi Attack Speed, Stamina Cost, dan Momentum/Impact |
| **Durability** | `0` | Ketahanan aus, max durability, dan ketahanan saat upgrade `+1` s/d `+99` |
| **Hardness** | `0` | Ketajaman bilah, Armor Penetration, dan resistansi deformasi |
| **Volatility** | `0` | Risiko retak, *mana backlash*, *Slag*, atau pemicu *Anomaly Forging* |

---

## 2. Sifat Unik (Unique Traits)

- **[Nama Sifat 1]**: Penjelasan efek pasif/aktif unik saat ditempa menjadi komponen senjata atau armor.
- **[Nama Sifat 2]**: Interaksi khusus terhadap lingkungan, proses quenching, atau slot enchantment.

---

## 3. Buff & Debuff

| Tipe | Nama Efek | Dampak Mekanis |
| :--- | :--- | :--- |
| **Buff** | `Nama Buff` | Penjelasan bonus stat atau efek tempur |
| **Debuff** | `Nama Debuff` | Penjelasan penalti, risiko, atau syarat penggunaan |

---

## 4. Kompatibilitas & Reaksi Alloy

> [!tip] Panduan Penggabungan
> Rujuk [[Sistem Kompleksitas Metalurgi]] untuk menghitung hasil penggabungan (*Standard Alloy*, *Unstable Blend*, *Shattered/Slag*, atau *Anomaly Alloy*).

- **Harmoni (Synergistic / Standard Alloy)**:
  - `[[Nama Logam Harmoni 1]]` — Alasan sinergi & hasil alloy yang diharapkan.
  - `[[Nama Logam Harmoni 2]]` — Alasan sinergi & hasil alloy yang diharapkan.
- **Inkompatibel (Opposing / High-Risk)**:
  - `[[Nama Logam Inkompatibel 1]]` — Penyebab konflik (selisih Thermal Tier, Polaritas Elemen, atau Volatility).
- **Potensi Anomaly Forging**:
  - Kombinasi ekstrem atau ritual khusus yang dapat melahirkan *Anomaly Alloy*.

---

## 5. Panduan Penempaan & Modularitas

- **Rekomendasi Modul**: `Blade / Core / Guard / Inlay / Plating`
- **Media Quenching Optimal**: `Air / Minyak / Frost Brine / Liquid Mana / Void Vacuum`
- **Catatan Upgrade (`+1` s/d `+99`)**: Batas aman tempering dan kebutuhan katalis pada fase *Overclock*.

---

## ⛏️ Lokasi Mining & Nilai Ekonomi

| Aspek | Detail |
| :--- | :--- |
| **Lokasi Mining** | `Nama wilayah / bioma ekstraksi` |
| **Risiko & Syarat Tambang** | `Tingkat bahaya, lingkungan ekstrem, atau peralatan wajib` |
| **Nilai Jual Dasar** | `Harga per Ingot/Shard atau syarat barter` |
| **Currency Tier** | `Coin / Mana Stone / Barter` (lihat [[Sistem Ekonomi & Lokasi Mining]]) |

- **Catatan Pasar & Ekstraksi**: Dinamika suplai, kebijakan guild/kerajaan, atau potensi *Coin Smelting* / ekspedisi.

---

## 📖 Lore & Catatan Tambahan

> [!quote] Catatan Grandmaster Blacksmith
> *"Kutipan singkat atau pepatah kuno mengenai karakter logam ini."*

Narasi lore mendalam mengenai asal-usul dan keterkaitannya dengan logam lain menggunakan `[[Nama Logam]]`.

---

## Navigasi
- Indeks Utama: [[Wiki Logam - Master Index]]
- Sistem Metalurgi: [[Sistem Kompleksitas Metalurgi]]
- Ekonomi & Mining: [[Sistem Ekonomi & Lokasi Mining]]
- Dokumen Inti: [[Konsep Game Engine]]
