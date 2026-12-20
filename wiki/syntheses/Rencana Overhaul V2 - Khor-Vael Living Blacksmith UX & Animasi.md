---
title: "Rencana Overhaul V2 — Khor-Vael Living Blacksmith UX, Animasi & Cinematic Weapon Reveal"
type: "synthesis"
category: "LLM Wiki"
status: "Active"
created: "2026-12-16"
updated: "2026-12-16"
sources:
  - "wiki/syntheses/Evaluasi Studio & Peta Pengembangan Khor-Vael (Pasca-Disiplin & Living Hub).md"
  - "00-Core/Flowchart & Core Loop.md"
  - "00-Core/Sistem Ekonomi & Lokasi Mining.md"
  - "11-Organic-Materials/Wiki Flora & Kayu Fantasi.md"
  - "11-Organic-Materials/Wiki Fauna & Bagian Monster.md"
source_count: 5
tags:
  - llm-wiki
  - gamedev
  - ux-overhaul
  - animation
  - weapon-reveal
  - khor-vael
---

# Rencana Overhaul V2 — Living Blacksmith UX, Animasi & Cinematic Weapon Reveal

> [!abstract] Diagnosis Utama Playtest Founder
> Meski seluruh fondasi sistem (28 logam, 4 Meja Disiplin, Proving Grounds, Barter Faksi) sudah berjalan secara mekanik, pengalaman bermain masih terasa **"kosong"** karena kedalaman sistem terjebak dalam kotak teks dan tata letak UI yang padat—belum hadir sebagai **kehadiran avatar**, **umpan balik animasi tempa/peleburan nyata**, dan **momen klimaks saat senjata selesai lahir**.

---

## 1. Delapan Catatan Playtest yang Wajib Diselesaikan

1. **Kembalikan Karakter Pandai Besi (`BlacksmithActor`)**: Avatar karakter pemain harus tampil kembali di panggung utama sebagai representasi diri kita (otomatis *fade-out* hanya saat *close-up* penempaan paron).
2. **Clean UI Detox**: Pangkas tumpukan banner atas menjadi 1 Top Bar tipis, hilangkan tab/teks kartu yang terpotong (`ARMO...`, `MERCH...`), kurangi tumpang tindih status & tombol, serta geser detail teknis ke *hover tooltip*.
3. **Pemurnian `HOME` (Hearth & Drawing Desk Only)**: Pisahkan total kegiatan rumah dari tombol *Mining / Smelting / Forging / Shop*. `HOME` murni untuk Istirahat/Perapian, *Buff* Minuman/Makanan, dan *Meja Sketsa Blueprint*.
4. **Settings Drawer Tersembunyi + Full Hide UI + Keyboard Shortcuts**: Satukan seluruh pengaturan (*Audio/BGM, Toggle Karakter, RPG/Sandbox, Reset Save, Cheat-Sheet Shortcut*) ke dalam 1 tombol Settings (`[Esc]`), plus `[H]` Hide UI total dan `[1–7]` navigasi ruangan.
5. **Animasi Trigger Forging & Animasi Proses Smelting**:
   - Di **Anvil (`FORGE`)**: setiap klik/`[SPACE]` memicu animasi ayunan palu nyata, *morphing* bentuk besi membara (`Ingot → Batang Pipih → Siluet Senjata`), kilatan pijar, *hit-stop*, dan percikan api.
   - Di **Crucible (`SMELT`)**: animasi kuali melebur bijih sesuai warna logam, tuangan logam cair ke cetakan ingot (*molten pour*), uap panas, dan ingot matang.
6. **Cinematic Close-Up Weapon Reveal (Terinspirasi *Wuthering Waves*)**:
   - Tepat saat senjata berhasil ditempa, tampilkan panggung *fullscreen spotlight* dengan **gambar senjata close-up miring + aura elemen/rarity + nama epik + bintang rarity (`✦`) + 2–4 baris lore/inskripsi prosedural + kapsul `Base Stats` (Lv/Tier, ATK/DEF, Crit Rate, Armor Pierce, Speed, Element DMG, Durability)** sebelum masuk ke Altar/Armory!
7. **Resep Multi-Material & Stat Senjata RPG Lengkap**:
   - Blueprint senjata tidak hanya memakan Ingot logam, tetapi juga komponen pendukung (**Kayu Gagang**, **Kulit/Pengikat**, **Minyak Quench / Katalis**) yang terhubung ke [[Wiki Flora & Kayu Fantasi]] dan [[Wiki Fauna & Bagian Monster]].
8. **Smelting Difficulty per Logam + Jalur Alternatif (Black Market & World Event)**:
   - Setiap logam memiliki syarat kesulitan peleburan (Level/Furnace Tier, durasi, & kebutuhan Flux). Logam yang belum sanggup dilebur sendiri dapat diperoleh melalui **Black Market (Pasar Gelap)** atau **World Event** (*Travelling Master Smelter Caravan* / *Meteor Auction*).

---

## 2. Peta Eksekusi 4 Gelombang (V2 Overhaul)

- [x] **Gelombang 1 — *Clean UI Detox, Avatar Presence, Pure Home & Settings/Shortcuts***
  - Hidupkan kembali `BlacksmithActor` di `SceneDirector.tsx` (+ toggle di Settings).
  - Pangkas tumpukan header/banner atas, bereskan tab/kartu terpotong, pindahkan utilitas ke Settings Drawer (`[Esc]`), tambah shortcut `[1–7]`, `[H]`, `[Space]`, `[Esc]`.
  - Murnikan `HomeView.tsx` khusus kegiatan *Hearth* & *Drawing Desk* (nol tombol *Mining/Smelt/Forge/Shop*).
- [x] **Gelombang 2 — *Tactile Animations (Forge Trigger, Smelting Crucible, & Cinematic Weapon Reveal)***
  - Bangun animasi *Anvil Hammer Trigger & Ingot Morphing* (`AnvilStrikeStage.tsx`) + *Crucible Molten Pour Animation* (`CrucibleSmeltStage.tsx`).
  - Bangun **`WeaponRevealShowcase.tsx`** bergaya *Wuthering Waves*: panggung *close-up* sinematik senjata dengan aura elemen/rarity, nama & bintang `✦`, inskripsi lore prosedural (`weaponStats.ts`), serta kapsul **RPG Base Stats**!
- [x] **Gelombang 3 — *Multi-Material Weapon Recipes & Full RPG Stat Engine***
  - Tambah inventaris komponen organik/katalis (`Ironwood`, `Boar Leather`, `Pine Oil`, `Ember-Bark`, `Wyvern Sinew`, `Dragonbone`) pada resep blueprint & sumber perolehannya (Mining, Proving Expeditions, Merchant).
  - Hitung & tampilkan **RPG Weapon Stats** penuh (**ATK/DEF, Crit Rate %, Armor Pierce %, Speed, Weight, Durability**) di Reveal Showcase, Altar (`ResourceEnchantPanel`), dan Armory (`MarketInventoryView`) + tombol `✦ VIEW` showcase dari Armory.
- [x] **Gelombang 4 — *Smelting Difficulty Gate, Black Market & World Event Smelter***
  - Terapkan **Smelting Difficulty & Thermal Gate** per logam (`T1–T5`, Level, Thermal Control, durasi kuali `2.5–11.0s`, & Mana Flux T3+) di `smeltingSystem.ts`, `SmeltingView.tsx`, `ForgeBlueprintPanel.tsx`, & `useGameStore.tsx`.
  - Bangun **Black Market (Pasar Gelap — 6 paket ingot T1–T4 dengan risiko Heat)** & **World Event Caravan / Master Smelter Keliling (0% Heat, rotasi 6 World Event)** di tab `PASAR` sebagai jalur alternatif mendapatkan Ingot logam langka yang belum mampu dilebur sendiri.

---

> [!tip] Status Overhaul V2 (2026-12-16) — 100% Selesai & Terverifikasi
> - Seluruh **4 Gelombang Overhaul V2** (Clean UI Detox & Avatar, Tactile Animations & Weapon Reveal Showcase, Multi-Material Recipes & Full RPG Stat Sheet, serta Smelting Difficulty Gate + Black Market + World Event Caravan) telah selesai diimplementasikan pada Web Simulator (`forge-simulator/`) dan lulus verifikasi produksi (`tsc -b && vite build`, `0` error) serta uji live browser (`0` console/404 error).

---

## Navigasi Terkait
- [[Evaluasi Studio & Peta Pengembangan Khor-Vael (Pasca-Disiplin & Living Hub)]]
- [[Flowchart & Core Loop]]
- [[Sistem Ekonomi & Lokasi Mining]]
- [[Wiki Flora & Kayu Fantasi]]
- [[Wiki Fauna & Bagian Monster]]
- [[00-START-HERE]] | [[index]] | [[log]]
