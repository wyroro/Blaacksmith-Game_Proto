---
metal_name: "Copper"
origin: "Terrestrial"
rarity_tier: "Normal"
thermal_tier: "T1"
forging_level: 4
mana_conductivity: "C"
primary_affinity: "Lightning"
secondary_affinity: "Earth"
base_stats:
  weight: 40
  durability: 32
  hardness: 28
  volatility: 8
mining_location: "Bukit Petir & Tambang Permukaan Dangkal"
mining_hazard: "Rendah — Sambaran petir musiman & monster tambang tingkat rendah"
base_value: "25 Copper Coin / Ingot"
currency_tier: "Coin"
tags:
  - metal
  - terrestrial
  - normal
  - lightning
---

# Copper

> [!info] Ringkasan Material
> Logam merah-jingga berlimpah yang menjadi tulang punggung *conduit* mana pemula dan kawat pengikat rune di bengkel tempa. Meski lunak sebagai bilah utama, [[Copper]] sangat diandalkan dalam sistem modular [[Konsep Game Engine|Blacksmith & Crafting Game Engine]] sebagai jalur transmisi petir dan penyeimbang biaya produksi.

---

## 1. Profil Fisik & Metalurgi

| Parameter | Nilai | Keterangan |
| :--- | :--- | :--- |
| **Origin** | `Terrestrial` | Tambang permukaan dan urat batuan vulkanik dangkal |
| **Rarity Tier** | `Normal` | Material dasar paling mudah ditemukan |
| **Thermal Tier** | `T1` (`1.085°C`) | Mudah dilelehkan pada tungku arang standar ([[Sistem Kompleksitas Metalurgi]]) |
| **Mana Conductivity** | `C` | Konduktor ekonomis terbaik pada tier `Normal` |
| **Primary Affinity** | `Lightning` | Menyalurkan muatan listrik dan pulsa mana dengan hambatan rendah |
| **Secondary Affinity** | `Earth` | Stabilitas dasar yang jinak saat dipadukan dengan logam bumi |

### Base Stats (`0–100`)

| Stat | Nilai | Dampak Mekanis |
| :--- | :---: | :--- |
| **Weight** | `40` | Cukup ringan untuk ornamen, kawat rune, dan *guard* |
| **Durability** | `32` | Cepat aus bila digunakan sebagai bagian pemukul/penahan benturan |
| **Hardness** | `28` | Terlalu lunak untuk mempertahankan ketajaman pada pertarungan panjang |
| **Volatility** | `8` | Sangat stabil; hampir tidak pernah memicu ledakan atau *Slag* |

---

## 2. Sifat Unik (Unique Traits)

- **Arcane Wire Conduit**: Saat dipasang pada modul *Inlay* atau *Binding*, menurunkan jeda aktivasi enchantment elemen `Lightning` dan mempercepat aliran mana dari gagang ke bilah.
- **Patina Barrier**: Paparan udara lembap membentuk lapisan hijau (*verdigris*) yang sedikit menurunkan estetika dan ketajaman, tetapi dapat dipoles ulang dengan biaya minimal.

---

## 3. Buff & Debuff

| Tipe | Nama Efek | Dampak Mekanis |
| :--- | :--- | :--- |
| **Buff** | `Conductive Flow` | `+15%` kecepatan alir mana (*Mana Flow Speed*) & `-20%` biaya bahan penempaan awal |
| **Debuff** | `Soft Oxidation` | `-15%` *Edge Retention* (cepat tumpul) dan rentan teroksidasi oleh serangan asam/air |

---

## 4. Kompatibilitas & Reaksi Alloy

> [!tip] Panduan Penggabungan
> Rujuk [[Sistem Kompleksitas Metalurgi]] untuk kalkulasi *Alloy Instability Score* (AIS).

- **Harmoni (Synergistic / Standard Alloy)**:
  - [[Iron]] — Menghasilkan *Reinforced Copper-Iron* yang memadukan kekuatan struktural besi dengan jalur konduksi mana tembaga.
  - [[Silver]] — Membentuk *Electrum Conduit* bernilai tinggi untuk sirkuit enchantment tingkat menengah.
  - [[Gold]] — Menghasilkan *Rose-Gold Arcane Alloy* dengan stabilitas sangat baik dan ketahanan korosi meningkat.
- **Inkompatibel (Opposing / High-Risk)**:
  - [[Dark Iron]] — Aura `Shadow` menyumbat jalur konduksi `Lightning` milik tembaga, menghasilkan *Unstable Blend* yang mudah retak.
  - [[Voidsteel]] — Selisih `Thermal Tier` ekstrem (`T1` vs `T5`) serta sifat penyerap energi kehampaan langsung menguapkan atau melumat [[Copper]] menjadi *Shattered / Slag*.
- **Potensi Anomaly Forging**:
  - Memadukan [[Copper]] dengan katalis [[Aetherium Shard]] di dalam *Storm Quenching* dapat memicu anomali minor *Fulminite Wire* yang melampaui grade konduktivitas `C` menjadi `A` khusus elemen `Lightning`.

---

## 5. Panduan Penempaan & Modularitas

- **Rekomendasi Modul**: `Mana Conduit / Inlay`, `Binding / Rivets`, `Counterweight`
- **Media Quenching Optimal**: `Air Bersih` atau `Minyak Mineral Ringan`
- **Catatan Upgrade (`+1` s/d `+99`)**: Batas aman alami hingga `+15`; di atas `+25` disarankan berfungsi hanya sebagai *inlay* pendukung pada kerangka logam `Rare+`.

---

## ⛏️ Lokasi Mining & Nilai Ekonomi

| Aspek | Detail |
| :--- | :--- |
| **Lokasi Mining** | Bukit Petir & Tambang Permukaan Dangkal |
| **Risiko & Syarat Tambang** | **Rendah** — Sambaran petir musiman & monster tambang tingkat rendah; cukup menggunakan beliung standar |
| **Nilai Jual Dasar** | `25 Copper Coin / Ingot` |
| **Currency Tier** | `Coin` — Tier 1 ([[Sistem Ekonomi & Lokasi Mining]]) |

- **Catatan Pasar & Ekstraksi**: Logam paling likuid di pasar awal. Sesuai mekanik **Coin Smelting**, pandai besi dapat melebur `40 Copper Coin` secara darurat untuk menghasilkan `1 Ingot` [[Copper]] (kemurnian 90%) meski tetap harus mewaspadai aturan *Mint Defacement* di kota besar.

---

## 📖 Lore & Catatan Tambahan

> [!quote] Catatan Grandmaster Vaelen, Perangkai Sirkuit Pertama
> *"Jangan pernah meremehkan logam yang terlalu lembut untuk membelah zirah; di dalam setiap bilah agung yang memuntahkan badai, ada urat [[Copper]] yang diam-diam mengalirkan nyawa petir dari gagang menuju ujungnya."*

Dalam kronik para penambang pegunungan badai, [[Copper]] diyakini bukan sekadar endapan batuan biasa, melainkan **urat petir purba** yang membatu di dalam perut bumi sejak langit pertama kali menyambar daratan. Pada tebing-tebing yang sering disambar halilintar, urat tembaga bercabang seperti akar bercahaya jingga—seolah bumi masih mengingat jalur arus listrik yang pernah menembusnya ribuan tahun lalu.

Para pandai besi muda sering tergesa-gesa meninggalkan [[Copper]] begitu mereka mampu menempa [[Iron]] atau [[Titanium]], tetapi para Grandmaster justru selalu menyimpan gulungan kawat tembaga murni di sisi landasan mereka. Tanpa jalur hantaran dari tembaga, banyak senjata berinti keras hanya menjadi potongan logam bisu yang gagal menyalurkan mantra. Meski kemilaunya kalah abadi dibanding [[Gold]] dan mudah ternoda oleh aura kelam [[Dark Iron]], [[Copper]] tetap menjadi pembuluh darah pertama yang mengajarkan setiap penempa satu hukum paling mendasar: kekuatan sejati tidak selalu lahir dari kekerasan, melainkan dari seberapa mulus energi mengalir di dalamnya.

---

## Navigasi
- Indeks Utama: [[Wiki Logam - Master Index]]
- Sistem Metalurgi: [[Sistem Kompleksitas Metalurgi]]
- Dokumen Inti: [[Konsep Game Engine]]
