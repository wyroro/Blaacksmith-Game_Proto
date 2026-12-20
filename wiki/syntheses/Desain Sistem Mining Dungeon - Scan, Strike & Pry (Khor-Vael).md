---
title: "Desain Sistem Mining Dungeon - Scan, Strike & Pry (Khor-Vael)"
type: "synthesis"
category: "LLM Wiki"
status: "Active"
created: "2026-12-17"
updated: "2026-12-17"
sources:
  - "00-Core/Sistem Ekonomi & Lokasi Mining.md"
  - "12-World-Bible/03 - Atlas Geografi & Ekosistem Bioma.md"
  - "wiki/syntheses/Progress Pengembangan - Khor-Vael Forge Simulator & ANTIGRAVITY VN STUDIO.md"
source_count: 3
tags:
  - llm-wiki
  - game-design
  - mining
  - dungeon-delve
  - khor-vael
  - backlog
---

# Desain Sistem Mining Dungeon — *Scan, Strike & Pry* (Khor-Vael)

> [!abstract] Tujuan Desain
> Mengubah aktivitas mining di **Khor-Vael Forge Simulator** dari sekadar klik tombol instan menjadi **ekspedisi dungeon singkat (30–60 detik/sesi)** yang logis terhadap sistem waktu harian (`DAWN → NOON → DUSK → NIGHT`), taktil (*scan dinding → pukul batu hingga retak → congkel bijih utuh*), penuh unsur acak (*risk vs reward*), dan terhubung ke atmosfer **Blacksmithing RPG × Visual Novel**.

---

## 1. Studi Perbandingan Pola Mining di Game Lain

| Pola Game | Referensi Utama | Alur Inti (*Core Loop*) | Kekuatan | Catatan Adaptasi untuk Khor-Vael |
| :--- | :--- | :--- | :--- | :--- |
| **Floor / Depth Delve** | *Stardew Valley*, *Moonlighter*, *SteamWorld Dig* | Masuk lantai 1 → turun semakin dalam → pilih **pulang aman** atau **lanjut lebih dalam** | Ketegangan *push-your-luck* tinggi, terasa seperti ekspedisi sungguhan | Jangan dibuat labirin panjang yang menyita waktu dari inti *forging* & cerita |
| **Scan & Weak-Spot Pry** | *Warframe (Mining)*, *Deep Rock Galactic*, *Elite Dangerous* | **Scan/ping** dinding → **pukul titik lemah** → **congkel (*pry*)** bongkahan utuh | Sangat taktil; pemain merasakan proses memecah batu & mencongkel bijih | Jaga agar ringkas (3–6 ketukan + 1 congkelan) supaya tidak melelahkan |
| **Node-Based Expedition** | *Darkest Dungeon*, *Atelier*, *Sunless Sea* | 1 ekspedisi = 3–4 langkah ruang dengan pilihan jalur & event naratif singkat | Sangat cocok dengan UI 2D & gaya **Visual Novel** | Butuh variasi event agar tiap kedalaman tetap terasa segar |

---

## 2. Arsitektur 4 Fase *Khor-Vael Dungeon Mining Loop*

```mermaid
flowchart LR
    F1["FASE 1: ENTER DUNGEON\n(1 Ekspedisi = 1 Slot Waktu\nNarasi Pembuka Zona)"]
    F2["FASE 2: SCAN / PROSPECT\n(Kompas Resonansi -> 3 Node Acak:\nRich Vein / Volatile Seam / Cavern Event)"]
    F3["FASE 3: STRIKE & PRY\n(3-6 Ketukan Retak Batu + Crit\n-> Tombol Final PRY ORE!)"]
    F4["FASE 4: EXTRACT vs PUSH DEEPER\n(Amankan Satchel ke Gudang\natau Turun ke Depth 2 / 3)"]

    F1 --> F2 --> F3 --> F4
    F4 -- "Push Deeper (Depth +1, Loot +35%, Risiko Naik)" --> F2
```

### Rincian Tiap Fase

1. **FASE 1 — *Enter Dungeon* (`Depth 1`)**
   - Pemain masuk ke salah satu dari 7 zona ([[03 - Atlas Geografi & Ekosistem Bioma]] & [[Sistem Ekonomi & Lokasi Mining]]).
   - Dibuka oleh **1 baris narasi pembuka atmosferik** sesuai bioma + tas ekspedisi (*Satchel*) sementara yang menampung hasil sebelum diekstrak.
2. **FASE 2 — *Scan / Prospect* (Memindai Dinding Gua)**
   - Pemain menekan **`SCAN VEIN`** (kompas resonansi / ketukan cek gema) untuk memunculkan **3 pilihan titik acak**:
     - **Urat Stabil (*Rich Vein*)**: Risiko rendah, bijih utama zona terjamin.
     - **Retakan Bergema (*Volatile Seam*)**: Risiko retak/pecah lebih tinggi, peluang besar bijih sekunder langka, *Affinity Stone*, atau serpihan anomali (*Void Shard*).
     - **Jejak Fauna / Reruntuhan (*Cavern Event*)**: Peluang bahan organik (*Dire Boar Leather*, *Ironwood*, *Wyvern Sinew*), *Recipe Scroll*, atau mikro-event cerita (jejak *Unit-00*, catatan *Kaelen*, gema *Starfall*).
3. **FASE 3 — *Strike & Pry* (Pukul & Congkel Bongkahan)**
   - **Pukul (`STRIKE`)**: Meretakkan lapisan batu (*Rock Shell*, `3–6` ketukan acak sesuai tier zona).
     - Peluang acak per ketukan: **Batu Retak** (belum dapat bijih), **Serpihan Jatuh** (`+1–2` ore lepas di tengah jalan), atau **Hantaman Telak / Weak-Spot Crit** (`-2` retakan sekaligus).
   - **Congkel (`PRY OUT!`)**: Saat lapisan batu terbuka (`0%`), tombol berubah menjadi **`PRY ORE!`** untuk mencongkel bongkahan logam utuh (*Pure Chunk*) keluar ke *Satchel*.
4. **FASE 4 — *Extract vs Push Deeper* (*Risk vs Reward*)**
   - Setelah satu urat selesai dicongkel, pemain memilih:
     - **`EXTRACT` (Pulang ke Bengkel)**: Seluruh isi *Satchel* aman masuk gudang ore, waktu bergeser **+1 Slot Waktu** (`DAWN → NOON → DUSK → NIGHT`).
     - **`PUSH DEEPER` (`Depth 2` → `Depth 3`)**: Multiplier hasil bijih & peluang *Rare Stone* naik (`+35%` per kedalaman), namun peluang hazard (*Cave-In* / *Gas Fume* yang memotong stamina ekstra atau menjatuhkan 20% isi *Satchel*) juga meningkat.

---

## 3. Keselarasan dengan Sistem Saat Ini (`forge-simulator/`)

- **Fondasi Sudah Siap**: Mekanik **Multi-Strike Ore Vein** (`3–6` ketukan acak, *crack / chip / crit / shatter*, batas 4 urat/hari, dan 1 slot waktu per urat) sudah aktif di `src/utils/gameRules.ts`, `src/store/useGameStore.tsx`, dan `src/components/lor/MiningView.tsx`.
- **Tahap Ekspansi Berikutnya (Saat Disetujui untuk Implementasi)**:
  1. Tambahkan state `expeditionDepth (1..3)` + `satchel` sementara sebelum `EXTRACT`.
  2. Tambahkan langkah `SCAN VEIN` dengan 3 kartu node acak (*Rich Vein*, *Volatile Seam*, *Cavern Event*).
  3. Tambahkan tombol final **`PRY ORE!`** setelah `Rock Shell` mencapai `0` ketukan.
  4. Tambahkan 1–2 hazard kedalaman & event lore singkat per zona.

---

## Navigasi
- Ekonomi & Lokasi Mining: [[Sistem Ekonomi & Lokasi Mining]]
- Atlas Geografi: [[03 - Atlas Geografi & Ekosistem Bioma]]
- Progress Pengembangan: [[Progress Pengembangan - Khor-Vael Forge Simulator & ANTIGRAVITY VN STUDIO]]
- Indeks Wiki: [[index]]
