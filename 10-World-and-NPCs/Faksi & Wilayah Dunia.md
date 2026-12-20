---
title: "Faksi & Wilayah Dunia"
category: "World Ecosystem"
status: "Active"
tags:
  - gamedev
  - factions
  - worldbuilding
  - economy
  - mining
---

# Faksi & Wilayah Dunia (*Factions & Territories*)

> [!abstract] Peta Kekuasaan Material
> Di dalam [[Konsep Game Engine|Blacksmith & Crafting Game Engine]], kekuasaan politik suatu faksi ditentukan oleh **urat logam apa yang mereka kuasai**. Membangun reputasi (*Renown*) dengan kelima faksi utama adalah kunci untuk membuka izin tambang berbahaya, mata uang tingkat tinggi ([[Sistem Ekonomi & Lokasi Mining]]), katalis langka, hingga bengkel `T4–T5`.

---

## 1. Tabel Master 5 Faksi Utama Dunia

| # | Nama Faksi | Wilayah Kekuasaan & Zona Tambang | Komoditas Logam Utama (`01-Metals`) | Mata Uang Dominan ([[Sistem Ekonomi & Lokasi Mining]]) | Spesialisasi Akrab ([[Hierarki & Spesialisasi Penempa]]) | Benefit Reputasi (*Renown Tiers I–IV*) |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **The Ironbound Guild** | Pegunungan Besi, Bukit Petir, & Inti Gunung Mati | [[Iron]], [[Copper]], [[Tungsten]], & pos bor [[Adamantite]] | **Tier 1 (`Coin`)** & *Lesser Mana Stone* | *Pyro-Metallurgist* & *Armorsmith* | **I–II**: Diskon bijih dasar `-15%` & sewa *Blast Forge*. **III–IV**: Akses *Magma Crucible* publik, cetak biru [[Rune-Tipped Adamantite Drill]], & izin daur ulang *Slag* guild |
| **2** | **The Crater Scavengers** | Padang Gurun Meteorit, Cincin Kawah Purba, & tepi *Cataclysm Crater* | [[Meteoric Iron]], [[Iridium]], [[Aetherium Shard]], [[Calamity Ore]] | **Tier 1–2** → **Tier 3 (`Barter / Kontrak Darah`)** | *Kinetic Artificer* & *Void-Handler* | **I–II**: Peta koordinat dini saat *Meteor Shower* ([[Siklus Dunia & World Events]]). **III–IV**: Pasokan katalis [[Iridium]], [[Dimensional Containment Tongs]], & akses eksklusif kawah *Calamity* |
| **3** | **The Leyline Conclave** | Terowongan Sungai Mana, Reruntuhan Tenggelam, & Menara Konservatorium | [[Mythril]], [[Orichalcum]], [[Silver]], [[Froststeel]] | **Tier 2 (`Mana Stone`: *Mana Crystal / Aether Token*)** | *Runesmith & Soul-Binder* | **I–II**: Akses arsip **10 Rune** ([[Wiki Rune & Ukiran]]). **III–IV**: Pembelian *Philosopher's Dust* & *Liquid Starlight* ([[Wiki Katalis & Media Pendingin]]), serta izin *Soul-Infusion* |
| **4** | **The Sovereign Courts** | Ibu Kota Kekaisaran, Sungai Aluvial Emas, Puncak Aethel, & gudang sitaan | [[Gold]], [[Titanium]], [[Dark Iron]] *(terawasi)*, & kontrak [[Adamantite]] | **Tier 1 (`Gold/Platinum Coin`)** & **Tier 3 (`Kontrak Bangsawan`)** | *Armorsmith* & *Multi-Smith Relay* | **I–II**: Bebas pajak tambang emas & lisensi *Coin Smelting* resmi. **III–IV**: Akses *Sovereign Request* bayaran tertinggi, gelar *Royal Grandmaster*, & koordinator *Relay Forging* antar-bengkel istana |
| **5** | **The Astral Wardens** | *Astral Observatory*, Kawah Bulan/Surya, & pos pemantau *Dimensional Rift* | [[Starlight Steel]], [[Lunar Silver]], [[Solarite]], [[Neutronium]], [[Nebulite]], [[Voidsteel]], [[Chronosteel]], [[Primordial Ore]] | **Tier 3 Mutlak (`Barter, Renown, & Kontrak Ekspedisi`)** — *Menolak Uang!* | *Void-Handler & Relic-Restorer* & *Forge-Ascendant* | **I–II**: Izin panen malam purnama & kacamata obsidian *Solarite*. **III–IV**: Akses *Star-Kiln* & *Singularity Anvil* (`T4–T5`), penyewaan *Gravity-Rig*, akses *Primordial Ash*, & data *World Singularity Registry* (`1-of-1`) |

---

## 2. Dinamika Rivalitas & Politik Faksi

> [!warning] Keseimbangan Reputasi (*Faction Tension*)
> Membantu satu faksi secara ekstrem dapat memicu ketegangan dengan faksi lain—memaksa pemain memilih sekutu strategis atau menjadi pandai besi netral yang cerdik:
> - **The Leyline Conclave vs The Crater Scavengers**: *Conclave* mengutuk perdagangan liar [[Calamity Ore]] dan *Calamity-Flask*, sementara *Scavengers* menuduh *Conclave* memonopoli *Mana Crystal*.
> - **The Sovereign Courts vs Pasar Gelap (*Underdeep*)**: Menjual terlalu banyak [[Dark Iron]] atau [[Bloodstone Iron]] secara terbuka menurunkan reputasi di *Sovereign Courts*, tetapi menaikkan akses di jaringan kontrak bayangan.
> - **The Astral Wardens**: Netral terhadap politik koin fana, namun langsung menandai pemain sebagai ancaman global jika melanggar segel *Singularity* atau menyalahgunakan [[Voidsteel]] tanpa *Conceptual Seal*.

---

## Navigasi Terkait
- [[Sistem NPC Customer & Order Bengkel]] — 3 tipe pesanan & *Living Feedback Loop*
- [[Siklus Dunia & World Events]] — Event dinamis yang mengguncang wilayah faksi
- [[Sistem Ekonomi & Lokasi Mining]] — Ekonomi 3-lapis & tabel 25 lokasi tambang
- [[Hierarki & Spesialisasi Penempa]] — Hubungan guild dengan *Relay Forging*
- [[Flowchart & Core Loop]] | [[00-START-HERE]]
