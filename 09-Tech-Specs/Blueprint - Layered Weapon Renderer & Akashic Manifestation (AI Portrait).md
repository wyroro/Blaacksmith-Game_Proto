---
title: "Blueprint - Layered Weapon Renderer & Akashic Manifestation (AI Portrait)"
category: "Technical Specification"
status: "Planning"
created: "2026-12-15"
updated: "2026-12-15"
tags:
  - gamedev
  - tech-spec
  - blueprint
  - procedural-art
  - ai-portrait
  - akashic-anvil
  - economy
---

# Blueprint — Sistem Visual Hibrida 2-Lapis & *Akashic Manifestation* (AI Portrait)

> [!abstract] Visi Fitur
> Mewujudkan fantasi pamungkas pandai besi di *Khor-Vael*: **setiap senjata yang ditempa memiliki rupa fisik yang jujur terhadap material, *Affinity*, *Core*, dan cara menempanya** (suhu puncak tungku, *Core Soak*, presisi pukulan palu, media *Quench*, serta retakan emas *Kintsugi*), dengan **arsitektur hibrida 2-lapis** agar tetap instan (`0ms`), hemat biaya API, bebas *Pay-to-Win*, dan selaras dengan ekonomi late-game.

---

## 1. Arsitektur Hibrida 2-Lapis (*Best of Both Worlds*)

```mermaid
flowchart LR
    FORGE["Animasi Tempa Aktif\n(Step 2 Furnace -> Step 3 Anvil Morph\n-> Step 4 Quench Steam)"]
    TELEM["Telemetry Tempa Nyata\n(Material, Alloy, Core, Affinity,\nPeakHeat, CoreSoak, Strikes,\nQuench, Kintsugi, Warped)"]
    L1["LAPIS 1 — INSTAN (0ms, Offline, Gratis)\nLayered Modular 2D Weapon Renderer\n(4 Lapis SVG/Canvas + Warna Logam\n+ Damascus/Scorch + Garis Emas Kintsugi)"]
    GATE{"Syarat High-Tier?\n(T3+ Grade S / Anomaly /\nKintsugi / Mythos / 1-of-1)"}
    L2["LAPIS 2 — ON-DEMAND PREMIUM RITUAL\nAkashic Manifestation (AI Portrait)\nPrompt Compiler -> 1-of-1 Artwork\n+ Collector Multiplier x2.2 s/d x5.0"]

    FORGE --> TELEM
    TELEM --> L1
    L1 --> GATE
    GATE -->|"Tempa Rutin T1-T2"| END1["Armory / Jual Normal\n(0 Biaya API, 0 Delay)"]
    GATE -->|"Bayar Ritual High-Tier\n(Coin + Mana Stone + Renown)"| L2
```

### Mengapa Harus 2-Lapis?
1. **Menghindari Latensi & Biaya API pada Tempaan Rutin**: Pemain tidak perlu menunggu `4–10` detik atau menghabiskan biaya API untuk 50 *Iron Dagger* harian.
2. **Menjaga Kepatuhan & Kemandirian Produk**: Lapis 1 membuat game **100% utuh secara mandiri (offline & non-AI)**; Lapis 2 menjadi momen klimaks spesial untuk karya puncak (`~5–15` kali per *playthrough*).

---

## 2. Lapis 1 — *Layered Modular 2D Weapon Renderer* (`0ms`)

Merakit visual senjata secara prosedural langsung dari 4 lapisan terpisah (SVG/HTML5 Canvas) tanpa tergantung internet:
1. **Layer 1 — *Blade / Head Silhouette***: Mengambil bentuk dasar (*Dagger*, *Katana*, *Warhammer*, *Switch-Glaive*, *Heavy Plate*, dll.) dengan gradien warna & kilau khas `primaryMetal` + urat `secondaryMetal`.
2. **Layer 2 — *Forging Telemetry Overlay***:
   - `coreSoak >= 100%` → overlay pola **Damascus / Kristal Halus**.
   - `peakHeat` mendekati *Burn Margin* → pinggiran **Heat-Blued / Scorched Scale**.
   - `sloppyHits >= 3` atau `isWarped` → tekstur **Hammer Dimples** kasar / sedikit asimetris.
   - `quenchMedium` → kilau sepuhan (*Cryo-Brine* biru es, *Blood-Quench* merah gelap, *Oil* abu matte).
3. **Layer 3 — *Guard, Hilt, Organic & Core Socket***: Warna balutan gagang mengikuti `organic` (*Ancient Dragonbone*, *Ironwood*, *Ley-Silk Vine*) dan permata inti menyala di *guard* mengikuti `core` (*Dragon Stone*, *Storm Heart*, *Void Heart*).
4. **Layer 4 — *Affinity Aura & Kintsugi Golden Seams***: Partikel aura *Fire/Cryo/Lightning/Void* serta **garis retakan emas bercahaya** jika diselamatkan oleh Keystone *Kintsugi Doctrine*.

---

## 3. Lapis 2 — *Akashic Manifestation* (AI Portrait Khusus High-Tier)

Ketika sebuah karya memenuhi kriteria *High-Tier*, tombol emas **"✦ BANGKITKAN WUJUD SEJATI (*AKASHIC MANIFESTATION*)"** muncul di Step 6 Altar & Armory.

### A. Tabel Syarat, Biaya Ritual, & Lonjakan Harga Jual Kolektor

| Kelas Karya yang Layak | Biaya Ritual In-Game | Output Visual & Status | Lonjakan Nilai Jual Kolektor |
| :--- | :--- | :--- | :---: |
| **Tier 3+ (`Epic`) · Grade `S`** | `350 Coin` + `5 Mana Stone` + `20 Renown` | Lukisan 1-of-1 sesuai material, suhu, & *Affinity* | **`×2.2`** *(+Peluang VIP Collector)* |
| **Anomaly Alloy / Kintsugi-Forged (`T3–T4`)** | `850 Coin` + `12 Mana Stone` + `45 Renown` | Visual paradoks elemen / **retakan emas *Kintsugi*** | **`×3.0`** *(+Akses Barter Relik Tier 3)* |
| **Mythos (`T4–T5`) / Temper `+50+`** | `1.800 Coin` + `20 Mana Stone` + `75 Renown` | Aura *Milestone Evolution* & jejak *Battle-Tested* | **`×3.8`** |
| **1-of-1 Singularity (`Godly` / `Cosmic`)** | `3.500 Coin` + `35 Mana Stone` + `150 Renown` | **Kartu Kolektor *The Akashic Anvil*** (*World-Locked*) | **`×5.0` / Tak Ternilai** |

### B. *Deterministic Visual Prompt Compiler* (Pemetaan Data → Prompt)

```ts
export interface WeaponVisualTelemetry {
  formName: string;
  primaryMetalName: string;
  secondaryMetalName: string | null;
  coreName: string | null;
  organicName: string | null;
  affinity: string;
  outcome: 'STANDARD_ALLOY' | 'UNSTABLE_BLEND' | 'ANOMALY_ALLOY' | 'KINTSUGI_FORGED' | 'SHATTERED_SLAG';
  peakHeat: number;          // 0..100 (near burnLimit -> heat-blued / scorched scale)
  coreSoak: number;          // 0..100 (100 -> luminous Damascus grain)
  perfectStrikes: number;    // high -> razor fuller & mirror bevel
  sloppyHits: number;        // high -> rough hand-hammered dimples
  quenchMedium: string;      // water / pine-resin-oil / cryo-brine / liquid-mana / blood-quench
  isWarped: boolean;
  isKintsugiMended: boolean; // glowing molten gold seams repairing fracture
  temperLevel: number;       // +0..+99 (Milestone aura tiers)
}
```

Aturan kompilasi prompt:
- **Style Lock & Negative Prompt Ketat**: Selalu kunci pada gaya *dark fantasy painterly item portrait*, latar `#090D14` bersih, objek terpusat utuh, `no text, no hands, no watermark, no extra weapons`.
- **Caching 1× per Karya**: Hasil gambar disimpan ke `ArmoryItem.aiPortraitUrl` (`IndexedDB` / *local cache*) agar tidak pernah memanggil API dua kali untuk item yang sama.

---

## 4. Guardrail Keseimbangan & Strategi Monetisasi (*Anti-P2W* & Steam 2026)

> [!warning] Garis Merah Anti Pay-to-Win & Kebijakan Steam
> 1. **Skema A — *In-Game Fee Only* (Rekomendasi Utama untuk PC/Steam/Web Demo)**:
>    - Biaya manifestasi 100% dibayar memakai **Coin + Mana Stone + Renown in-game** (menjadi *ultimate money sink* late-game).
>    - Biaya server API terlindungi secara alami karena hanya terpicu `5–15×` per *playthrough* (`~$0.15–$0.40` per pemain), atau menggunakan mode **BYOK (*Bring Your Own API Key*)** di versi web.
> 2. **Skema B — Jika Ada Token Berbayar Uang Asli (*Akashic Ink*)**:
>    - **WAJIB PISAHKAN EKONOMI DARI UANG ASLI**: Ritual in-game (*Coin + Mana Stone*) tetap membuka status *Awakened* + **harga jual `×2.2–×5.0`** + visual Lapis 1 bagi semua pemain secara adil.
>    - Token berbayar uang asli **hanya** meng-upgrade tampilan kartunya menjadi **Lukisan AI 1-of-1 Resolusi Tinggi & Ekspor Kartu Kolektor** (100% kosmetik, `0%` *Pay-to-Win*).
> 3. **Kepatuhan Steamworks 2026** (lihat [[Riset Desain dan Pasar Game Blacksmith Kustomisasi Senjata]]):
>    - Jika rilis Steam komersial ingin bebas label AI *player-facing*, Lapis 1 (*Procedural 2D Renderer* berbasis ilustrasi manusia) berdiri utuh sebagai sistem utama, sedangkan Lapis 2 dapat dijadikan fitur opsional *BYOK / Companion Web Gallery*.

---

## Navigasi Terkait
- [[Riset Desain dan Pasar Game Blacksmith Kustomisasi Senjata]]
- [[Analisis Kritis Gameplay, Simulasi Ekonomi, & Roadmap Fase 4 Khor-Vael]]
- [[Benchmark Review Game Blacksmithing & Pelajaran Desain untuk Khor-Vael]]
- [[Implementasi - Khor-Vael Forging Simulator (Studio HUD, Gelombang A & B)]]
- [[01 - Kosmologi & Mitos Penciptaan]] (*The Akashic Anvil*)
- [[Sistem Enhancement & Tempering (+1 to +99)]]
- [[00-START-HERE]]
