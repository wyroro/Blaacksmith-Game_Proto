---
title: "The Forge Constellation (Passive Web)"
status: "Active"
tags:
  - gamedev
  - skill-tree
  - poe-style
  - progression
---

# The Forge Constellation — Blacksmith Passive Skill Web

> [!abstract] Peta Bintang 100 Poin Bergaya *Path of Exile*
> **The Forge Constellation** adalah jejaring keterampilan pasif radial berisi **100 Poin** (`1 Level = 1 Forge Point` dari `Lvl 1` s/d `Lvl 100` pada [[Sistem Leveling & Spesialisasi Langka]]) yang menggantikan sistem kelas kaku. Setiap penempa memulai perjalanannya dari titik nyala paling tengah—**Apprentice Hearth**—lalu merajut jalur bintang ke salah satu dari **5 Sektor Utama** atau menyeberangi *Cross-Sector Bridges* untuk menciptakan **Build Hibrida Lintas Sektor** yang sepenuhnya unik.

---

## 1. Arsitektur Peta Radial 5 Sektor

Peta konstelasi terbagi ke dalam tiga cincin kedalaman: **Inner Ring** (`Apprentice–Journeyman`), **Mid Ring** (`Master Artisan–Grandmaster` dengan *Relic Sockets* & *Cross-Sector Bridges*), dan **Outer Rim** (`Mythic-Smith–Forge-Ascendant` tempat bersemayamnya para **Keystone**).

```mermaid
graph TD
    CENTER(("Apprentice Hearth\n(Pusat — Lvl 1)"))

    N["UTARA\nRunesmith & Soul-Binder\n(Rune, Mana & Ego)"]
    NE["TIMUR LAUT\nVoid-Handler & Relic-Restorer\n(T4-T5, Nul & Primordial)"]
    SE["TENGGARA\nPyro-Metallurgist\n(Flux, Quench & Anomaly)"]
    SW["BARAT DAYA\nArmorsmith & Hazard-Tailor\n(3-Lapis & Debuff Mitigation)"]
    NW["BARAT LAUT\nKinetic Artificer\n(Kitbashing, Pegas & Core)"]

    K_PURITY{{"Keystone: Absolute Purity\n(Forge-Ascendant)"}}
    K_CALAMITY{{"Keystone: Calamity Vessel\n(Calamity-Tamer)"}}
    K_KINTSUGI{{"Keystone: Kintsugi Doctrine\n(Defect-Alchemist)"}}
    K_CLOCKWORK{{"Keystone: Clockwork Heresy\n(Extreme Artificer)"}}

    CENTER --- N
    CENTER --- NE
    CENTER --- SE
    CENTER --- SW
    CENTER --- NW

    N -.->|Cross-Bridge| NE
    NE -.->|Cross-Bridge| SE
    SE -.->|Cross-Bridge| SW
    SW -.->|Cross-Bridge| NW
    NW -.->|Cross-Bridge| N

    N --- K_PURITY
    NE --- K_PURITY
    NE --- K_CALAMITY
    SE --- K_CALAMITY
    SE --- K_KINTSUGI
    SW --- K_KINTSUGI
    NW --- K_CLOCKWORK
    N --- K_CLOCKWORK
```

### Karakteristik 5 Sektor & Contoh Build Hibrida

| Sektor Radial | Cabang Utama ([[Hierarki & Spesialisasi Penempa]]) | Fokus Stat Pasif | Contoh Build Hibrida Lintas Sektor |
| :--- | :--- | :--- | :--- |
| **Utara** | **Runesmith & Soul-Binder** | *Mana Conductivity*, ukiran 10 Rune ([[Wiki Rune & Ukiran]]), *Ego Harmony* | *Utara + Barat Laut* → **Arcane Automaton-Smith** (prostetik & marionette ber-rune *Sentient*) |
| **Timur Laut** | **Void-Handler & Relic-Restorer** | Ketahanan `T4–T5`, *Conceptual Seal*, *Void Flux*, restorasi [[Primordial Weapons - The Unforged]] | *Timur Laut + Utara* → **Paradox Archivist** (ahli [[Chronosteel]] & [[Voidsteel]] ber-Rune `Nul`/`Kronos`) |
| **Tenggara** | **Pyro-Metallurgist** | Kontrol suhu `ΔT`, reduksi *AIS* ([[Sistem Kompleksitas Metalurgi]]), efisiensi *Flux & Quench* | *Tenggara + Timur Laut* → **Anomaly Forgemaster** (penakluk *Eclipse* & *Calamity Anomaly*) |
| **Barat Daya** | **Armorsmith & Hazard-Tailor** | Efisiensi Armor 3-Lapis ([[Wiki Armor & Gear - Master Index]]), *Hazard Protection*, mitigasi debuff | *Barat Daya + Tenggara* → **Fortress Kintsugi-Smith** (pelat [[Adamantite]] berurat tambalan [[Gold]]) |
| **Barat Laut** | **Kinetic Artificer** | *Freeform Kitbashing* ([[Sistem Kitbashing & Kreativitas Bebas]]), engsel/piston, kalibrasi *Core* | *Barat Laut + Barat Daya* → **Colossus Mech-Engineer** (eksoskeleton & senjata transformasi super-berat) |

---

## 2. Empat Jenis Node dalam Konstelasi

| Jenis Node | Simbol / Skala | Fungsi dalam Peta | Contoh Efek Mekanis |
| :--- | :---: | :--- | :--- |
| **1. Small Nodes (*Travel Nodes*)** | Bintang Kecil *(~65% peta)* | Jalur penghubung antar-klaster & pembangun stat fondasi | `-1 AIS` pada alloying, `+2% Hammer Precision`, `+3% Mana Flow`, `-2% Bobot Zirah` |
| **2. Notable Nodes (*Klaster Teknik*)** | Bintang Terang *(puncak klaster)* | Membuka teknik bengkel khusus dan bonus signifikan pada satu disiplin | *Cold Wire-Inlay* (ukir rune pada [[Iron]]), *Dual-Channel Isolator* (sekat [[Magmaite]]/[[Froststeel]]), *Multi-Rune Chaining* |
| **3. Keystone Nodes (*Pengubah Hukum Alam*)** | Bintang Raksasa *(Tepi Luar / Outer Rim)* | Menulis ulang hukum dasar metalurgi secara radikal dengan **Trade-Off Mutlak** ([[Hukum Keterbatasan & Kemustahilan]]) | *Kintsugi Doctrine*, *Calamity Vessel*, *Clockwork Heresy*, *Absolute Purity* |
| **4. Relic Sockets (*Modifikator Radius*)** | Soket Cincin *(~8–10 titik strategis)* | Pengganti *Jewel Socket*: menanamkan **Relik / Katalis / Micro-Shard** untuk **mengubah sifat seluruh *Small & Notable Nodes* di dalam radius lingkarannya** | Menanamkan serpihan [[Froststeel]] mengonversi seluruh node *Pyro* di radius menjadi *Cryo*; menanamkan [[Aetherium Shard]] mengubah node *Durability* menjadi *Mana Capacity*; menanamkan [[Resonance Signet Harmony]] memangkas penalti lintas-polaritas di seluruh klaster sekitarnya |

> [!tip] Strategi *Relic Socket* (*Radius Transformation*)
> *Relic Sockets* memungkinkan pemain menembus batas sektor tanpa membuang puluhan *Forge Points*. Misalnya, seorang *Pyro-Metallurgist* (Tenggara) dapat menanamkan *Cryo-Relic* ke dalam *Relic Socket* Tenggara untuk menyulap seluruh klaster api menjadi spesialis penempaan dingin [[Froststeel]]!

---

## 3. Empat Keystone Utama di Tepi Lingkaran (*Outer Rim*)

Setiap **Keystone** berada di tepi luar konstelasi dan memaksa pemain berkomitmen penuh pada satu filosofi penempaan ekstrem—memberi kekuatan yang mustahil dicapai secara normal dengan bayaran *Mandatory Trade-Off* yang tidak dapat dibatalkan selama Keystone aktif:

### 1. **Kintsugi Doctrine** *(Defect-Alchemist — Tepi Barat Daya / Tenggara)*
- **Hukum yang Diubah**: Membalikkan **Hukum Kesalahan Permanen (*Point of No Return*)**. Setiap kali sebuah tempaan mengalami retak struktural atau jatuh ke status *Unstable Blend*, penempa dapat menambal retakannya dengan [[Gold]], [[Orichalcum]], atau *Philosopher's Dust* menjadi **Urat *Kintsugi*** yang menambahkan `+1` slot Rune *Conduit*, `+20% Critical Damage`, serta membuka pemicu *Fragile-Nova* terarah.
- **Trade-Off Mutlak**: Penempa **tidak lagi memperoleh bonus *Flawless Masterwork*** pada karya mulus; seluruh ciptaannya selalu memiliki garis sambungan sensitif yang menerima bonus kerusakan bila musuh menghantam tepat di titik retaknya.

### 2. **Calamity Vessel** *(Calamity-Tamer — Tepi Timur Laut / Tenggara)*
- **Hukum yang Diubah**: Meniadakan kehancuran *Shattered / Slag* akibat lonjakan `Volatility ≥ 75` pada material gelap/bencana ([[Calamity Ore]], [[Bloodstone Iron]], [[Voidsteel]]). Seluruh kelebihan *Alloy Instability Score* (`AIS`) di atas ambang batas justru dikonversi menjadi bonus kekuatan *Cataclysmic Aura* pada senjata/zirah jadi.
- **Trade-Off Mutlak**: Seluruh alat tempa di bawah tier `T3` langsung lapuk dalam hitungan jam saat dipegang; setiap karya yang ditempa di bawah Keystone ini secara permanen memancarkan *Aura of Ruin* ringan yang mengikis peralatan di sekitarnya.

### 3. **Clockwork Heresy** *(Extreme Artificer — Tepi Barat Laut / Utara)*
- **Hukum yang Diubah**: Menantang **Hukum Ketahanan Mekanik (*Anti-Complexity Rule*)** hingga batas `Mythos` (`T4`). Mengizinkan pemasangan **`+1` *Functional Module* ekstra** dan **`2` *Core* mekanis secara bersamaan** ke dalam satu objek *Freeform Kitbashing* ([[Sistem Kitbashing & Kreativitas Bebas]])—melahirkan mesin perang mustahil seperti payung meriam ber-piston atau lengan prostetik ganda.
- **Trade-Off Mutlak**: `Durability` dasar seluruh hasil kreasi dipangkas **`-35%`**, biaya perawatan bengkel naik `2x`, dan kegagalan timing saat tempur memicu *Catastrophic Gear-Jam* selama `4 detik`.

### 4. **Absolute Purity** *(Forge-Ascendant — Puncak Utara / Timur Laut)*
- **Hukum yang Diubah**: Merangkul filosofi puncak *Kurva Kebebasan Terbalik* ([[Hukum Keterbatasan & Kemustahilan]]). Semua senjata dan zirah murni—tanpa engsel, tanpa pegas, tanpa mekanisme *Kitbashing*—menerima **`+40%` plafon stat *Masterwork***, reduksi `-25 AIS` pada penempaan `T5`, serta memperlebar jendela keberhasilan **Hukum Tunggal (`1-of-1`)** dan restorasi [[Primordial Weapons - The Unforged]].
- **Trade-Off Mutlak**: **Kebebasan *Kitbashing* turun menjadi `0%` di semua tier**—penempa kehilangan seluruh kemampuan memasang modul mekanis (*piston*, *engsel*, *rantai*, *laras*, *pegas*) bahkan pada logam `T1` sekalipun!

---

## Navigasi Terkait
- [[Blueprint - The Forge Constellation App]] — Spesifikasi teknis implementasi web interaktif (HTML5 Canvas 60fps, BFS, & `SkillNode` TypeScript interface)
- [[Sistem Leveling & Spesialisasi Langka]] — Sumber XP, *Forge Points* (`1–100`), *Breakthrough Trial*, & 4 Spesialisasi Ultra-Langka
- [[Hierarki & Spesialisasi Penempa]] — 6 Peringkat Penempa, 5 Cabang Spesialisasi, & *Multi-Smith Relay Forging*
- [[Hukum Keterbatasan & Kemustahilan]] — Filosofi *Trade-Off* yang mendasari setiap *Keystone*
- [[Sistem Kitbashing & Kreativitas Bebas]] & [[Library Sifat & Perilaku (Trait Matrix)]]
- [[Wiki Katalis & Media Pendingin]] | [[Wiki Rune & Ukiran]] | [[Wiki Enchantment & Soul-Infusion]]
- [[00-START-HERE]]
