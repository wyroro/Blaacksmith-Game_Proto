---
title: "05 - Peta Makro, Kota Besar, & Jalur Dagang"
category: "World Bible"
realm: "Khor-Vael (The Tempered Realm)"
status: "Active"
tags:
  - worldbuilding
  - world-bible
  - khor-vael
  - map
  - trade-routes
---

# 05 — Peta Makro, Kota Besar, & Jalur Dagang *Khor-Vael*

> [!abstract] Urat Nadi Logistik Sang Alam Tempaan
> Kekuatan setiap bengkel di *Khor-Vael* bergantung pada keamanan jalur pengangkutan bijih dari tambang terpencil menuju kota-kota besar—baik melalui karavan darat maupun pelayaran berbahaya melintasi tiga gugusan kepulauan menuju tepi *The Uncharted Shroud* ([[07 - Kepulauan, Keajaiban Alam, & Samudra Tak Terjamah]]).

---

## 1. Peta Makro Topologi Wilayah & Jalur Dagang

```mermaid
flowchart TB
    PW["UTARA: The Pale Wastes\n(Froststeel & Altar Lunar Silver)"]
    FH["PUNCAK LANGIT: The Fractured Horizons\n(The Astral Wardens — T4-T5 & Singularity)"]
    SP["BARAT: The Screaming Peaks & Obsidian Caldera\n(Titanium, Tungsten, Magmaite, Adamantite)"]
    AH["PUSAT: The Anvil Heartlands\n(Kota Besi & Ibu Kota Sovereign Courts)"]
    LH["TIMUR: The Leyline Hollows & Sunken Ruins\n(The Leyline Conclave — Mythril & Orichalcum)"]
    SW["SELATAN: The Scarred Wastes\n(The Crater Scavengers — Meteoric, Iridium, Calamity)"]

    K_GLASS["LAUT TIMUR: Kepulauan Kaca-Garam\n(The Glass Spire — Fulgurite-Gold)"]
    K_MAG["LAUT SELATAN: Kepulauan Magnetis\n(Lodestone — Meteoric & Iridium)"]
    K_ATOL["LAUT BARAT-DAYA: Atol Tulang Leviathan\n(The Abyssal Forge-Trench — Thalassite)"]
    SHROUD["TEPI DUNIA: The Uncharted Shroud\n(Mata Badai — Pelagium & Rumor Primordial)"]

    FH -.->|Ekspedisi Astral| PW
    PW <-->|Jalur Cryo-Caravan| AH
    SP <-->|Jalur Rel Baja| AH
    AH <-->|Jalur Sungai Mana| LH
    AH <-->|Jalur Kawah Selatan| SW

    LH <-->|Pelayaran Timur| K_GLASS
    SW <-->|Kapal Non-Besi| K_MAG
    SP <-->|Ekspedisi Palung| K_ATOL
    K_ATOL -.->|Batas Terlarang| SHROUD
    K_GLASS -.->|Kabut Shroud| SHROUD
```

---

## 2. Lima Kota Besar & Pusat Bengkel Utama

| Kota / Benteng | Wilayah ([[03 - Atlas Geografi & Ekosistem Bioma]]) | Faksi Penguasa ([[Faksi & Wilayah Dunia]]) | Peran Ekonomi & Metalurgi |
| :--- | :--- | :--- | :--- |
| **Val-Anvil (*The Gilded Capital*)** | *The Anvil Heartlands* | *The Sovereign Courts* | Pusat cetak koin `100:1`, bursa *Sovereign Request*, & pengawasan *The Flesh Edict* |
| **Ironhearth Hold** | *The Anvil Heartlands* / Kaki *Screaming Peaks* | *The Ironbound Guild* | Kota tungku raksasa terbesar; pusat peleburan [[Iron]], [[Tungsten]], & pelabuhan rel [[Adamantite]] |
| **Aethel-Spire (*Conservatory of Chimes*)** | *The Leyline Hollows* | *The Leyline Conclave* | Pusat bursa Tier 2 (*Mana Crystal / Aether Token*), akademi 10 Rune, & pelabuhan menuju *Kepulauan Kaca-Garam* ([[Fulgurite-Gold]]) |
| **Cinder-Rim Outpost** | *The Scarred Wastes* | *The Crater Scavengers* | Kota benteng bergerak di tepi kawah; pasar utama [[Meteoric Iron]], [[Iridium]], kapal non-besi untuk *Kepulauan Magnetis*, & pasar gelap [[Calamity Ore]] |
| **Star-Watch Citadel** | Puncak *The Pale Wastes* / *Fractured Horizons* | *The Astral Wardens* | Observatorium *The Forge Constellation*, lokasi *Star-Kiln / Singularity Anvil*, & dermaga ekspedisi *The Mirror Sea* serta *The Uncharted Shroud* |

---

## 3. Jalur Dagang Darat & Laut Strategis

1. **Jalur Rel Baja (*The Iron Spine*)**: Menghubungkan *Ironhearth Hold* dengan *The Screaming Peaks* untuk mengangkut [[Tungsten]], [[Titanium]], [[Magmaite]], dan [[Adamantite]] menggunakan gerobak tahan panas berinsulasi basal.
2. **Jalur Sungai Mana (*The Ley-Canal*)**: Jalur kapal tongkang bermana antara *Val-Anvil* dan *Aethel-Spire* untuk distribusi [[Mythril]], [[Orichalcum]], serta *Mana Crystal*.
3. **Jalur Pelayaran Kepulauan (*The Outer Sea Lanes*)** — Terhubung langsung ke [[07 - Kepulauan, Keajaiban Alam, & Samudra Tak Terjamah]]:
   - **Rute Kaca-Petir**: Dari pesisir *Leyline Hollows* menuju *Kepulauan Kaca-Garam* demi memanen *Cryo-Brine* dan [[Fulgurite-Gold]] di *The Glass Spire*.
   - **Rute Non-Besi (*Wood-Hull Route*)**: Dari *Cinder-Rim* ke *Kepulauan Magnetis* menggunakan kapal khusus *Ironwood* berpasak [[Titanium]] agar tidak terseret tebing magnetik.
   - **Rute Palung Leviathan**: Ekspedisi berisiko ekstrem menuju *Atol Tulang Leviathan* untuk menambang [[Thalassite]] di *The Abyssal Forge-Trench* dan memburu jejak [[Pelagium]] di tepi *The Uncharted Shroud*.

---

## Navigasi World Bible
- Selanjutnya: [[06 - Infrastruktur Tungku & Arsitektur Bengkel (T1-T5)]]
- Kepulauan & Samudra: [[07 - Kepulauan, Keajaiban Alam, & Samudra Tak Terjamah]]
- Atlas Bioma: [[03 - Atlas Geografi & Ekosistem Bioma]]
- Hukum & Rantai Pasok: [[04 - Hukum Sosial, Ekonomi, & Moralitas Tabu]]
- Ekonomi & Mining: [[Sistem Ekonomi & Lokasi Mining]]
- Logam Samudra: [[Thalassite]] | [[Pelagium]] | [[Fulgurite-Gold]]
- Beranda Vault: [[00-START-HERE]]
