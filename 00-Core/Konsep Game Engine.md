---
title: "Konsep Game Engine"
category: "Core Design"
version: "1.0.0"
status: "Active"
tags:
  - core
  - game-engine
  - blacksmith
  - architecture
---

# Konsep Game Engine — Blacksmith & Crafting Engine

> [!abstract] Visi Utama
> **Blacksmith & Crafting Game Engine** adalah arsitektur game RPG/simulasi berbasis **materialitas mendalam** di mana senjata, zirah, dan artefak bukan sekadar *item statis* dari tabel loot, melainkan **entitas sistemik** hasil interaksi fisika termal, konduktivitas mana, polaritas elemen, komposisi modular, penempaan ekstrem, dan sejarah penggunaan.

---

## 1. Pilar Inti Game Engine

0. **Philosophy of Endless Creativity (*Friction → Iteration → Solution*)**: Kreativitas bukan garis finis atau estetika di ruang hampa, melainkan siklus *problem solving* tanpa henti di mana setiap gesekan melahirkan iterasi, dan setiap solusi kontekstual pada waktunya memunculkan batas serta masalah baru — lihat [[Kreativitas - Siklus Tanpa Henti dari Masalah Menuju Solusi]].
1. **Deep Blacksmithing Simulation**: Proses *smelting*, *alloying*, *folding*, *tempering*, dan *quenching* menentukan mikrostruktur senjata secara real-time.
2. **Modular Material System**: Setiap peralatan tersusun atas modul terpisah yang mewariskan sifat logamnya masing-masing secara proporsional.
3. **Resonant Enchantment Architecture**: Sihir tidak ditempel secara bebas; enchantment harus mengalir melalui **Mana Conductivity** dan selaras dengan **Elemental Affinity** logam.
4. **Consequence-Driven Metallurgy**: Setiap eksperimen memiliki konsekuensi nyata — mulai dari *Standard Alloy* yang stabil, *Slag* yang hancur, hingga **Anomaly Forging** yang melampaui hukum fisika biasa.
5. **Living World Singularity**: Artefak puncak (`Godly` & `Cosmic`) tunduk pada **Hukum Tunggal (1-of-1)** sehingga penciptaannya mengubah sejarah dunia/server.
6. **Freeform Kitbashing & Infinite Traits**: Kebebasan merakit bentuk non-konvensional (alat musik, prostetik, objek harian, entitas otonom) yang dipadukan dengan modul kinetik dan sifat perilaku dinamis — lihat [[Sistem Kitbashing & Kreativitas Bebas]] dan [[Library Sifat & Perilaku (Trait Matrix)]].
7. **Law of Constraints & Impossibility**: Penyeimbang utama kebebasan crafting melalui *Kurva Kebebasan Terbalik* — semakin tinggi tier material, semakin sempit toleransi kitbashing-nya dan semakin berat pengorbanan setaranya — lihat [[Hukum Keterbatasan & Kemustahilan]].

---

## 2. Sistem Material Modular

Alih-alih satu logam untuk satu senjata, setiap *blueprint* peralatan dibagi menjadi **slot komponen modular**:

| Modul | Contoh Bagian | Kontribusi Stat Dominan | Contoh Kombinasi Optimal |
| :--- | :--- | :--- | :--- |
| **Primary Frame / Edge** | Blade, Axe Head, Chestplate | `Hardness`, Damage/Armor dasar, Primary Affinity | [[Adamantite]], [[Starlight Steel]], [[Tungsten]] |
| **Structural Core / Tang** | Inner Spine, Shaft, Under-Frame | `Durability`, Stabilitas Alloy, Penahan `Volatility` | [[Iron]], [[Meteoric Iron]], [[Iridium]] |
| **Mana Conduit / Inlay** | Fuller Runes, Filigree, Gem Socket | `Mana Conductivity`, Kapasitas Enchant, Secondary Affinity | [[Gold]], [[Mythril]], [[Aetherium Shard]] |
| **Counterweight / Binding** | Guard, Pommel, Rivets, Clasp, Grip/Lining | `Weight` balancing, ergonomi, isolasi suhu, & *Soul-Link* | [[Titanium]], [[Silver]], [[Copper]] + material non-logam ([[Wiki Flora & Kayu Fantasi]], [[Wiki Fauna & Bagian Monster]], [[Wiki Material Manusia & Tabu]]) |

> [!tip] Hukum Sambungan Modular & Kreativitas Bebas
> Menggabungkan logam lintas asal (*Terrestrial* + *Extraterrestrial*) dalam satu objek memicu penalti ketidakcocokan struktural, kecuali dijembatani oleh logam transisi seperti [[Meteoric Iron]] atau distabilkan melalui [[Sistem Kompleksitas Metalurgi|Katalis Metalurgi]]. Untuk perakitan bentuk liar di luar slot standar, terapkan arsitektur 3 lapisan pada [[Sistem Kitbashing & Kreativitas Bebas]] dan [[Library Sifat & Perilaku (Trait Matrix)]].

---

## 3. Hukum Inkompatibilitas Logam & Anomaly Forging

Dalam engine ini, menggabungkan dua logam terkuat **tidak otomatis** menghasilkan senjata terkuat. Setiap kombinasi dievaluasi menggunakan 4 parameter pada [[Sistem Kompleksitas Metalurgi]]:
- **Selisih Thermal Tier (`ΔT`)**: Mencampur logam bertitik leleh sangat rendah dengan logam bintang menyebabkan penguapan atau pembekuan prematur.
- **Konflik Elemental Polarity**: Elemen berlawanan saling meniadakan (contoh: [[Magmaite]] vs [[Froststeel]], atau [[Solarite]] vs [[Lunar Silver]]).
- **Akumulasi Structural Volatility**: Jika volatilitas melewati ambang stabilitas bengkel (*Forge Stability*), benda kerja akan retak, meledak, atau berubah menjadi **Shattered / Slag**.

### Anomaly Forging
Jika seorang Master Blacksmith **secara sengaja** memaksa dua logam inkompatibel menyatu menggunakan:
1. Tungku berkapasitas memadai (`T3`–`T5`),
2. Katalis *Conceptual* atau *Stabilizer* langka (seperti [[Iridium]], [[Aetherium Shard]], atau [[Primordial Ore]]),
3. Timing penempaan & quenching presisi tinggi pada jendela kritis (*Critical Instability Window*),

maka reaksi kehancuran dapat dibelokkan menjadi **Anomaly Forging** yang menghasilkan **Anomaly Alloy** — material hibrida langka dengan sifat paradoks (misalnya *Eclipse Alloy* dari [[Lunar Silver]] + [[Solarite]], atau *Thermal-Glass Alloy* dari [[Magmaite]] + [[Froststeel]]).

---

## 4. Sistem Afinitas Elemen

Setiap logam membawa **Primary Affinity** dan **Secondary Affinity** yang dikelompokkan dalam 4 strata kosmologi:

| Strata Elemen | Daftar Elemen | Karakteristik Mekanis | Contoh Logam Representatif |
| :--- | :--- | :--- | :--- |
| **1. Primal** | `Fire`, `Water`, `Earth`, `Air`, `Lightning` | Elemen dasar alam; mudah di-enchant, biaya mana rendah, fondasi reaksi lanjutan | [[Copper]], [[Titanium]], [[Orichalcum]] |
| **2. Derived** | `Metal`, `Magma`, `Frost`, `Blood`, `Gravity`, `Light`, `Shadow` | Turunan fusi/kondisi ekstrem; membawa efek status kuat (*Burn*, *Chill*, *Lifesteal*, *Stagger*) | [[Iron]], [[Magmaite]], [[Froststeel]], [[Bloodstone Iron]], [[Dark Iron]], [[Tungsten]] |
| **3. Celestial / Abyssal** | `Solar`, `Lunar`, `Starlight`, `Aether`, `Nebula`, `Void` | Energi kosmik dan kehampaan; sering saling bertolak belakang secara polaritas ekstrem | [[Solarite]], [[Lunar Silver]], [[Starlight Steel]], [[Aetherium Shard]], [[Nebulite]], [[Voidsteel]] |
| **4. Conceptual** | `Time`, `Space`, `Calamity`, `Creation`, `Entropy`, `Soul` | Melampaui fisika; memanipulasi hukum mekanik game (cooldown, durabilitas, eksistensi, hukum alloy) | [[Chronosteel]], [[Calamity Ore]], [[Primordial Ore]] |

---

## 5. Sistem Rarity (`Normal` s/d `Cosmic`)

| Rarity Tier | Kode Warna | Kapasitas Enchant | Maks. Batas Upgrade Aman | Keterangan |
| :--- | :---: | :---: | :---: | :--- |
| **Normal** | Abu-abu | 1 Slot | `+15` | Material dasar produksi massal & pembelajaran |
| **Uncommon** | Hijau | 2 Slot | `+25` | Material spesialis/konduktor awal |
| **Rare** | Biru | 3 Slot | `+40` | Material militer elit & ekspedisi |
| **Epic** | Ungu | 4 Slot | `+55` | Material magis tinggi & unsur ekstrem |
| **Legendary** | Emas | 5 Slot | `+70` | Material pusaka kerajaan & meteor langka |
| **Mythos** | Merah Tua | 6 Slot | `+85` | Material kosmik/bencana pembentuk era |
| **Godly** | Putih-Emas | 7 Slot + Law Slot | `+95` | Tunduk pada **Hukum Tunggal (1-of-1)** |
| **Cosmic** | Prismatic/Void | Tak Terbatas (Conceptual) | `+99` | Tunduk pada **Hukum Tunggal (1-of-1)** Mutlak |

---

## 6. Sistem Upgrade (`+1` sampai `+99`)

Peningkatan peralatan tidak sekadar menaikkan angka damage, melainkan memaksa struktur kristal logam masuk ke kepadatan energi lebih tinggi:

| Fase Upgrade | Rentang Level | Risiko Utama | Efek Evolusi Material |
| :--- | :---: | :--- | :--- |
| **Phase I — Tempering** | `+1` s/d `+15` | Aman (0% hancur) | Pemadatan struktur & penghilangan pengotor |
| **Phase II — Resonance** | `+16` s/d `+35` | Penurunan durabilitas jika gagal | Membuka *Awakened Trait* dari logam utama |
| **Phase III — Overclock** | `+36` s/d `+60` | Penurunan level / retak mikro | Memerlukan katalis sesuai `Thermal Tier` & `Affinity` |
| **Phase IV — Ascension** | `+61` s/d `+85` | Lonjakan `Volatility` & *Mana Backlash* | Enchantment menyatu permanen menjadi sifat bawaan logam |
| **Phase V — Singularity** | `+86` s/d `+99` | Kegagalan dapat memicu *Shatter* atau mutasi *Anomaly* | Hanya bisa dicapai material `Mythos+` atau *Anomaly Alloy* sempurna; pada `+99` senjata mencapai status **Apex Masterwork** |

---

## 7. Hukum Tunggal (`1-of-1`) untuk Tier `Godly` & `Cosmic`

> [!caution] World Singularity Registry
> Semua artefak murni yang ditempa dari logam tier **Godly** (seperti [[Chronosteel]]) dan **Cosmic** (seperti [[Primordial Ore]]), atau senjata apa pun yang mencapai kelas eksistensi `Godly`/`Cosmic`, terikat oleh **Hukum Tunggal (1-of-1)**.

Aturan utama **Hukum Tunggal**:
1. **Unik Secara Global**: Hanya boleh ada **1 (satu)** eksemplar aktif dari artefak bernama/beridentitas kosmik tertentu di seluruh dunia pada satu waktu.
2. **World Lock**: Saat artefak `Godly`/`Cosmic` selesai ditempa, *World Registry* mengunci pola molekul dan namanya; penempa lain yang mencoba meniru resep identik akan mengalami *Paradox Rejection* (hasil merosot menjadi `Mythos` atau hancur).
3. **Suksesi & Kehancuran**: Eksistensi baru dari arketipe tersebut hanya dapat lahir kembali jika artefak aslinya **hancur total**, **dilebur ulang**, atau **diserap** dalam ritual *Reforging*.
4. **Jejak Sejarah (Chronicle Binding)**: Artefak 1-of-1 mencatat nama penempa, daftar pemilik, boss yang ditumbangkan, dan anomali yang pernah dialaminya sebagai bagian permanen dari kekuatan item.

---

## Navigasi Terkait
- [[Sistem Kompleksitas Metalurgi]] — 4 parameter metalurgi & tabel reaksi alloy
- [[Sistem Ekonomi & Lokasi Mining]] — Ekonomi 3-lapis, *Coin Smelting*, & lokasi tambang
- [[Arsitektur Trinity - Core Metal Weapon]] — Hubungan `Core × Metal × Form`
- [[Flowchart & Core Loop]] — Diagram alur 5 fase & logika keputusan metalurgi
- [[Wiki Logam - Master Index]] — Daftar lengkap 25 logam lintas asal
- [[Wiki Armor & Gear - Master Index]] — Katalog Armor 3-Lapis, Shields, Accessories & Tools
- [[Sistem Kitbashing & Kreativitas Bebas]] — 3 Lapisan Rakit Bebas & 6 Kategori Non-Konvensional
- [[Hukum Keterbatasan & Kemustahilan]] — Kurva Kebebasan Terbalik & 4 Hukum Kemustahilan
- [[Library Sifat & Perilaku (Trait Matrix)]] — Katalog sifat *Reactive*, *Sentient*, & *Conceptual*
- [[Ensiklopedia Item Dunia (Canonical Catalog)]] — Registri Item Kanon Dunia
- [[Wiki Flora & Kayu Fantasi]] | [[Wiki Fauna & Bagian Monster]] | [[Wiki Material Manusia & Tabu]] — Ekosistem material non-logam & *Soul-Link*
- [[Template - Metal Entry]] | [[Template - Gear Blueprint]] | [[Template - Custom Creation]] | [[Template - Organic Material]]
