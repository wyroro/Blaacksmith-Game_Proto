---
title: "Progress Pengembangan - Khor-Vael Forge Simulator & ANTIGRAVITY VN STUDIO"
type: "synthesis"
category: "LLM Wiki"
status: "Active"
created: "2026-12-16"
updated: "2026-12-16"
sources:
  - "12-World-Bible/10 - Story Mode & Kampanye Naratif Khor-Vael.md"
  - "antigravity-vn-studio/README.md"
source_count: 2
tags:
  - llm-wiki
  - progress-log
  - roadmap
  - khor-vael
  - forge-simulator
  - vn-studio
---

# Progress Pengembangan — Khor-Vael Forge Simulator & ANTIGRAVITY VN STUDIO

> [!abstract] Snapshot Status Proyek (`2026-12-16`)
> Catatan penanda (*milestone snapshot*) untuk memantau sampai mana pengembangan **Khor-Vael Forge Simulator (Web Game)** dan **ANTIGRAVITY VN STUDIO (AI Visual Novel Studio)** beserta daftar pekerjaan yang sudah tuntas, proposal yang masih menunggu persetujuan Creative Director, dan langkah pengembangan berikutnya.

---

## 1. Status Ekosistem Proyek Saat Ini

| Komponen | Lokasi | Status | Ringkasan Pencapaian |
| :--- | :--- | :---: | :--- |
| **Obsidian Knowledge Vault (Khor-Vael)** | `d:\Blacksmith-Engine-Wiki\` | **Aktif (Read-Only oleh VN Studio)** | `159` catatan aktif terindeks (`152 CANON`, `7 ESTABLISHED_CONTEXT`), `2,729` relasi wikilink, Bab 01–10 World Bible lengkap termasuk [[10 - Story Mode & Kampanye Naratif Khor-Vael]]. |
| **Khor-Vael Forge Simulator (Web Game)** | `forge-simulator/` (`http://127.0.0.1:4173/`) | **Build & Verified (`0` error)** | 6/6 ras pemain × 4 pose, 8 potret NPC Legendaris, 45 aset senjata/gear kanon + 60 pyramid uniques, 7 zona mining & peta ekspedisi, video latar ambient, musik lokasi, Breakthrough Trials, Tempering +1–+99, Story Mode, & **Studio VN Chronicle Player (10 Arcs / 45 Scenes)**. |
| **ANTIGRAVITY VN STUDIO** | `antigravity-vn-studio/` (`http://127.0.0.1:8765/`) | **Phase 1–8 Selesai (`18/18` pytest PASS)** | Arsitektur 13 modul Python + 21 tabel SQLite + 9 Antigravity Specialist Agent Skills (`.agents/skills/vn-*`) + FastAPI Dark UI 8-tab + Approval Center hash-bound + Continuity Validator (`0E / 0W`) + Export (`JSON`, `Markdown`, `Ren'Py`). |

---

## 2. Pencapaian Konten Naratif di `ANTIGRAVITY VN STUDIO` (Status: `DRAFT` / `PROPOSED`)

Seluruh kampanye 5 babak + 5 kisah ikatan karakter (*Character Bond Side Stories*) sudah dibangun, tersambung kontinu, diuji simulasi, dan diekspor:

- **Main Story Arcs (5 Babak — *Chronicle of the Fractured Spark*)**:
  1. **Act I — *Embers Upon the Ash*** (`PROLOGUE` + `CH-1.1`–`CH-1.3`, 10 scenes): 5 latar ras, Drawing Desk bersama [[Borin Anvil-Heart Kael]], dilema tengah malam **Kaelen "Lantern" Vex**, *Kintsugi Doctrine*, Breakthrough Trial I, & serpihan *Void-Metal*.
  2. **Act II — *Metal Cold War & The Clockwork Heretic*** (`CH-2.1`–`CH-2.4`, 9 scenes): Embargo [[Magnar Iron-Lung]] vs [[Lyraen of the Spire]], *Body-as-Anvil* [[Unit-00 The Clockwork Heretic]], **Major Moral Choice #1** (*Flesh Edict* siege), Breakthrough Trial II, & surat [[Nerissa of the Atoll]].
  3. **Act III — *Echoes of the Trench & Song of the Spire*** (`CH-3.1`–`CH-3.3`, 7 scenes): *Calamity-Diver Suit* & **Abyss-Anchor** bersama Nerissa (Trial III), *Anomaly Forging* & rahasia *Aethel-Weave* Lyraen, twist **Condensed Soul-Shard & Ego Rebellion**, penebusan Kaelen, Trial IV, & panggilan [[Vaelen The Fractured Null]].
  4. **Act IV — *The Fractured Sky & Pariah of the Stars*** (`CH-4.1`–`CH-4.3`, 3 scenes): Kebenaran *World Singularity Registry*, **The Grand Relay of Five Forges** (rekonsiliasi Magnar–Unit-00), & Breakthrough Trial V (*Forge-Ascendant*).
  5. **Act V — *The Akashic Anvil & Throne of the First Spark*** (`CH-5.1`–`CH-5.2`, 6 scenes): Penempaan kosmik `1-of-1` di hadapan [[Valkor, The First Smith]] dengan **4 Canonical Final Endings** (*The Golden Seam*, *The Unbroken Law*, *The Singing Horizon*, *The Ashen Crown*).
- **Character Bond Side-Story Arcs (5 Mini-Arc, 10 scenes)**:
  - *Borin's Unfinished Ledger*, *Unit-00's Memory Cell #00*, *Nerissa & The Uncharted Shroud*, *Lyraen's Resonance Violin Shatterstring*, dan *Kaelen's Last Brass Coin*.
- **Statistik Database Studio Terverifikasi (`[master f581d1d]`)**:
  - `10` Story Arcs · `21` Chapters · `45` Scenes · `80` Dialogues · `50` Choices · `12` Characters · `5` Routes · `13` Endings · `25` Quests (DAG bebas siklus) · `29` Achievements.
  - Continuity Audit (`val_b896212110`): **`PASS` (`0` Errors · `0` Warnings · `1` Info)**.
- **Integrasi Langsung ke Game Web (`forge-simulator/`)**:
  - Export master `antigravity-vn-studio/data/exports/khor_vael_master_complete.json` disalin ke `forge-simulator/public/data/vn_campaign.json` dan dapat langsung dimainkan lewat **`STORY` → `VN CHRONICLE (10 ARCS)`** (`StudioVnPlayerModal.tsx`).

---

## 3. Antrian Review Creative Director (Belum Diterapkan ke Vault)

Sesuai kebijakan tata kelola kanon, **6 proposal** tetap berada di antrian **APPROVAL CENTER** (`http://127.0.0.1:8765/`) dengan status `PENDING_REVIEW`:

1. `prop_befbc2eb24` — Buat dossier NPC kanon `10-World-and-NPCs/Legendary-NPCs/Kaelen Lantern Vex.md` *(direkomendasikan Approve)*
2. `prop_84f8b60746` — Arsipkan Complete 5-Act Script & Ending Matrix ke `wiki/syntheses/` *(direkomendasikan Approve)*
3. `prop_614e7a0a5d` — Arsipkan 5 Character Bond Side Stories ke `wiki/syntheses/` *(direkomendasikan Approve)*
4. `prop_f2676e8f57` — Blueprint parsial Act I *(opsional Reject bila memilih arsip lengkap #2)*
5. `prop_006987bc30` — Blueprint parsial Act I–II *(opsional Reject bila memilih arsip lengkap #2)*
6. `prop_0343c6ec00` — Blueprint parsial Act I–III *(opsional Reject bila memilih arsip lengkap #2)*

---

## 4. Perintah Cepat Menjalankan Ulang di Masa Depan (PowerShell)

```powershell
# 1. Jalankan ANTIGRAVITY VN STUDIO (http://127.0.0.1:8765)
Set-Location "d:\Blacksmith-Engine-Wiki\antigravity-vn-studio"; .\.venv\Scripts\python.exe studio.py serve --host 127.0.0.1 --port 8765

# 2. Jalankan Test Suite VN Studio (18/18 tests)
Set-Location "d:\Blacksmith-Engine-Wiki\antigravity-vn-studio"; .\.venv\Scripts\python.exe -m pytest -v

# 3. Jalankan Khor-Vael Forge Simulator (http://127.0.0.1:4173)
Set-Location "d:\Blacksmith-Engine-Wiki\forge-simulator"; node scripts\launch-game.mjs
```

---

## 5. Rencana Pengembangan Berikutnya (*Backlog* Saat Siap Lanjut)

- [x] **Sistem Waktu 4-Slot (`DAWN → NOON → DUSK → NIGHT`) & Rebalance Stamina Kualitas-di-Atas-Kuantitas**: MaxStamina berskala level (`100 + floor(Lvl/5)*10`), biaya Mining turun `12–22 STM` (+45% yield), Forging `15 STM` (XP ×1.65 & harga jual ×1.55), hapus regen yo-yo `+2/dtk` diganti `+1/12 dtk` + **Short Hearth Rest (1×/hari, +35 STM)** + limit 1×/hari Ale/Stew.
- [x] **4-Stage Animated Forging Sequence**: Visual animasi fisik bertahap di Forge — *Stage 1 Furnace Heating* (pijar billet + bara naik), *Stage 2 Anvil Hammering* (siluet senjata berubah bentuk + ayunan palu + 8-arah percikan api), *Stage 3 Quench Plunge* (celup bilah + kepulan uap / kilau Kintsugi), & *Stage 4 Honing Polish* (kilau sapuan cahaya sebelum reveal).
- [x] **Cinematic Visual Novel Presentation**: Full-bleed background lokasi per bab/adegan (`bg-*.jpg` & `scene-*.mp4`) + **Layar Narasi Pembuka (*Prelude Curtain*)** pada `StoryDialogueModal` & `StudioVnPlayerModal`.
- [ ] **Review & Putuskan 6 Proposal di Approval Center** (Approve/Reject) lalu jalankan `npm run parse-vault` bila dossier NPC baru disetujui.
- [ ] **Lokalisasi / Dual-Language VN Script** (opsi toggle Bahasa Indonesia & English di `StudioVnPlayerModal` dan `ANTIGRAVITY VN STUDIO`).
- [ ] **Sinkronisasi State Gameplay ↔ VN Chronicle** (menyambungkan pilihan & reward VN Chronicle seperti *Renown*, *Suspicion Heat*, *Blueprint Unlocks*, dan *Ending Flag* secara dua arah dengan `useGameStore.tsx`).
- [ ] **Ekspansi Adegan & Variasi Dialog Lanjutan** (memperdalam panjang adegan per chapter, menambahkan ekspresi/SFX interaktif, dan menguji ekspor `.rpy` di Ren'Py atau port ke Godot 4).
- [ ] **Integrasi AI-Generated Relic Visuals** (catatan konsep tier tinggi berbayar untuk senjata `1-of-1` hasil tempa).

---

## Navigasi
- Indeks Wiki: [[index]]
- Kronik Operasi: [[log]]
- Story Mode Kanon: [[10 - Story Mode & Kampanye Naratif Khor-Vael]]
- Beranda Vault: [[00-START-HERE]]
