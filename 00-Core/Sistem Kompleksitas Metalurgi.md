---
title: "Sistem Kompleksitas Metalurgi"
category: "Core Mechanics"
version: "1.0.0"
status: "Active"
tags:
  - core
  - metallurgy
  - alloying
  - mechanics
---

# Sistem Kompleksitas Metalurgi

> [!note] Tujuan Sistem
> Dokumen ini mendefinisikan **4 Parameter Kompleksitas Metalurgi** yang mengatur cara kerja peleburan, pencampuran (*alloying*), penempaan, dan *Anomaly Forging* untuk seluruh logam dalam [[Wiki Logam - Master Index]].

---

## 1. Empat Parameter Kompleksitas

### A. Thermal Tier (`T1` – `T5`)
Menentukan energi panas (atau kondisi termodinamika ekstrem) yang dibutuhkan untuk melelehkan, menyatukan, dan menempa logam tanpa merusak kisi kristalnya.

| Tier | Rentang Suhu / Kondisi | Fasilitas Tungku Minimal | Contoh Logam |
| :---: | :--- | :--- | :--- |
| **T1** | `800°C – 1.600°C` | Charcoal / Coal Forge Standar | [[Copper]], [[Iron]], [[Silver]], [[Gold]] |
| **T2** | `1.601°C – 2.500°C` | Blast Forge / Runic Bellows | [[Titanium]], [[Mythril]], [[Dark Iron]], [[Froststeel]], [[Bloodstone Iron]], [[Meteoric Iron]] |
| **T3** | `2.501°C – 4.500°C` | Magma / Dragonfire Crucible | [[Tungsten]], [[Orichalcum]], [[Adamantite]], [[Magmaite]], [[Starlight Steel]], [[Iridium]] |
| **T4** | `4.501°C – 10.000°C` | Astral / Plasma Star-Kiln | [[Aetherium Shard]], [[Calamity Ore]], [[Lunar Silver]], [[Solarite]], [[Nebulite]] |
| **T5** | `>10.000°C`, `Absolute Zero`, atau `Paradox` | Singularity Anvil / Cosmic Crucible | [[Neutronium]], [[Voidsteel]], [[Chronosteel]], [[Primordial Ore]] |

> [!warning] Aturan Selisih Suhu (`ΔT`)
> - `ΔT = 0` atau `1`: Peleburan sinkron; aman untuk penggabungan biasa.
> - `ΔT = 2`: Berisiko memisahkan fasa logam (*Unstable Blend*) tanpa *Thermal Stabilizer* (seperti [[Iridium]] atau [[Meteoric Iron]]).
> - `ΔT ≥ 3`: Logam bertier rendah menguap/terbakar sebelum logam bertier tinggi melunak → otomatis **Shattered / Slag**, kecuali menggunakan teknik *Multi-Stage Modular Forging* atau ritual *Anomaly Forging*.

---

### B. Mana Conductivity (`E` – `EX`)
Mengukur seberapa baik kisi atom logam menyalurkan mana, menampung *Rune/Enchantment*, dan meredam lonjakan energi sihir.

| Grade | Efisiensi Mana | Perilaku Enchantment | Contoh Logam |
| :---: | :---: | :--- | :--- |
| **E** | `0% – 15%` | **Inert / Insulator** — Menolak enchant kompleks; cocok sebagai pelindung anti-sihir fisik | [[Iron]], [[Tungsten]] |
| **D** | `16% – 35%` | **Low** — Hanya menerima enchant dasar & penguatan pasif ringan | [[Titanium]], [[Neutronium]] |
| **C** | `36% – 55%` | **Moderate** — Seimbang untuk konduksi standar & stabilitas tinggi | [[Copper]], [[Adamantite]], [[Iridium]] |
| **B** | `56% – 75%` | **High** — Mendukung enchant elemen aktif dengan kebocoran minimal | [[Dark Iron]], [[Magmaite]], [[Meteoric Iron]] |
| **A** | `76% – 90%` | **Superior** — Sangat responsif terhadap rune bertingkat & efek status | [[Silver]], [[Froststeel]], [[Bloodstone Iron]] |
| **S** | `91% – 120%` | **Resonant** — Memperkuat (*amplify*) daya enchantment melampaui nilai dasarnya | [[Gold]], [[Mythril]], [[Orichalcum]], [[Starlight Steel]], [[Calamity Ore]], [[Lunar Silver]], [[Solarite]] |
| **EX** | `>120%` | **Transcendent** — Mampu menampung *Conceptual Enchantment*, *Law Rewrite*, & *Overcharge* | [[Aetherium Shard]], [[Nebulite]], [[Voidsteel]], [[Chronosteel]], [[Primordial Ore]] |

---

### C. Elemental Polarity
Menentukan hubungan reaksi antar-afinitas saat dua atau lebih logam dilebur bersama.

| Relasi Polaritas | Deskripsi Interaksi | Contoh Pasangan Elemen | Dampak pada Alloy |
| :--- | :--- | :--- | :--- |
| **Harmonic (Sinergis)** | Elemen saling menguatkan atau berbagi garis evolusi | `Fire + Solar`, `Lunar + Frost`, `Aether + Starlight`, `Metal + Gravity` | Menurunkan Volatility (`-15%`), menaikkan efisiensi sifat gabungan |
| **Neutral (Koeksisten)** | Tidak saling memperkuat namun tidak saling menolak | `Metal + Earth`, `Air + Metal`, `Light + Earth` | Hasil stabil tanpa bonus/penalti polaritas |
| **Opposing (Antagonis)** | Dua kutub elemen saling bertabrakan keras | `Magma vs Frost`, `Solar vs Lunar`, `Light vs Shadow`, `Blood vs Light` | Lonjakan Volatility (`+35%` s/d `+50%`); risiko *Slag* atau peluang *Anomaly Forging* |
| **Paradoxical (Konseptual)** | Benturan hukum realitas (Eksistensi vs Kehampaan/Entropi) | `Creation vs Entropy`, `Time vs Calamity`, `Aether vs Void` | Volatility ekstrem (`+60%+`); gagal = destruksi tungku, sukses = **Mythos/Cosmic Anomaly Alloy** |

---

### D. Structural Volatility (`0` – `100`)
Mengukur ketidakstabilan internal struktur logam saat dipanaskan, ditempa, digabung, atau di-upgrade menuju `+99`.

| Rentang Volatility | Kategori | Karakteristik di Bengkel |
| :---: | :--- | :--- |
| `0 – 20` | **Ultra-Stable** | Hampir mustahil gagal saat tempa standar; ideal sebagai *base metal* atau *stabilizer* |
| `21 – 45` | **Controllable** | Membutuhkan kontrol suhu & timing palu yang baik; umum pada logam `Rare`–`Epic` |
| `46 – 70` | **Volatile** | Mudah retak/overheat; membutuhkan quenching khusus dan blacksmith berlevel tinggi |
| `71 – 89` | **Critical** | Memancarkan tekanan mana/gravitasi/entropi; kesalahan kecil menghancurkan bahan |
| `90 – 100` | **Singularity** | Melengkungkan realitas di sekitar anvil; wajib menggunakan ruang tempa tersegel (*Containment Forge*) |

---

## 2. Kalkulasi Indeks Kompleksitas Penggabungan

Saat menggabungkan Logam A dan Logam B, engine menghitung **Alloy Instability Score (AIS)**:

$$\text{AIS} = \frac{V_A + V_B}{2} + (15 \times \Delta T) + P_{\text{polarity}} - C_{\text{stabilizer}} - S_{\text{blacksmith}}$$

Keterangan:
- $V_A, V_B$: `Structural Volatility` masing-masing logam.
- $\Delta T = |T_A - T_B|$: selisih `Thermal Tier`.
- $P_{\text{polarity}}$: `Harmonic (-15)`, `Neutral (0)`, `Opposing (+35)`, `Paradoxical (+60)`.
- $C_{\text{stabilizer}}$: bonus reduksi dari katalis atau logam penjembatan (misal [[Iron]], [[Iridium]], [[Meteoric Iron]]).
- $S_{\text{blacksmith}}$: faktor penguasaan skill blacksmith & kecocokan fasilitas tungku.

---

## 3. Tabel Hasil Penggabungan (Alloying Outcomes)

| Hasil Penggabungan | Kondisi Pemicu | Karakteristik Hasil | Risiko & Keuntungan | Contoh Kasus |
| :--- | :--- | :--- | :--- | :--- |
| **Standard Alloy** | Polaritas `Harmonic`/`Neutral`, `ΔT ≤ 1`, dan `AIS ≤ 40` | Struktur kristal menyatu mulus; mewarisi stat terbaik rata-rata + 1 trait sinergi | Risiko sangat rendah; hasil terprediksi, awet, mudah di-upgrade | [[Iron]] + [[Copper]], [[Gold]] + [[Orichalcum]], [[Tungsten]] + [[Iridium]] |
| **Unstable Blend** | `ΔT = 2`, atau Polaritas `Opposing` ringan, atau `41 ≤ AIS ≤ 75` | Logam menyatu parsial dengan *micro-fissure*; stat puncak lebih tinggi tetapi rapuh | `+15%` hingga `+25%` output elemen, namun `-20% Durability` & `Volatility` meningkat | [[Titanium]] + [[Magmaite]], [[Dark Iron]] + [[Orichalcum]] |
| **Shattered / Slag** | `ΔT ≥ 3` tanpa katalis, atau `AIS > 75` tanpa *Anomaly Control* | Kegagalan metalurgi total: logam terpisah, hangus, retak hancur, atau menjadi kerak tidak berguna | Kehilangan bahan (hanya tersisa 10–25% *Scrap/Slag*); pada `T4–T5` dapat merusak tungku/melukai penempa | [[Iron]] + [[Aetherium Shard]] (tanpa jembatan), [[Froststeel]] + [[Solarite]] (gagal) |
| **Anomaly Alloy** | Polaritas `Opposing`/`Paradoxical` + `Mana Conductivity ≥ A` + **Controlled Instability** (`AIS` ditahan pada jendela kritis dengan *Master Forge* & katalis) | Lahirnya material paradoks baru yang **tidak ada di alam**, memiliki *Unique Anomaly Trait* & melanggar batas standar | Risiko kegagalan sangat tinggi, tetapi menghasilkan bahan tier `Legendary` s/d `Cosmic` dengan efek unik | [[Lunar Silver]] + [[Solarite]] (*Eclipse Alloy*), [[Magmaite]] + [[Froststeel]] (*Cryo-Magma Glass*), [[Primordial Ore]] + [[Voidsteel]] (*Genesis-Null Paradox*) |

---

## 4. Katalis & Penjembatan Lintas-Asal

Untuk mengurangi risiko kegagalan saat menempa kombinasi rumit:
- **Universal Base Stabilizer**: [[Iron]] (menurunkan volatilitas logam Terrestrial berisiko tinggi seperti [[Bloodstone Iron]]).
- **Cross-Origin Bridge**: [[Meteoric Iron]] (mengurangi penalti penggabungan antara logam `Terrestrial` dan `Extraterrestrial`).
- **Thermal Shock Absorber**: [[Iridium]] (memperkecil efek `ΔT` pada paduan suhu tinggi `T3`–`T5`).
- **Conceptual Law Binder**: [[Primordial Ore]] (satu-satunya material yang dapat memaksa dua polaritas berlawanan tetap koheren tanpa meledak).

---

## Navigasi Terkait
- [[Konsep Game Engine]] — Visi menyeluruh, modularitas, upgrade `+1`–`+99`, & Hukum Tunggal
- [[Wiki Logam - Master Index]] — Tabel master seluruh 25 logam
- [[Template - Metal Entry]] — Format pencatatan logam baru
