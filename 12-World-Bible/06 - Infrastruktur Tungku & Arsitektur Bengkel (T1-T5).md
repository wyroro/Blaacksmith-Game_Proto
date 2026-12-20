---
title: "06 - Infrastruktur Tungku & Arsitektur Bengkel (T1-T5)"
category: "World Bible"
realm: "Khor-Vael (The Tempered Realm)"
status: "Active"
tags:
  - worldbuilding
  - world-bible
  - khor-vael
  - workshop
  - furnace
  - infrastructure
  - progression
---

# 06 — Infrastruktur Tungku & Arsitektur Bengkel (`T1–T5`)

> [!quote] Petuah [[Borin Anvil-Heart Kael]]
> *"Tangan Grandmaster sekalipun takkan mampu melunakkan [[Adamantite]] di atas bara arang kayu desa. Di Khor-Vael, bengkelmu bukan sekadar ruang kerja—ia adalah perpanjangan dari paru-paru, tulang punggung, dan batas hukum alam yang sanggup kau tanggung."*

> [!abstract] Peran Infrastruktur dalam Core Loop
> Dalam [[Flowchart & Core Loop]], kenaikan *Level* ([[Sistem Leveling & Spesialisasi Langka]]) dan bintang [[The Forge Constellation (Passive Web)]] menentukan **apa yang dipahami penempa**, sedangkan **Infrastruktur Tungku (`T1–T5`)** menentukan **apa yang sanggup ditahan secara fisik oleh bengkel**. Tanpa paron, kuali, segel isolasi, dan alat penempa yang sepadan, percobaan menempa logam tingkat tinggi akan memicu *Tool Degradation*, *Furnace Rupture*, atau *Core Fracture* sesuai [[Sistem Kegagalan Tempa & Kerusakan Material]].

---

## 1. Alur Progresi Fasilitas Bengkel (`T1` → `T5`)

```mermaid
flowchart LR
    T1["T1: Charcoal Hearth Forge\n(Apprentice Lvl 1-15)\nEkonomi: Coin"]
    T2["T2: Bellows Blast-Furnace\n(Journeyman Lvl 16-35)\nEkonomi: Coin + Alat Rare"]
    T3["T3: Leyline Crucible Kiln\n(Master Artisan Lvl 36-70)\nEkonomi: Mana Stone + Izin Faksi"]
    T4["T4: Star-Kiln Containment Forge\n(Grandmaster / Mythic-Smith)\nEkonomi: Aether Token + Core T4"]
    T5["T5: Singularity Anvil Chamber\n(Forge-Ascendant Lvl 91-100)\nEkonomi: Barter Tier 3 + Natural Wonders"]

    T1 -->|"Upgrade Bellows &\nTangki Quench Ganda"| T2
    T2 -->|"Saluran Leyline &\nIsolasi Basal"| T3
    T3 -->|"Segel Iridium &\nContainment Tongs"| T4
    T4 -->|"Vakum Absolut &\nResonansi Akashic"| T5
```

---

## 2. Lima Tingkat Infrastruktur Tungku (`T1–T5`)

Tabel berikut memetakan arsitektur teknis, suhu kerja, bahan bakar, biaya konstruksi ([[Sistem Ekonomi & Lokasi Mining]]), serta akses logam ([[Wiki Logam - Master Index]]) untuk setiap tingkatan tungku:

| Tier | Nama Fasilitas & Peringkat Min. | Suhu Kerja & Bahan Bakar Utama | Biaya & Material Upgrade | Logam yang Terbuka (`01-Metals`) | Syarat Alat, Core & Faksi |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **T1** | **Charcoal Hearth Forge** *(Tungku Arang Desa)* — *Apprentice* (`Lvl 1+`) | `≤ 1.600°C` — Arang kayu biasa & kayu keras *Ironwood* ([[Wiki Flora & Kayu Fantasi]]) | `150 GC` + `12` [[Iron]] + batu bata tanah liat | [[Copper]], [[Iron]], [[Silver]], [[Gold]] | Palu besi standar, bak air, & *Pine-Resin Oil* ([[Wiki Katalis & Media Pendingin]]) |
| **T2** | **Bellows Blast-Furnace** *(Tungku Tiup Ganda)* — *Journeyman* (`Lvl 16+`) | `≤ 2.500°C` — Kokas batubara murni + pompa kulit *Dire-Boar Leather* ([[Wiki Fauna & Bagian Monster]]) | `850 GC` + `10` [[Titanium]] + `6` [[Meteoric Iron]] | [[Titanium]], [[Dark Iron]], [[Mythril]], [[Froststeel]], [[Bloodstone Iron]], [[Meteoric Iron]] | [[Grandmaster's Tuning-Hammer]], tangki *Quench* ganda (*Oil* + *Cryo-Brine*), sertifikasi *The Ironbound Guild* ([[Faksi & Wilayah Dunia]]) |
| **T3** | **Leyline Crucible Kiln** *(Kuali Aliran Mana)* — *Master Artisan* (`Lvl 36+`) | `≤ 4.200°C` — Bara *Ember-Bark* ([[Wiki Flora & Kayu Fantasi]]) + injeksi *Mana Crystal* / *Leyline* | `45 Mana Crystal` + pelapis [[Tungsten]] + cangkang *Basalt-Turtle Carapace* ([[Wiki Fauna & Bagian Monster]]) | [[Tungsten]], [[Orichalcum]], [[Magmaite]], [[Adamantite]], [[Iridium]], [[Starlight Steel]] | Saluran pendingin [[Froststeel]], [[Calamity-Diver Suit]] untuk operasi penuh, izin *Leyline Conclave* atau *Sovereign Courts* |
| **T4** | **Star-Kiln Containment Forge** *(Tungku Segel Bintang)* — *Grandmaster / Mythic-Smith* (`Lvl 71+`) | `≤ 7.500°C` — Pembakar inti [[Dragon Stone]] / [[Storm Heart]] + kubah [[Iridium]] | `180 Aether Token` + kubah [[Adamantite]] + segel [[Anti-Rad Core]] | [[Aetherium Shard]], [[Calamity Ore]], [[Lunar Silver]], [[Solarite]], [[Nebulite]], [[Thalassite]], [[Fulgurite-Gold]] | Wajib [[Dimensional Containment Tongs]], [[Atlas Gravity-Belt]] (untuk massa ekstrem), *Void Flux* / *Philosopher's Dust*, & kontrak *Crater Scavengers* / *Sovereign Courts* |
| **T5** | **Singularity Anvil & Akashic Chamber** — *Forge-Ascendant* (`Lvl 91+`) | `T5+ / Paradoks` (`14.000°C` Plasma hingga `-273°C` *Absolute Zero*) | **Tier 3 Barter / Otoritas Dunia** — [[Gravity Node]] + [[Void Heart]] + *Primordial Ash* | [[Neutronium]], [[Voidsteel]], [[Chronosteel]], [[Primordial Ore]], [[Pelagium]] | Tidak dapat dibangun di kota fana biasa; hanya di *Star-Watch Citadel*, benteng dalam *Val-Karos*, atau *Natural Wonders*; terhubung langsung ke *The Akashic Anvil* (`1-of-1`) |

---

## 3. Subsistem Mekanis Bengkel & Dampaknya ke Gameplay

Sebuah bengkel Khor-Vael tersusun dari **5 subsistem terpisah** yang dapat ditingkatkan secara bertahap dan terhubung langsung pada rumus deterministik di [[Blueprint - Metallurgy Math & Vault Parser]]:

| Subsistem Bengkel | Fungsi Fisik & Mekanis | Efek Peningkatan Tier | Risiko Jika Tertinggal |
| :--- | :--- | :--- | :--- |
| **1. Tungku & Bellows (*Hearth & Air Intake*)** | Mengontrol laju pemanasan, batas *Thermal Tier*, serta kestabilan *Core Soak* | Memperlebar *Optimal Heat Window* & menurunkan laju pendinginan di paron | Logam `T3+` gagal mencapai suhu tempa atau langsung gosong melewati *Burn Margin* → *Slag* |
| **2. Paron & Landasan (*Anvil Mass & Alloy*)** | Menyerap energi tumbukan palu dan memantulkan getaran harmonik ke kisi kristal | Menambah *Quality Gain* per *Perfect Strike* & meredam *Structural Stress* | Paron besi biasa retak saat memalu [[Adamantite]] atau meledak di bawah massa [[Neutronium]] |
| **3. Bak Pendingin (*Quench Tank Array*)** | Menyimpan media cair dari [[Wiki Katalis & Media Pendingin]] untuk penguncian kekerasan bilah | Membuka slot multi-cairan (*Water*, *Oil*, *Cryo-Brine*, *Wyvern-Blood*, *Liquid Starlight*) | *Quench Shock Index (`QSI`)* melonjak → memicu *Hairline Fracture* (hanya diselamatkan *Kintsugi Doctrine*) |
| **4. Meja Ukiran & Soket (*Runic & Core Cradle*)** | Menstabilkan pemasangan modul `03-Cores/` ([[Wiki Core & Modul Energi - Master Index]]) & ukiran [[Wiki Rune & Ukiran]] | Menekan *Resonance Backpressure* saat memasang Core berdaya tinggi (`E_core ≥ 70`) | *Mana Leak* atau **Core Fracture** yang dapat menghancurkan meja kerja dan melukai penempa |
| **5. Kubah Isolasi (*Containment & Exhaust*)** | Menahan radiasi [[Calamity Ore]], uap beracun, anomali gravitasi, & efek *Null-Zone* [[Voidsteel]] | Wajib untuk *Anomaly Forging* `T4–T5` serta menahan penalti aura logam terlarang | Kontaminasi bengkel (*Blighted Workshop*), layunya stok *Ley-Silk Vine* ([[Wiki Flora & Kayu Fantasi]]), hingga razia faksi |

---

## 4. Empat Stasiun Kunci *Living Hub* Khor-Vael

Tata letak bengkel tradisional Khor-Vael—yang juga diwujudkan dalam arsitektur 5-scene *Living Idle Hub* pada [[Implementasi - Khor-Vael Forging Simulator (Studio HUD, Gelombang A & B)]]—memisahkan ruang istirahat, pemurnian, penempaan, dan niaga agar bahaya panas tidak merusak kehidupan sehari-hari penempa:

1. **Perapian Rumah & Meja Sketsa (*Hearth Sanctuary & Drafting Desk*)**: Ruang pemulihan stamina sekaligus **pusat belajar teori dan sketsa ide**. Tidak semua cetak biru terbuka otomatis di bengkel — pandai besi mengumpulkan *Sketch Insight* (dari belajar di meja rumah & pengalaman praktek/kegagalan tempa) serta mempelajari *Recipe Scrolls* untuk menggambar **Blueprint Siluet Teknis** di rumah sebelum dipraktekkan secara nyata di *Anvil* (yang kemudian baru menampakkan wujud karya berwarna penuh saat selesai ditempa!). Juga menyimpan jurnal [[The Forge Constellation (Passive Web)]] dan racikan *Spiced Ale* (*Steady Hand*).
2. **Kuali Lebur Luar (*Outdoor Crucible & Smeltery*)**: Stasiun pemurnian bijih (`2 Ore → 1 Ingot`), peleburan ulang *Scrap* (`4 Scrap → 1 Iron`, mustahil untuk logam *Point of No Return*), serta lokasi mekanik darurat **Coin Smelting** ([[Sistem Ekonomi & Lokasi Mining]] — berisiko *Mint Defacement* jika dilakukan tanpa izin).
3. **Paron & Bak Sepuh (*Anvil & Quench Deck*)**: Jantung bengkel tempat penempaan aktif (*Heavy Strike*, *Precision Tap*, *Fold & Flux*), *Annealing* untuk menghapus status *Stressed* selama enhancement `+1–+99` ([[Sistem Enhancement & Tempering (+1 to +99)]]), dan pendinginan deterministik.
4. **Ruang Pamer & Meja Kontrak (*Weapon Shop & Commission Desk*)**: Etalase penjualan otomatis ke petualang lokal, penyimpanan *Armory Vault*, meja transaksi bahan baku, serta pusat penerimaan kontrak [[Sistem NPC Customer & Order Bengkel]] dan *Breakthrough Trial* dari 7 tokoh [[09 - Tokoh Legendaris & Dewa Tempa]].

---

## 5. Arsitektur Bengkel Khas 6 Ras Khor-Vael

Karena fisiologi setiap ras berbeda drastis ([[08 - Ras, Fisiologi Tempa, & Politik Spesies]]), tidak ada dua bangsa yang membangun bengkel dengan cara yang identik:

- **Manusia (*The Tempered*) — Bengkel Modular Serikat**: Mengutamakan fleksibilitas; desain *Republik Ferrum* memakai rel penggeser kuali dan rak perkakas cepat agar satu bengkel dapat menerima berbagai komisi harian.
- **Ferrok-Kin (*The Iron-Lunged*) — Tungku Kaldera Terbuka**: Di *Val-Karos* (dipelopori [[Magnar Iron-Lung]]), bengkel tidak memiliki dinding penyekat panas—tungku menggali langsung ke urat magma bawah tanah tanpa *bellows* manual.
- **Aethel-Born (*The Ley-Veined*) — Menara Resonansi Akustik**: Di *Konklaf Aethel* ([[Lyraen of the Spire]]), api arang dianggap "kotor"; mereka menempa menggunakan kuali induksi *Leyline* dan paron kristal [[Mythril]] yang bergetar harmonis.
- **Kineti-Constructs (*The Self-Forged*) — Bengkel Otomasi Roda Gigi**: Dipopulerkan [[Unit-00 The Clockwork Heretic]] di *Kawah Hitam*; memadukan palu hidrolik bertenaga [[Aether Turbine]] dan bahkan memakai pelat dada sendiri sebagai landasan darurat (*Body-as-Anvil*).
- **Pelagians (*The Tide-Forged*) — Kubah Hidrostatik Bawah Laut**: Di *Atol Tulang Leviathan* ([[Nerissa of the Atoll]]), mereka menambatkan bengkel di atas ventilasi hidrotermal dasar laut untuk teknik *Hydrostatic Tempering* bagi [[Thalassite]].
- **Star-Scarred (*The Fractured*) — Ruang Hampa Senyap**: Di *Star-Watch Citadel* ([[Vaelen The Fractured Null]]), bengkel dibangun tanpa cahaya api, memanfaatkan ruang vakum dingin ekstrem untuk menjinakkan [[Voidsteel]] dan [[Chronosteel]].

---

## 6. Tungku Liar: 5 *Natural Wonders* sebagai Bengkel Puncak

Sebagian artefak `Mythos`–`Cosmic` dan *Anomaly Alloy* tertentu melampaui kapasitas bengkel buatan makhluk fana. Penempa tingkat tinggi wajib membawa [[Portable Forge-Cube]] serta zirah ekspedisi menuju lima keajaiban alam di [[07 - Kepulauan, Keajaiban Alam, & Samudra Tak Terjamah]]:

| Natural Wonder | Lokasi Geografis | Manfaat Tempa Eksklusif | Material & Produk Unggulan |
| :--- | :--- | :--- | :--- |
| **1. The Eternal Quench** | Perbatasan *Obsidian Caldera* & *Pale Wastes* | Pendinginan *Dual-Polarity* tanpa *Quench Shock* (`QSI` turun `-60%`) | *Anomaly Alloy* panas-dingin ([[Magmaite]] + [[Froststeel]]) |
| **2. The Glass Spire** | *Kepulauan Kaca-Garam* | Sumber arus plasma petir alami tiap 3 detik untuk *inlay* & pengisian Core | [[Fulgurite-Gold]], [[Storm Heart]], *Arcane Rail* |
| **3. The Mirror Sea** | Sabuk pesisir *Fractured Horizons* | Pantulan cahaya bintang & bulan berintensitas ganda pada malam hari | [[Lunar Silver]], [[Starlight Steel]], *Phase-Shift* gear |
| **4. The Inverted Caldera** | Puncak vulkanik terbalik *Screaming Peaks* | Medan gravitasi terbalik alami yang memangkas bobot logam padat `T5` | [[Neutronium]], [[Solarite]], jalur pemulihan *Sol-Valkor* ([[Primordial Weapons - The Unforged]]) |
| **5. The Abyssal Forge-Trench** | Palung samudra *Atol Tulang Leviathan* | Tekanan hidrostatik jutaan ton berpadu ventilasi magma super-panas | [[Thalassite]], [[Pelagium]], zirah laut dalam tanpa sambungan |

---

## 7. Protokol Keselamatan & Kegagalan Infrastruktur

Sesuai [[Sistem Kegagalan Tempa & Kerusakan Material]] dan [[Hukum Keterbatasan & Kemustahilan]]:
1. **Aturan Degradasi Alat (`(T_metal - T_hammer) × 30%`)**: Memukul logam `T4` memakai palu `T2` akan merusak permukaan palu sebesar `60%` per sesi dan menyisakan *Slag Inclusion* pada bilah.
2. **Larangan Re-Smelting *Point of No Return***: Kuali `T1–T3` dapat mendaur ulang kegagalan logam fana (*yield* `50–70%`), tetapi bongkahan gagal [[Adamantite]], [[Neutronium]], atau [[Voidsteel]] yang telah dingin membeku **tidak dapat dilebur ulang**—hanya dapat dipecah menjadi amunisi atau diselamatkan melalui *Kintsugi Salvage*.
3. **Ledakan Inti & Risiko Tubuh Penempa**: Kegagalan mengendalikan *Resonance Backpressure* (`> +20`) pada tungku tanpa kubah [[Iridium]] dapat menghancurkan sebagian bengkel sekaligus mencederai lengan penempa—memicu jalur lore *Trans-Racial* ([[Clockwork Prosthetic Arm Valkyrie]] atau mutasi *Calamity-Tamer*).

---

## Navigasi World Bible
- Sebelumnya: [[05 - Peta Makro, Kota Besar, & Jalur Dagang]]
- Selanjutnya: [[07 - Kepulauan, Keajaiban Alam, & Samudra Tak Terjamah]]
- Ras & Fisiologi: [[08 - Ras, Fisiologi Tempa, & Politik Spesies]]
- Tokoh Legendaris: [[09 - Tokoh Legendaris & Dewa Tempa]]
- Core Loop & Kegagalan: [[Flowchart & Core Loop]] | [[Sistem Kegagalan Tempa & Kerusakan Material]]
- Beranda Vault: [[00-START-HERE]]
