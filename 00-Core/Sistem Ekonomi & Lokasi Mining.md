---
title: "Sistem Ekonomi & Lokasi Mining"
category: "Core Economy & World"
version: "1.0.0"
status: "Active"
tags:
  - core
  - economy
  - mining
  - currency
---

# Sistem Ekonomi & Lokasi Mining

> [!abstract] Filosofi Ekonomi Berbasis Material
> Dalam [[Konsep Game Engine|Blacksmith & Crafting Game Engine]], mata uang tidak dipisahkan dari sistem metalurgi. Nilai sebuah logam ditentukan oleh kelangkaan ekstraksi, tingkat bahaya lokasi tambang, kebutuhan tungku (`Thermal Tier`), dan batas hukum dunia—mulai dari koin yang dapat dilebur langsung di kuali hingga material kosmik yang mustahil dibeli dengan uang.

---

## 1. Sistem Ekonomi 3-Lapis

### Tier 1 — Koin Logam Mulia (`Coin`)
Mata uang harian kerajaan, serikat pedagang, dan pasar terbuka yang digunakan untuk transaksi logam kelas `T1`–`T2` (`Normal` s/d `Rare`), jasa reparasi, serta kebutuhan bengkel dasar.

| Denominasi | Kode | Nilai Konversi (`100:1`) | Komposisi Utama |
| :--- | :---: | :--- | :--- |
| **Copper Coin** | `CC` | Basis (`1 CC`) | [[Copper]] standar pasar |
| **Silver Coin** | `SC` | `100 CC = 1 SC` | [[Silver]] murni cetak kerajaan |
| **Gold Coin** | `GC` | `100 SC = 1 GC` (`10.000 CC`) | [[Gold]] standar perbendaharaan |
| **Platinum Coin** | `PC` | `100 GC = 1 PC` (`1.000.000 CC`) | Logam mulia putih murni (setara katalis/stabilizer kelas tinggi) |

> [!tip] Mekanik Unik Blacksmith: Peleburan Koin (*Coin Smelting*)
> Karena koin Tier 1 benar-benar dicetak dari logam asli, seorang pandai besi dapat **melebur tumpukan koin langsung di dalam kuali** untuk memperoleh bahan crafting darurat tanpa pergi ke tambang!
> - **Rasio Konversi Material**:
>   - `40 Copper Coin` → `1 Ingot` [[Copper]] *(kemurnian 90%)*
>   - `25 Silver Coin` → `1 Ingot` [[Silver]] *(kemurnian 92%)*
>   - `15 Gold Coin` → `1 Ingot` [[Gold]] *(kemurnian 95%)*
>   - `1 Platinum Coin` → `1 Unit Noble Catalyst` *(stabilizer anti-oksidasi setara penguat [[Iridium]] minor)*
> - **Konsekuensi Dunia & Risiko**:
>   - Peleburan koin menyisakan sedikit *Slag* pengotor cetakan (*Mint Alloy Impurity*) sehingga butuh penyulingan ulang untuk mencapai kemurnian `100%`.
>   - Di wilayah kekuasaan kerajaan tertentu, **melebur mata uang resmi secara terang-terangan dianggap ilegal (*Mint Defacement*)**—menurunkan *Kingdom Renown* atau memicu inspeksi Serikat Perbendaharaan bila ketahuan!

---

### Tier 2 — Mana-Crystal / Aether Token (`Mana Stone`)
Mata uang energi magis yang berlaku di **Serikat Grandmaster, Akademi Enchanter, dan Pasar Gelap Metalurgi** untuk transaksi material `T3`–`T4`, logam bermana tinggi (`Epic`–`Legendary`), serta katalis langka. Uang koin biasa ditolak pada tingkat ini karena logam `T3`–`T4` menyimpan densitas energi yang jauh melampaui nilai emas.

| Satuan | Nilai Konversi | Penggunaan Utama |
| :--- | :--- | :--- |
| **Lesser Mana Stone** | Basis Tier 2 *(≈ `12–15 GC` di pasar bebas, fluktuatif)* | Logam `T3` awal ([[Tungsten]]), cairan quenching, & katalis dasar |
| **Mana Crystal** | `10 Lesser Mana Stone = 1 Mana Crystal` | Logam `Epic` berdaya mana tinggi ([[Mythril]], [[Orichalcum]], [[Magmaite]], [[Froststeel]], [[Bloodstone Iron]], [[Iridium]]) |
| **Aether Token** | `10 Mana Crystal = 1 Aether Token` | Material `Legendary` & `T4` ([[Adamantite]], [[Starlight Steel]], [[Aetherium Shard]]), serta izin pemakaian *Star-Kiln* |

---

### Tier 3 — Barter, Renown, & Kontrak (`Barter`)
Berlaku mutlak untuk seluruh logam **Extraterrestrial** serta material bencana/singularity (`Mythos`, `Godly`, `Cosmic`). **Material pada Tier 3 tidak dapat dibeli dengan uang koin maupun Mana-Crystal dalam jumlah berapa pun.**

Cara perolehan dan pertukaran pada Tier 3:
1. **Barter Relik Setara**: Menukar senjata *Masterwork*, artefak `Legendary`/`Mythos`, atau *Anomaly Alloy* langka dengan faksi penjaga bintang atau sesama Grandmaster.
2. **Renown & Otoritas Faksi**: Mencapai reputasi puncak di *Astral Observatory*, *Archmage Council*, *Ordo Surya*, atau *Dewan Sunyi* untuk memperoleh hak akses ekspedisi.
3. **Kontrak Darah / Ekspedisi Dunia**: Menyelesaikan kontrak berburu boss kosmik, menstabilkan anomali dimensi, atau menyumbangkan cetak biru legendaris.
4. **Hukum Tunggal (`1-of-1`)**: Khusus untuk [[Chronosteel]] (`Godly`) dan [[Primordial Ore]] (`Cosmic`), transaksi konvensional sama sekali tidak eksis—material hanya berpindah melalui *World Event*, suksesi artefak, atau kesepakatan bersejarah antar-pemegang *Singularity*.

---

## 2. Tabel Master Lokasi Mining, Risiko, & Nilai Jual Dasar (28 Logam)

> [!note] Keterangan Nilai Jual
> Nilai jual dasar di bawah ini mengacu pada **1 unit Ingot / Shard murni** hasil ekstraksi standar sebelum proses *alloying*, *tempering*, atau *upgrade* (`+1` s/d `+99`). Referensi sifat fisik & suhu tersedia di [[Wiki Logam - Master Index]] dan [[Sistem Kompleksitas Metalurgi]].

### A. Terrestrial Metals (13)

| Logam | Rarity / Thermal | Lokasi Mining | Risiko & Syarat Tambang | Nilai Jual Dasar | Currency Tier |
| :--- | :---: | :--- | :--- | :--- | :---: |
| [[Copper]] | `Normal` / `T1` | Bukit Petir & Tambang Permukaan Dangkal | **Rendah** — Sambaran petir musiman & monster tambang tingkat rendah | `25 Copper Coin / Ingot` | `Coin` |
| [[Iron]] | `Normal` / `T1` | Pegunungan Besi & Tambang Rawa Bijih | **Rendah** — Runtuhan terowongan & gas tambang ringan | `60 Copper Coin / Ingot` | `Coin` |
| [[Silver]] | `Uncommon` / `T1` | Gua Batu Kapur & Urat Hidrotermal Bawah Tanah | **Sedang** — Sarang *Undead* gua & kabut beracun lembap | `15 Silver Coin / Ingot` | `Coin` |
| [[Gold]] | `Uncommon` / `T1` | Sungai Aluvial Kuno & Urat Kuarsa Pegunungan | **Sedang** — Perampok jalur tambang, penjaga tanah, & pajak kerajaan ketat | `8 Gold Coin / Ingot` | `Coin` |
| [[Titanium]] | `Rare` / `T2` | Puncak Gunung Berangin & Tebing Badai Dataran Tinggi | **Tinggi** — Angin badai ekstrem, hipoksia, & alat tambang wajib kelas `Rare+` | `45 Gold Coin / Ingot` | `Coin` |
| [[Dark Iron]] | `Rare` / `T2` | Medan Perang Purba & Jurang *Underdeep* | **Tinggi** — Aura dendam/kutukan pasif, roh prajurit, & kegelapan pekat | `65 Gold Coin / Ingot` | `Coin` |
| [[Tungsten]] | `Rare` / `T3` | Inti Gunung Mati & Zona Tektonik Kerak Dalam | **Tinggi** — Tekanan batuan ekstrem, panas sisa vulkanik, & beliung `T3` wajib | `12 Lesser Mana Stone / Ingot` | `Mana Stone` |
| [[Mythril]] | `Epic` / `T2` | Terowongan Sungai Mana & Persimpangan Urat *Leyline* | **Tinggi** — Saturasi mana (*Mana Sickness*) & penjaga roh *Leyline* | `35 Mana Crystal / Ingot` | `Mana Stone` |
| [[Orichalcum]] | `Epic` / `T3` | Reruntuhan Peradaban Tenggelam & Kuil Surya Dasar Laut | **Sangat Tinggi** — Tekanan laut dalam, suplai napas/sihir air, & konstruksi penjaga kuno | `55 Mana Crystal / Ingot` | `Mana Stone` |
| [[Magmaite]] | `Epic` / `T3` | Kaldera Aktif & Gua Tidur Naga Api Purba | **Sangat Tinggi** — Suhu lahar mematikan, zirah tahan panas `T3` wajib, & ancaman naga api | `60 Mana Crystal / Ingot` | `Mana Stone` |
| [[Froststeel]] | `Epic` / `T2` | Jurang Gletser Abadi & Puncak Tundra Beku Waktu | **Sangat Tinggi** — Hipotermia ekstrem, badai kristal es, & panen dingin tanpa api | `50 Mana Crystal / Ingot` | `Mana Stone` |
| [[Bloodstone Iron]] | `Epic` / `T2` | Sarang Monster Puncak & Kawah Altar Darah Purba | **Sangat Tinggi** — Predator kelas Boss & efek *Blood Drain* selama ekstraksi | `55 Mana Crystal / Ingot` | `Mana Stone` |
| [[Adamantite]] | `Legendary` / `T3` | Perbatasan Mantel Bumi & Celah Lempeng Tektonik Terdalam | **Ekstrem** — Tekanan mantel & panas masif; hanya bisa dipotong bor/beliung `T3+` berkatalis | `180 Aether Token / Ingot` | `Mana Stone` |

---

### B. Meteoric Metals (5)

| Logam | Rarity / Thermal | Lokasi Mining | Risiko & Syarat Tambang | Nilai Jual Dasar | Currency Tier |
| :--- | :---: | :--- | :--- | :--- | :---: |
| [[Meteoric Iron]] | `Rare` / `T2` | Kawah Jatuh Bintang & Padang Gurun Meteorit | **Sedang-Tinggi** — Radiasi sisa api langit, anomali magnetik, & perebutan antar-faksi | `80 Gold Coin / Ingot` | `Coin` |
| [[Iridium]] | `Epic` / `T3` | Lapisan Cincin Kawah Meteorit Purba | **Tinggi** — Batuan luar biasa keras, racun mineral purba, & ekstraksi kimiawi khusus | `95 Mana Crystal / Ingot` | `Mana Stone` |
| [[Starlight Steel]] | `Legendary` / `T3` | Puncak Jatuhan Hujan Bintang & Kawah Astral Malam | **Sangat Tinggi** — Hanya dapat dilacak & dipanen pada malam hari; dijaga entitas astral | `220 Aether Token / Ingot` | `Mana Stone` |
| [[Aetherium Shard]] | `Legendary` / `T4` | Zona Jatuhan Komet Celah Dimensi (*Rift Fall Zone*) | **Ekstrem** — Anomali hilangnya gravitasi, badai mana murni, & wadah segel anti-ledakan wajib | `350 Aether Token / Shard` | `Mana Stone` |
| [[Calamity Ore]] | `Mythos` / `T4` | Kawah Pemusnah Dunia Terlarang (*Cataclysm Crater*) | **Katastrofik** — Radiasi bencana, degradasi alat tambang, & pemicu *Local Disaster Event* | `Barter Relik Mythos / Kontrak Darah Guild` | `Barter` |

---

### C. Extraterrestrial Metals (7)

| Logam | Rarity / Thermal | Lokasi Mining | Risiko & Syarat Tambang | Nilai Jual Dasar | Currency Tier |
| :--- | :---: | :--- | :--- | :--- | :---: |
| [[Lunar Silver]] | `Legendary` / `T4` | Pecahan Kawah Bulan & Altar Pasang-Surut Astral | **Ekstrem** — Ilusi persepsi & bayangan hidup; wajib panen saat malam purnama | `Barter Artefak Legendary / Renown Astral Tier IV` | `Barter` |
| [[Solarite]] | `Legendary` / `T4` | Titik Jatuhan Semburan Korona Matahari (*Solar Flare Crater*) | **Ekstrem** — Panas plasma membakar & kebutaan radiasi; wajib pelindung obsidian & penahan `T4` | `Barter Artefak Legendary / Kontrak Ordo Surya` | `Barter` |
| [[Neutronium]] | `Mythos` / `T5` | Sisa Keruntuhan Inti Bintang Neutron (*Deep-Space Anomaly*) | **Katastrofik** — Gravitasi penghancur mutlak; mustahil dipanen tanpa *Gravity-Rig* & izin ekspedisi | `Barter Relik Mythos / Kontrak Ekspedisi Kosmik` | `Barter` |
| [[Nebulite]] | `Mythos` / `T4` | Awan Nebula Kondensasi & Puncak Badai Ruang Angkasa | **Katastrofik** — Logam semi-cair mudah menguap bila tanpa *Magnetic Containment Vessel* | `Barter Relik Mythos / Renown Archmage Council` | `Barter` |
| [[Voidsteel]] | `Mythos` / `T5` | Celah Kehampaan Antar-Galaksi (*Intergalactic Abyss Rift*) | **Katastrofik** — Suhu *Absolute Zero* & penghapusan seluruh sihir pelindung penambang | `Barter Artefak Terlarang / Kontrak Rahasia Dewan Sunyi` | `Barter` |
| [[Chronosteel]] | `Godly` *(1-of-1)* / `T5` | Horison Celah Dimensi Waktu (*Chrono-Rift Singularity*) | **Singularity** — Distorsi penuaan/pembekuan waktu & penolakan paradoks *World Lock* | `Tak Ternilai — Kontrak Dunia / Barter 1-of-1` | `Barter` |
| [[Primordial Ore]] | `Cosmic` *(1-of-1)* / `T5` | Titik Fajar Penciptaan (*Cosmic Genesis Singularity*) | **Singularity Mutlak** — Memicu *World Event*, anomali realitas, & ancaman entitas Cosmic | `Tak Ternilai — Ekspedisi Dunia / Barter Singularity 1-of-1` | `Barter` |

---

### D. Abyssal & Natural Wonder Metals (3)

| Logam | Rarity / Thermal | Lokasi Mining | Risiko & Syarat Tambang | Nilai Jual Dasar | Currency Tier |
| :--- | :---: | :--- | :--- | :--- | :---: |
| [[Thalassite]] | `Legendary` / `T4` | *The Abyssal Forge-Trench* (Palung Hidrotermal Samudra) | **Ekstrem** — Tekanan jutaan ton air laut, ventilasi super-panas, & ancaman Leviathan laut dalam | `Barter Relik Legendary / Kontrak Ekspedisi Laut Dalam` | `Barter` |
| [[Fulgurite-Gold]] | `Mythos` / `T4` | Inti *The Glass Spire* (*Kepulauan Kaca-Garam*) | **Ekstrem** — Sambaran petir tiap 3 detik, kaca fulgurit setajam silet, & muatan plasma konstan | `420 Aether Token / Filigree Ingot (atau Barter Tier 3)` | `Barter` |
| [[Pelagium]] | `Mythos` / `T5` | Mata Badai *The Uncharted Shroud* (Samudra Tak Terjamah) | **Katastrofik** — Topan abadi, hujan korosif, kabut buta persepsi, & *Primordial Leviathans* | `Barter Relik Mythos / Kontrak Ekspedisi Uncharted Shroud` | `Barter` |

---

## Navigasi Terkait
- [[Konsep Game Engine]] — Visi menyeluruh, modularitas, upgrade `+1`–`+99`, & Hukum Tunggal
- [[Sistem Kompleksitas Metalurgi]] — 4 parameter metalurgi & tabel hasil penggabungan
- [[Wiki Logam - Master Index]] — Indeks statistik lengkap seluruh **28 logam**
- [[07 - Kepulauan, Keajaiban Alam, & Samudra Tak Terjamah]] — Lokasi tambang 3 logam *Abyssal & Wonders* ([[Thalassite]], [[Pelagium]], [[Fulgurite-Gold]])
- [[Template - Metal Entry]] — Template standar pencatatan logam baru
