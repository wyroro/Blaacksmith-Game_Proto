---
title: "Hierarki & Spesialisasi Penempa"
status: "Active"
tags:
  - gamedev
  - blacksmith
  - progression
  - classes
---

# Hierarki & Spesialisasi Penempa (*Blacksmith Ranks & Specializations*)

> [!abstract] Sang Penempa sebagai Kelas Utama
> Di dalam [[Konsep Game Engine|Blacksmith & Crafting Game Engine]], penempa bukan sekadar NPC pengisi toko di sudut kota—melainkan **jalur progresi utama dunia**. Kemampuan mengendalikan *Alloy Instability Score* ([[Sistem Kompleksitas Metalurgi]]), menaklukkan [[Hukum Keterbatasan & Kemustahilan]], hingga menantang tahta *God of Blacksmiths* ditentukan oleh **Peringkat (Rank)** dan **Cabang Spesialisasi** sang penempa.

---

## 1. Enam Hierarki Peringkat Penempa (*Blacksmith Ranks*)

Kenaikan peringkat tidak cukup hanya dengan mengumpulkan pengalaman (*XP*), melainkan menuntut **Leveling `1–100`**, **Ujian Kenaikan Tingkat (*Breakthrough Trial*)**, penguasaan tungku kelas baru, serta pemahaman atas risiko metalurgi yang semakin tak kenal ampun. Rincian lengkap sumber XP, *Diminishing Returns*, `+1 Forge Point`, dan **4 Spesialisasi Ultra-Langka** (*Hidden & Forbidden Disciplines*) tersedia di [[Sistem Leveling & Spesialisasi Langka]].

| # | Peringkat (*Rank*) | Batas `Thermal Tier` | Batas Upgrade Aman | Wewenang & Mekanik Kunci yang Terbuka | Tanggung Jawab & Batasan |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **1** | **Apprentice** | `T1` | `+15` | Peleburan logam dasar ([[Copper]], [[Iron]], [[Silver]], [[Gold]]), *Standard Alloy* sederhana, *Pine-Resin Oil*, & *Coin Smelting* dasar | Hanya mampu mengerjakan tempaan stabil (`Volatility ≤ 20`); gagal total bila memaksakan paduan inkompatibel |
| **2** | **Journeyman** | `T1 – T2` | `+35` | Akses *Blast/Runic Forge*, logam `T2` ([[Titanium]], [[Mythril]], [[Dark Iron]], [[Froststeel]], [[Meteoric Iron]]), ukiran Rune dasar ([[Wiki Rune & Ukiran]]), & membangkitkan *Awakened Trait* | Mulai menggunakan alat khusus seperti [[Grandmaster's Tuning-Hammer]] & [[Aether-Lens Monocle]] |
| **3** | **Master Artisan** | `T2 – T3` | `+60` | Akses *Magma/Dragonfire Crucible*, logam `T3` ([[Tungsten]], [[Orichalcum]], [[Magmaite]], [[Adamantite]], [[Iridium]], [[Starlight Steel]]), Armor 3-Lapis, *Freeform Kitbashing* mekanis, & fase *Overclock* | Mulai bersentuhan dengan ekonomi Tier 2 (*Mana Crystal / Aether Token*) dan syarat isolator lintas-lapisan |
| **4** | **Grandmaster** | `T3 – T4` | `+85` | Akses *Astral / Plasma Star-Kiln*, katalis puncak (*Philosopher's Dust*, *Liquid Starlight*), **Anomaly Forging** pada *Critical Instability Window*, *Soul-Infusion* dasar, & fase *Ascension* | Diakui Dewan Serikat; mampu menjinakkan reaksi berlawanan seperti [[Eclipse Twin-Sabers]] tanpa hancur jadi *Slag* |
| **5** | **Mythic-Smith** | `T4` *(Akses Terbatas `T5`)* | `+99` | Menaklukkan **Point of No Return** ([[Hukum Keterbatasan & Kemustahilan]]), menempa material ekstrem ([[Solarite]], [[Lunar Silver]], [[Nebulite]], [[Calamity Ore]], [[Neutronium]]), serta mengantar mahakarya menuju **`+99 Apex Masterwork`** | Bertransaksi di ekonomi Tier 3 (*Barter, Renown & Kontrak*); setiap kesalahan tempa bersifat permanen dan tak bisa dilebur ulang |
| **6** | **Forge-Ascendant** | `T5` *(Singularity)* | `+99` *(Conceptual)* | **Penantang *God of Blacksmiths*** — Mengoperasikan *Singularity Anvil / Cosmic Crucible*, menempa artefak **Hukum Tunggal (`1-of-1`)** ([[Aethel-Null, The Quiet End]], [[Tuning-Fork Lance Silent Bell]], [[Primordial-Forged Claymore Genesis]], [[Chrono-Pocket Astrolabe]]), serta melakukan **Primordial Restoration** atas [[Primordial Weapons - The Unforged]] | Jumlahnya dapat dihitung jari dalam satu era; setiap dentuman palunya mengubah *World Singularity Registry* dan memicu *World Event* |

---

## 2. Lima Cabang Spesialisasi Penempa (*Specializations*)

Begitu mencapai peringkat **Journeyman** (dan semakin mendalam di **Master Artisan** hingga **Mythic-Smith**), seorang pandai besi memilih satu cabang utama (dan maksimal satu cabang sekunder pada tier *Grandmaster+*) untuk melampaui batas standar metalurgi:

### 1. Pyro-Metallurgist (*Maestro Peleburan & Anomali*)
- **Fokus Utama**: Termodinamika tungku `T1–T5`, pencampuran alloy kompleks, katalis *Flux & Quench* ([[Wiki Katalis & Media Pendingin]]), serta pengendalian **Anomaly Forging**.
- **Bonus Mekanik**:
  - Menurunkan skor *Alloy Instability Score* (`AIS -15` hingga `-25` tergantung Rank) pada penggabungan `ΔT = 2` atau polaritas `Opposing`.
  - Memperlebar *Critical Instability Window* untuk *Anomaly Forging* dan memaksimalkan efek *Wyvern-Blood Quench*, *Philosopher's Dust*, dan *Primordial Ash*.
  - Mengurangi kehilangan kemurnian saat *Coin Smelting* atau daur ulang *Slag*.

### 2. Kinetic Artificer (*Insinyur Mekanis & Kitbasher*)
- **Fokus Utama**: **Freeform Kitbashing** ([[Sistem Kitbashing & Kreativitas Bebas]]), senjata transformasi, prostetik *Cyber-Fantasy*, mekanisme pegas/piston/engsel/laras, serta kalibrasi `Core` mekanis (`[[Kinetic Spring]]`, `[[Aether Turbine]]`, `[[Gravity Node]]`).
- **Bonus Mekanik**:
  - Melonggarkan batas **Hukum Ketahanan Mekanik (*Anti-Complexity Rule*)** pada tier `Epic–Legendary` sehingga mekanisme kompleks lebih tahan panas dan benturan.
  - Menurunkan risiko *Gear Jam / Hinge Lock* sebesar `-50%` pada kreasi seperti [[Clockwork Prosthetic Arm Valkyrie]], [[Switch-Glaive Pendulum]], dan [[Rune-Tipped Adamantite Drill]].
  - Membuka slot *Functional Module* tambahan pada blueprint `Normal–Rare`.

### 3. Runesmith & Soul-Binder (*Pengukir Rune & Penanam Jiwa*)
- **Fokus Utama**: Ukiran 10 Rune ([[Wiki Rune & Ukiran]]), jaringan *inlay* `Mana Conductivity`, serta penanaman **Enchantment & Soul-Infusion** ([[Wiki Enchantment & Soul-Infusion]]).
- **Bonus Mekanik**:
  - Memungkinkan *Multi-Rune Chaining* tanpa kebocoran mana dan menaikkan batas aman *Overcharge* pada logam `S–EX` ([[Gold]], [[Mythril]], [[Orichalcum]], [[Aetherium Shard]]).
  - Menekan risiko *Mana Backlash* saat *Ascension* (`+61–+85`) dan membantu menyelaraskan kepribadian *Sentient* agar tidak memicu *Ego Clash* (misalnya saat menanamkan *Adaptive Ego: The Critic* atau *Sanguine Spine-Whip*).
  - Menguasai teknik *Cold Wire-Inlay* untuk memberi sirkuit rune pada logam grade `E` ([[Iron]], [[Tungsten]]).

### 4. Armorsmith & Hazard-Tailor (*Arsitek 3-Lapisan & Mitigasi Debuff*)
- **Fokus Utama**: **Sistem Armor Modular 3 Lapisan** ([[Wiki Armor & Gear - Master Index]]), *Hazard Enviro-Suit*, perisai orbital, serta pembuatan *Accessories* penyeimbang debuff logam ekstrem.
- **Bonus Mekanik**:
  - Meningkatkan efektivitas *Hazard Protection* (`+20%`) pada zirah tambang (seperti [[Calamity-Diver Suit]]) dan memperkuat efisiensi *Debuff Mitigation* pada [[Atlas Gravity-Belt]], [[Purifier's Silver Signet]], serta [[Resonance Signet Harmony]].
  - Mengurangi penalti bobot dan kekakuan zirah berat ([[Juggernaut-Plate Colossus]]) serta menyempurnakan isolasi termal antar-lapisan *Outer Plate* dan *Under-Weave*.

### 5. Void-Handler & Relic-Restorer (*Penjinak Kehampaan & Pemulih Relik*)
- **Fokus Utama**: Penanganan material terlarang `T4–T5` ([[Voidsteel]], [[Calamity Ore]], [[Chronosteel]], [[Neutronium]], [[Primordial Ore]]), penggunaan *Void Flux* & Rune `Nul`, serta restorasi artefak purba / [[Primordial Weapons - The Unforged]].
- **Bonus Mekanik**:
  - Satu-satunya spesialis yang dapat mengukir Rune `Nul` dan memasang *Conceptual Seal* secara aman tanpa terseret *Devouring Silence* atau *Temporal Paradox*.
  - Mampu mengekstrak, memurnikan, dan memulihkan fragmen relik rusak (*Relic Restoration*) serta membuka akses ritual **Primordial Restoration** pada tingkat *Forge-Ascendant*.
  - Menekan risiko kecelakaan bengkel (*Local Disaster Event*) saat bekerja dengan [[Calamity Ore]] atau [[Dimensional Containment Tongs]].

---

## 3. Mekanik Kolaborasi Antar-Penempa (*Multi-Smith Relay Forging*)

> [!tip] Hukum Spesialisasi — Tidak Ada Satu Tangan yang Sempurna Sendiri
> Karena [[Hukum Keterbatasan & Kemustahilan]] membatasi seorang penempa biasa untuk menguasai seluruh 5 disiplin secara mutlak, proyek mahakarya kelas `Legendary` hingga `Cosmic` hampir selalu dikerjakan melalui **Kolaborasi Estafet (*Multi-Smith Relay Forging*)** di dalam sebuah Guild atau koalisi bengkel.

```mermaid
flowchart LR
    S1["Tahap 1: Pyro-Metallurgist\n(Peleburan, Alloying, Flux,\n& Quenching Bilah/Pelat)"]
    S2["Tahap 2: Kinetic Artificer\n(Perakitan Engsel, Piston,\n& Kalibrasi Core Mekanis)"]
    S3["Tahap 3: Runesmith & Soul-Binder\n(Ukiran 10 Rune, Inlay Emas,\n& Soul-Infusion)"]
    S4["Tahap 4: Armorsmith / Void-Handler\n(Isolasi Debuff, Conceptual Seal,\n& Final Calibration)"]
    OUT["Mahakarya Co-Signed\n(Bonus Stabilitas + Chronicle\nMulti-Penempa)"]

    S1 --> S2 --> S3 --> S4 --> OUT
```

### Aturan & Keuntungan Kolaborasi (*Relay Forging*)
1. **Contoh Alur Nyata**:
   - Untuk menempa [[Aether-Rail Cannon]] atau [[Eclipse Twin-Sabers]]: seorang **Pyro-Metallurgist** melebur dan memadukan bilah/rel dengan *Philosopher's Dust*, menyerahkannya ke **Kinetic Artificer** untuk menyetel mekanisme *Core*, lalu **Runesmith** mengukir jalur *Zeth / Ignis / Glacies* dan menanamkan *Kinetic Bank*.
   - Untuk menangani [[Aethel-Null, The Quiet End]] atau memulihkan [[Primordial Weapons - The Unforged]]: dibutuhkan kombinasi **Void-Handler**, **Pyro-Metallurgist**, dan **Runesmith** di bawah pimpinan seorang **Forge-Ascendant**.
2. **Bonus Sinergi Estafet (*Relay Bonus*)**: Setiap tahap yang dikerjakan oleh spesialis yang tepat memberikan pengurangan tambahan pada risiko kegagalan (`-10 AIS` per spesialis unik) serta meningkatkan plafon stat *Masterwork*.
3. **Risiko Ketidaksinkronan (*Hand-Off Risk*)**: Jika suhu pendinginan atau toleransi ukuran antar-penempa tidak seirama (misalnya *Pyro-Metallurgist* terlalu cepat men-*quench* [[Adamantite]] sebelum *Kinetic Artificer* mengebor soketnya), proyek dapat terhenti akibat **Point of No Return**!
4. **Co-Signed Chronicle**: Senjata atau zirah hasil kolaborasi mencatat **seluruh nama penempa dan guild-nya** secara permanen di *Chronicle Binding* dan membagi perolehan *Renown* Tier 3 secara proporsional ([[Sistem Ekonomi & Lokasi Mining]]).

---

## Navigasi Terkait
- [[Sistem Leveling & Spesialisasi Langka]] — Mekanik Level 1–100, 3 Sumber XP, *Breakthrough Trial*, & 4 Spesialisasi Ultra-Langka
- [[Sistem Kompleksitas Metalurgi]] — 4 parameter metalurgi & *Alloy Instability Score*
- [[Hukum Keterbatasan & Kemustahilan]] — *Inverse Freedom Curve*, *Point of No Return*, & *Finality Lock*
- [[Primordial Weapons - The Unforged]] — Artefak puncak Era Pertama & target *Primordial Restoration*
- [[Wiki Katalis & Media Pendingin]] | [[Wiki Rune & Ukiran]] | [[Wiki Enchantment & Soul-Infusion]]
- [[Template - Blacksmith NPC]] — Template pembuatan karakter NPC penempa legendaris
- [[Flowchart & Core Loop]] | [[00-START-HERE]]
