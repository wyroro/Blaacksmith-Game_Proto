---
title: "Riset Desain dan Pasar Game Blacksmith Kustomisasi Senjata"
type: "source"
category: "LLM Wiki"
status: "Active"
created: "2026-12-15"
updated: "2026-12-15"
source_path: "https://docs.google.com/document/d/1QcrQVLvIeqPeMhIKR4fziFTf_kEmBKce1KynFS3Tnq0/edit?usp=drivesdk"
author: "Google Docs Research — Riset Desain dan Pasar Game Blacksmith"
source_date: "2026-12-15"
ingested: "2026-12-15"
sources:
  - "https://docs.google.com/document/d/1QcrQVLvIeqPeMhIKR4fziFTf_kEmBKce1KynFS3Tnq0/edit?usp=drivesdk"
source_count: 1
tags:
  - llm-wiki
  - source
  - market-research
  - game-design
  - weapon-crafting
  - triage
---

# Riset Desain dan Pasar Game Blacksmith Kustomisasi Senjata

> [!abstract] Ringkasan Eksekutif Sumber
> Dokumen riset pasar dan desain game *blacksmithing* per Desember 2026 ini memetakan data penjualan & sentimen Steam (*Potion Craft*, *Blacksmith Master*, *Bladesong*, *Jacksmith*, *KCD2: Legacy of the Forge*, *Bannerlord*, *Medieval Crafter*, *My Little Blacksmith Shop*, *Vagrant Story*, *PoE vs Last Epoch*, *Tinkers'/Tetra/Silent Gear/TFC*, *Vintage Story*, *Dwarf Fortress*), kajian psikologi pemain (*Quantic Foundry*, *SDT*, *IKEA Effect*, *Gift Multiplier*, *Paradox of Choice*), fisika metalurgi/HEMA, serta **audit teknis & matematis langsung terhadap arsitektur *Khor-Vael***.

---

## 1. Temuan Kunci dari Riset Pasar & Psikologi Pemain

1. **Celah Pasar (*The Unoccupied Sweet Spot*)**:
   - *Bladesong* (`95%` positif, `~89,5K` unit, `$1,3M`) membuktikan permintaan tinggi untuk kustomisasi senjata autentik, namun terbatas **khusus pedang** (*only swords*) dan mengidap **Masalah Serah-Terima Hampa (*Hollow Hand-Off*)** karena senjata kehilangan makna setelah diserahkan ke NPC.
   - *Blacksmith Master* (`202K–230K` unit, `$2,4M–$2,8M`) dan *Potion Craft* (`1,4M–2,5M` unit, `$15M–$21M`) membuktikan kekuatan retensi *loop* manajemen bengkel, namun rentan *Mid-to-Late Game Tedium Cliff* dan surplus uang tanpa *money sink*.
   - **Peluang *Khor-Vael***: Menjadi *"The Tactile & Systemic Weapon-Craft RPG"* lintas jenis senjata (bukan hanya pedang) dengan fisika material asimetris, *fail-forward* (*Kintsugi Doctrine*), validasi tempur asinkron, dan HUD *Legends of Runeterra* bebas *spreadsheet*.
2. **Tiga Batas Kritis *IKEA Effect***:
   - **Syarat Penyelesaian (*Completion Boundary*)**: Penghancuran item akibat RNG murni menghancurkan ikatan emosional → memvalidasi pentingnya **Kintsugi Doctrine** (*fail-forward*).
   - **Integrasi Desain & Perakitan**: Merancang dan merakit harus menyatu dalam satu alur kohesif.
   - ***Gift / Commission Multiplier***: Nilai psikologis kustomisasi melonjak tajam saat dibuat untuk menjawab masalah pihak lain ([[Sistem NPC Customer & Order Bengkel]]).
3. **Empat Temuan Audit Teknis *Khor-Vael*** *(hasil verifikasi terhadap build `forge-simulator/` per 2026-12-15)*:
   - ✅ **Sudah diperbaiki di kode live**: `metallurgyMath.ts` sudah memakai `anomalyMastery >= 35` (bukan RNG 5% floor — tinggal sinkronisasi teks di [[Blueprint - Metallurgy Math & Vault Parser]]), dan `GameSceneShell.tsx` sudah memiliki `hideLeftPanel`.
   - ⚠️ **Masih perlu dibenahi nanti**:
     1. `clip-path` + `border: 1px solid` pada `.kv-chamfer-panel` / `.kv-chamfer-card` di `runeterra-theme.css` memotong sudut border emas.
     2. *Framing* latar `Smelt` dan `Forge` identik (perlu variasi *pan/zoom* kamera CSS ke kuali saat *Smelt*).
     3. Perlu penyatuan 1 rumus *Enhancement* (+ tombol *Batch Temper* `+5` / *Next Milestone*).
     4. Strategi aset AI untuk rilis Steam 2026: pertahankan paket UI saat ini untuk **Vertical Slice Lvl 1–20**, lalu lakukan *hand-overpainting* / penggantian aset manual sebelum halaman toko Steam dibuka.

---

## 2. Pemilahan 3 Zona (*Balance-First Triage Matrix*)

Agar **keseimbangan game dan fokus *scope* tetap terjaga**, seluruh rekomendasi dari riset dipilah menjadi tiga zona keputusan:

### 🟢 ZONA HIJAU — Wajib Ditambahkan (*High Impact*, Aman untuk Balance)
1. **Asimetri Fisika Material (*Shear vs Impact vs Density* ala *Dwarf Fortress*)**: Logam ringan-tajam (*Mythril*, *Adamantite*) unggul di bilah potong (*Cut/Shear*), sedangkan logam padat (*Tungsten*, *Silver*, *Neutronium*) unggul di palu/gada (*Blunt/Impact*). Mencegah tangga linear "logam termahal selalu menang di semua bentuk".
2. **Layered Modular 2D Weapon Renderer (4 Lapis + Garis Emas *Kintsugi*)**: Lihat spesifikasi lengkap di [[Blueprint - Layered Weapon Renderer & Akashic Manifestation (AI Portrait)]].
3. **Testing Yard (*Forged in Fire* Mini-Triad)**: Uji fisik singkat (*Strength*, *Sharpness/Impact*, *Affinity*) sebelum dijual agar `Burn Margin`, `QSI`, dan `Durability` terasa nyata secara dramatis.
4. **Asynchronous NPC Chronicle (*Field Afterlife Loop*)**: Laporan ekspedisi NPC saat *Next Day* yang mengalirkan *Battle-Tested XP* & *rare drop* tanpa memutus konsentrasi menempa.
5. **Earned Quick-Forge (*Recipe Memory*) + Batch Temper (`+5` / *To Milestone*)**: Menghapus *Tedium Cliff* pada produksi rutin `T1–T2` sambil menjaga **Tier baru, Alloy baru, *Anomaly*, & *Breakthrough Trials*** tetap manual taktil.
6. **Progressive Disclosure Lvl 1–15 + Perbaikan Teknis CSS/Kamera**: Menyembunyikan kompleksitas *Alloy/Core/Keystone* di jam pertama (*smart defaults*) + memperbaiki border `clip-path` dan *framing* kamera `Smelt` vs `Forge`.

### 🟡 ZONA KUNING — Tambahkan dengan Modifikasi Ketat (*ADAPT*, Jangan Mentah)
1. **Fisika Geometri (*Point of Balance / Distal Taper*)**: Jangan pakai 20 slider rumit; ringkas menjadi **2 slider makro di Step 5** (*Edge Profile* & *Balance Shift*) dengan **kurva *Pareto* + penalti *Moment of Inertia*** agar tidak bisa di-*cheese*.
2. **Problem-Based Commissions (*Constraint Puzzles*)**: Gunakan 2–3 kendala tarik-menarik (*Berat vs Penetrasi Zirah vs Elemen*), namun wajib punya **skor kecocokan fleksibel** (*Perfect 130%* / *Partial 85%*) — jangan menolak mentah-mentah karena selisih kecil.
3. ***Forging Potential* vs Tempering `+1–+99`**: Pertahankan `+1–+99`, tetapi buat **Fase 1 (`+1–+30`) 100% deterministik berbasis biaya/skill**, lalu risiko terkontrol (*Fatigue/Annealing/Stabilizer/Kintsugi*) mulai **Fase 2–4 (`+31–+99`)**.
4. **Otomasi Bengkel (*Helve Hammer* / *Apprentice*)**: Batasi ketat hanya untuk pasokan bahan baku (`Smelt`/`Mining`) & kontrak rutin `T1–T2`, bukan karya puncak.

### 🔴 ZONA MERAH — Ditolak / Ditahan (*REJECT / DEFER* demi Balance & Scope)
1. ❌ **Freeform 3D Blade Sculpting / Voxel Chipping** (*Bladesong* / *Vintage Story*) — terlalu berat secara rekayasa & memaksa penyempitan ke *"only swords"*, mengkhianati kekuatan 19+ form non-pedang *Khor-Vael*.
2. ❌ **Ekspor STL Cetak 3D & Co-op Multiplayer** — *scope creep* di luar *core loop single-player*.
3. ❌ **Minigame Wajib Tambahan** (*Grinding Wheel QTE* / pembersihan sampah bengkel berulang) — mempercepat *Tedium Cliff*.
4. ❌ **Manajemen Pekerja / Pathfinding NPC 3D** — membajak genre ke *factory tycoon* & rentan bug AI.
5. ⏸️ **Penggantian Seluruh Aset Seni AI → Ilustrator Manusia Sekarang** — ditahan ke **fase Pra-Rilis Steam** setelah *Vertical Slice* Lvl 1–20 matang.

---

## 3. Halaman Wiki yang Terpengaruh & Terhubung
- [[Blueprint - Layered Weapon Renderer & Akashic Manifestation (AI Portrait)]]
- [[Analisis Kritis Gameplay, Simulasi Ekonomi, & Roadmap Fase 4 Khor-Vael]]
- [[Benchmark Review Game Blacksmithing & Pelajaran Desain untuk Khor-Vael]]
- [[Blueprint - Metallurgy Math & Vault Parser]]
- [[Implementasi - Khor-Vael Forging Simulator (Studio HUD, Gelombang A & B)]]
- [[Hukum Keterbatasan & Kemustahilan]]
- [[Sistem Kegagalan Tempa & Kerusakan Material]]
- [[Sistem NPC Customer & Order Bengkel]]

## Navigation
- [[00-START-HERE|Vault Dashboard]]
- [[index|Master Wiki Index]]
- [[log|Wiki Operation Log]]
