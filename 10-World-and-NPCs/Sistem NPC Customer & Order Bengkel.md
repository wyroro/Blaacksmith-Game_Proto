---
title: "Sistem NPC Customer & Order Bengkel"
category: "World Ecosystem"
status: "Active"
tags:
  - gamedev
  - npc
  - orders
  - crafting-loop
  - living-world
---

# Sistem NPC Customer & Order Bengkel

> [!abstract] Pesanan Berbasis Masalah (*Problem-Driven Crafting*)
> Dalam [[Konsep Game Engine|Blacksmith & Crafting Game Engine]], pelanggan NPC **tidak pernah meminta angka mentah** seperti *"Buatkan pedang Attack +50"*. Mereka datang membawa **masalah tempur, ancaman lingkungan, atau misteri monster nyata**. Tugas sang pandai besi adalah mendiagnosis masalah tersebut lalu merancang solusi terbaik lewat kombinasi logam (`01-Metals/`), Armor 3-Lapis ([[Wiki Armor & Gear - Master Index]]), *Freeform Kitbashing* ([[Sistem Kitbashing & Kreativitas Bebas]]), dan katalis/rune (`07-Enchantments-and-Catalysts/`).

---

## 1. Tiga Tipe Pesanan Bengkel

| Tipe Pesanan | Tier & Skala | Sumber Klien ([[Faksi & Wilayah Dunia]]) | Karakteristik Masalah | Mata Uang / Imbalan ([[Sistem Ekonomi & Lokasi Mining]]) |
| :--- | :---: | :--- | :--- | :--- |
| **1. Standard Commission** | `Normal – Rare` (`T1–T2`) | Petualang lokal, milisi kota, penambang *Ironbound Guild* | Masalah taktis harian: wabah *Undead* gua, badai petir tambang, atau perlengkapan ekspedisi awal | **Tier 1 (`Coin`)** — *Copper / Silver / Gold Coin* + bonus *Tip* & *Renown* lokal |
| **2. Expedition Contract** | `Epic – Legendary` (`T3–T4`) | *Crater Scavengers*, *Leyline Conclave*, pasukan elit | Misi berisiko tinggi: menembus kaldera [[Magmaite]], memecah batuan [[Adamantite]], atau menghadapi Boss elemental berat | **Tier 2 (`Mana Stone`)** — *Mana Crystal / Aether Token* + **Bagi Hasil Bijih/Core** (*Dragon Stone*, *Monster Heart*) |
| **3. Sovereign Request** | `Mythos – Cosmic` (`T4–T5`) | *Sovereign Courts*, *Astral Wardens*, atau tokoh legendaris dunia | Krisis pembentuk era: membungkam *Archmage* terlarang, menstabilkan anomali dimensi, atau menempa artefak **1-of-1** | **Tier 3 (`Barter / Renown / Kontrak`)** — Relik `Mythos`, akses *Singularity Anvil*, *Primordial Ash*, & hak *World Registry* |

### Contoh Pesanan Berbasis Masalah vs Solusi Kreatif
- **Masalah**: *"Kavaleri kami terus jatuh di jembatan badai karena tombak besi terlalu berat dan petir menyambar zirah mereka."*
  - **Solusi Kreatif A**: Menempa [[Storm-Caller Pike]] ([[Titanium]] + [[Copper]]) untuk memanfaatkan petir alih-alih melawannya.
  - **Solusi Kreatif B**: Menempa [[Copper-Coil Brigandine]] + [[Gale-Runner Hauberk]] untuk *grounding* listrik dan kelincahan.
- **Masalah**: *"Tim bor kami selalu gagal menembus lapisan mantel bumi dan dua orang pingsan karena panas dan racun."*
  - **Solusi Kreatif**: Merakit [[Calamity-Diver Suit]] (*Anti-Rad Core*) + [[Rune-Tipped Adamantite Drill]].

---

## 2. Mekanik *Living Feedback Loop* (Konsekuensi Nyata di Dunia)

Karya yang diserahkan ke NPC **tidak lenyap ke ruang hampa** setelah dibayar—NPC benar-benar membawanya ke medan perang atau lokasi tambang, lalu hasil ekspedisinya kembali memengaruhi bengkel pemain!

```mermaid
flowchart TD
    ORD["1. NPC Datang Membawa Masalah\n(Standard / Expedition / Sovereign)"] --> CRAFT["2. Diagnosis & Penempaan\n(Pilih Logam, Core, Rune, Mitigasi Debuff)"]
    CRAFT --> DEPLOY["3. NPC Berangkat ke Medan Nyata\n(Simulasi Hazard, Boss, & Trade-Off Gear)"]
    DEPLOY -->|"Solusi Tepat & Stabil"| WIN["4A. NPC Selamat & Sukses\n- Battle-Tested XP Mengalir Balik\n- Drop Langka / Bijih Bonus\n- +Renown Faksi & Chronicle Fame"]
    DEPLOY -->|"Overheat / Gear-Jam / Salah Polaritas"| FAIL["4B. Senjata Gagal / Macet\n- Penurunan Renown & Tuntutan Rugi\n- Luka Permanen atau Kematian NPC!\n- Rumor Buruk di Guild"]
    WIN --> NEXT["Membuka Pesanan Tier Lebih Tinggi\n& Relasi Loyalitas Klien"]
    FAIL --> CONSEQ["Kehilangan Jalur Klien / Embargo Faksi"]
```

### A. Dampak Positif (NPC Selamat & Menang)
1. **Battle-Tested XP**: Sebagian pengalaman tempur NPC mengalir balik ke pandai besi sesuai aturan [[Sistem Leveling & Spesialisasi Langka]], bahkan membantu menyelesaikan syarat *Breakthrough Trial*.
2. **Bonus Drop & Material Langka**: Klien *Expedition Contract* yang pulang selamat membawa sisa rampasan langka (*Monster Heart*, *Storm Heart*, bongkahan [[Iridium]], atau potongan *Wyvern-Blood*) sebagai bentuk terima kasih.
3. **Chronicle & Reputasi Viral**: Senjata yang menumbangkan Boss di tangan NPC mencatat sejarah (*Chronicle Binding*), menaikkan harga jual seluruh karya ber-tanda tangan pemain dan memancing klien *Sovereign Request*.

### B. Dampak Negatif (Senjata Gagal, Macet, atau *Trade-Off* Mematikan)
1. **Kegagalan Teknis di Medan Perang**: Jika pemain menyerahkan senjata *Unstable Blend* yang rapuh, mekanisme *Clockwork Heresy* yang macet (*Gear-Jam*), atau pedang [[Bloodstone Iron]] tanpa aksesori mitigasi *Blood Toll*, NPC dapat kalah di tengah misi!
2. **Penurunan Renown & Embargo**: Klien yang selamat namun nyaris tewas karena cacat tempa akan menyebarkan rumor buruk di [[Faksi & Wilayah Dunia]], menurunkan *Renown*, menaikkan pajak bahan, atau mencabut akses bengkel publik.
3. **Kematian Permanen NPC (*Permadeath Consequence*)**: Pada *Expedition Contract* dan *Sovereign Request* berbahaya, kesalahan fatal—seperti mengirim penambang ke kaldera [[Magmaite]] memakai [[Froststeel]] tanpa isolasi—dapat mengakibatkan **kematian permanen NPC tersebut** beserta hilangnya rantai misi atau pasokan bahan langka yang hanya ia miliki!

---

## Navigasi Terkait
- [[Faksi & Wilayah Dunia]] — 5 Faksi pemberi pesanan, wilayah tambang, & reputasi
- [[Siklus Dunia & World Events]] — Event dunia yang memicu lonjakan pesanan darurat
- [[Template - NPC Order]] — Template pencatatan skenario pesanan NPC
- [[Sistem Leveling & Spesialisasi Langka]] — Mekanik *Battle-Tested XP*
- [[Flowchart & Core Loop]] | [[00-START-HERE]]
