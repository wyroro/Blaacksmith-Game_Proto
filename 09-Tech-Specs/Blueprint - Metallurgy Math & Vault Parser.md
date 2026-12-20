---
title: "Blueprint - Metallurgy Math & Vault Parser"
status: "Implemented"
tags:
  - gamedev
  - tech-spec
  - balancing
  - math
  - json-parser
---

# Blueprint Teknis — Metallurgy Math & Vault-to-JSON Parser

> [!abstract] Jembatan antara Wiki Obsidian dan Game Engine
> Dokumen ini menetapkan dua fondasi teknis terpenting: (1) **Model Matematika Balancing & Simulasi Metalurgi** (kurva upgrade `+1` s/d `+99` dan rumus kalkulasi *Alloying / Anomaly Forging*), serta (2) **Arsitektur Pipeline `vaultParser.ts`** yang mengubah seluruh dokumen Markdown di Obsidian Vault ini menjadi `world_database.json` yang tervalidasi secara otomatis—menjadikan Vault sebagai *Single Source of Truth*. Lihat catatan implementasi lengkap aplikasi web simulator pada [[Implementasi - Khor-Vael Forging Simulator (Studio HUD, Gelombang A & B)]].

---

## 1. Kurva Balancing Enhancement (`+1` s/d `+99`)

Sistem upgrade [[Konsep Game Engine]] dan [[Sistem Enhancement & Tempering (+1 to +99)]] (`+1` sampai `+99`, dengan pengecualian *Synchronization `0–100%`* untuk artefak *Finality Lock* `1-of-1`) dirancang dengan **3 Fase Kurva Matematis** agar senjata rendah yang dirawat penuh tetap bermakna tanpa merusak keagungan material tier tinggi.

### A. Pembagian 3 Fase Pertumbuhan

| Fase Kurva | Rentang Level | Model Pertumbuhan | Laju Kenaikan per Level | Karakteristik Risiko & Milestone |
| :--- | :---: | :--- | :---: | :--- |
| **Fase 1 — Linear** | `+1` s/d `+30` | Linear Stabil | `+2.5%` *Base Power* / level *(total `+75%` di `+30`)* | Aman (`+1–+15` 0% gagal; `+16–+30` risiko durabilitas ringan); biaya koin & bahan standar |
| **Fase 2 — Escalating** | `+31` s/d `+70` | Progresif Eskalatif | `+3.5%` → `+5.5%` *Base Power* / level *(kurva kuadratik lembut)* | Memerlukan katalis *Flux/Quench* ([[Wiki Katalis & Media Pendingin]]) & *Mana Stone*; gagal menurunkan level/retak mikro |
| **Fase 3 — Masterwork Cap** | `+71` s/d `+99` | Diminishing Base + **Milestone Bonus** | `+2.0%` / level + lonjakan besar di Milestone (`+75`, `+85`, `+90`, `+95`, `+99`) | Masuk zona **Point of No Return** ([[Hukum Keterbatasan & Kemustahilan]]); pada **`+99`** terbuka status **Apex Masterwork** (penggabungan permanen *Trait/Enchantment* & *Chronicle Ascension*) |

Rumus pengali *Enhancement Multiplier* $M(L)$ pada level $L \in [0, 99]$:

$$M(L) = 1 + \Delta_{\text{F1}}(L) + \Delta_{\text{F2}}(L) + \Delta_{\text{F3}}(L) + B_{\text{milestone}}(L)$$

Dengan rincian piecewise:
- $\Delta_{\text{F1}}(L) = 0.025 \cdot \min(L, 30)$
- $\Delta_{\text{F2}}(L) = \sum_{i=31}^{\min(L, 70)} \left(0.035 + 0.0005 \cdot (i - 30)\right)$ *(≈ `+1.81` pada `L = 70`)*
- $\Delta_{\text{F3}}(L) = 0.020 \cdot \max(0, L - 70)$ *(≈ `+0.58` pada `L = 99`)*
- $B_{\text{milestone}}(L)$: `+0.15` (`+75`), `+0.25` (`+85`), `+0.35` (`+90`), `+0.45` (`+95`), dan `+0.66` (`+99 Apex`) → total $M(99) = 6.00\times$ *Base Power*!

---

### B. Aturan Emas Perbandingan Tier (*Golden Tier Parity Rule*)

> [!important] Aturan Emas Balancing
> **`Normal +99` ≈ `Legendary +25` ≈ `Mythos +1`**
>
> Artinya: dedikasi ekstrem menempa sebilah pedang [[Iron]] (seperti [[Gilded Militia-Blade]]) hingga `+99 Apex Masterwork` mampu menyamai senjata `Legendary` awal (`+25`) atau `Mythos` mentah (`+1`) — sehingga gaya bermain *Master of Mundane Steel* tetap *viable*, tetapi **tidak akan pernah** menyaingi senjata `Mythos`, `Godly`, atau `Cosmic` yang juga ditempa tinggi!

| Rarity Tier | *Base Power Index* (`+0`) | `+1` | `+25` | `+50` | `+75` | **`+99` (`6.0x`)** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Normal** | `100` | `103` | `163` | `258` | `381` | **`600`** *(≈ Legendary `+25` / Mythos `+1`)* |
| **Uncommon** | `140` | `144` | `228` | `361` | `533` | `840` |
| **Rare** | `200` | `205` | `325` | `515` | `762` | `1.200` |
| **Epic** | `280` | `287` | `455` | `721` | `1.067` | `1.680` |
| **Legendary** | `370` | `379` | **`601`** | `953` | `1.410` | `2.220` |
| **Mythos** | `585` | **`600`** | `951` | `1.506` | `2.229` | `3.510` |
| **Godly** *(1-of-1)* | `820` | `841` | `1.333` | `2.112` | `3.124` | `4.920` |
| **Cosmic** *(1-of-1)* | `1.100` | `1.128` | `1.788` | `2.833` | `4.191` | `6.600` |

---

## 2. Rumus Kalkulasi Metalurgi & Sistem Kegagalan Deterministik

Mengacu pada 4 parameter [[Sistem Kompleksitas Metalurgi]] (`Thermal Tier`, `Mana Conductivity`, `Elemental Polarity`, `Structural Volatility`), 4 kelompok persamaan deterministik pada [[Sistem Kegagalan Tempa & Kerusakan Material]], dan Keystone dari [[Blueprint - The Forge Constellation App]]. **Engine tidak menggunakan lemparan RNG acak untuk menentukan kegagalan tempa**—seluruh kegagalan dan penyelamatan (*Kintsugi*) ditentukan secara eksak oleh rumus fisika dan hukum dunia.

### A. Empat Kelompok Persamaan Deterministik

#### 1. Kelompok Logam (*Burn Margin*, *Alloy Rejection*, & *Quench Shock Index*)
- **Burn Margin (*Overheating / Slag*)**:
  $$\text{BurnMargin} = \text{TC}_{\text{eff}} - \Big((T_{\text{metal}} \times 14) + \lfloor V_{\text{metal}} \times 0.25 \rfloor - B_{\text{cool}}\Big)$$
  - `BurnMargin < 0` → **`OVERHEATING_SLAG`** (logam hangus; tidak dapat diselamatkan *Kintsugi*).
  - `0 ≤ BurnMargin < 10` → **`WEAK_SPOT`** (`Slag Inclusion`, `-10%` *Durability*).
- **Alloy Rejection (*Thermal Gap & Polarity Clash*)**:
  $$\text{ClashScore} = (|T_1 - T_2| \times 25) + P_{\text{polarity}} - S_{\text{catalyst}} - S_{\text{ras}}$$
  - Mode Standar: $\Delta T \ge 3$ tanpa katalis ekstrem **atau** `ClashScore ≥ 55` → **`ALLOY_REJECTION`** (*dapat diselamatkan `Kintsugi Doctrine`*). `30 ≤ ClashScore < 55` → **`UNSTABLE_BLEND`**.
  - Mode *Anomaly Forging* (`Grandmaster+`, `Opposing`/`Paradoxical`):
    $$\text{AnomalyMastery} = \text{TC}_{\text{eff}} + B_{\text{catalyst}} + B_{\text{core}} - V_{\text{total}}$$
    - `AnomalyMastery ≥ 35` → **`ANOMALY_ALLOY`** (sukses deterministik di *Critical Instability Window*).
    - `AnomalyMastery < 35` → **`ALLOY_REJECTION`** (dapat diselamatkan `Kintsugi Doctrine` → `KINTSUGI_FORGED` atau `Calamity Vessel` → `UNSTABLE_BLEND`).
- **Quench Shock Index (*Hairline Fracture*)**:
  $$\text{QSI} = |P_{\text{metal}} - P_{\text{quench}}| \times \text{Brittleness}$$
  - $\text{Brittleness} = \text{clamp}\big(\frac{\text{Hardness} - \text{Durability} + 50}{100},\; 0.15,\; 1.00\big)$ (`+0.25` jika *Inlay-Only* atau `Volatility ≥ 70`).
  - `QSI ≥ 2.20` → **`HAIRLINE_FRACTURE`** (*dapat diselamatkan `Kintsugi Doctrine` menjadi retakan emas*). `1.35 ≤ QSI < 2.20` → status `Stressed` (`-15% Durability`).

#### 2. Kelompok Organik (*Heat Tolerance* & *Void Withering*)
- **Heat Tolerance Check**: Jika $T_{\text{contact}} > H_{\max}$, maka Flora mengalami **`CHARRED / SPLITTING`** dan Fauna mengalami **`BRITTLE / CALCIFIED`** (bonus organik hangus + `-20% Durability`).
- **Void Withering**: Jika `hasVoidsteel && organic.isManaDependent && !sealsVoid && !hasPrimordial` → **`VOID_WITHERING`** instan (serat seperti *Ley-Silk Vine* langsung layu menjadi debu).

#### 3. Kelompok Core (*Resonance Backpressure*)
$$\text{Backpressure} = E_{\text{core}} - C_{\text{metal}}$$
- Tabel kapasitas $C_{\text{metal}}$ berdasarkan `Mana Conductivity`: `E=25` ([[Iron]]), `D=40`, `C=55`, `B=70`, `A=85`, `S=100`, `EX=120`, `EX+=140` *(dengan pengecualian [[Voidsteel]] $C_{\text{void}}=120$ khusus `Void Heart`)*.
- `0 < Backpressure ≤ 20` → **`MANA_LEAK`** (`-50%` daya Core, `+15` Volatility).
- `Backpressure > 20` → **`CORE_FRACTURE`** (*Furnace Detonation* — mis. `Dragon Stone (90)` vs `Iron (25)` = **`+65 Backpressure`**!).

#### 4. Kelompok Alat & Struktur (*Tool Degradation* & *Anti-Complexity Seizure*)
- **Tool Degradation**: $\text{ToolDegradation} = \max(0, (T_{\text{metal}} - T_{\text{hammer}}) \times 30\%)$. (`30%` = aus `3x` / `-10% Dur`; `60%` = penyok / *Weak Spot* `-25% Dur`; `≥ 90%` = **`TOOL_SHATTER`**).
- **Anti-Complexity Seizure**: Jika `T_metal >= 4 && isComplexMechanism && !clockworkHeresy` (kecuali kelonggaran *Kineti-Construct* khusus `T4` non-Pelagium) → **`ANTI_COMPLEXITY_SEIZURE`** (mekanisme hancur seketika).

---

### B. Logika Evaluasi Deterministik & Penyelamatan *Kintsugi Doctrine*

```ts
export type AlloyOutcome =
  | 'STANDARD_ALLOY'
  | 'UNSTABLE_BLEND'
  | 'KINTSUGI_FORGED'  // Menyelamatkan HAIRLINE_FRACTURE & ALLOY_REJECTION via Kintsugi Doctrine
  | 'SHATTERED_SLAG'
  | 'ANOMALY_ALLOY';

export function evaluateDeterministicForge(ctx: DeterministicForgeContext): AlloyOutcome {
  // 1. Cek Fatal Non-Kintsugi: Furnace, Core Fracture (> +20), Anti-Complexity Seizure, Burn Margin (< 0), Tool Shatter (>= 90%)
  if (ctx.furnaceInsufficient || ctx.backpressure > 20 || ctx.antiComplexitySeizure || ctx.burnMargin < 0 || ctx.toolDegradationPct >= 90) {
    return 'SHATTERED_SLAG'; // Diagnostic Breakdown mencatat penyebab pasti tanpa RNG
  }

  // 2. Cek Kegagalan Struktural yang BISA Diselamatkan Kintsugi Doctrine:
  const hasHairlineFracture = ctx.quenchShockIndex >= 2.2;
  const hasAlloyRejection = ctx.attemptAnomaly
    ? ctx.anomalyMastery < 35
    : (ctx.deltaT >= 3 && !ctx.hasExtremeCatalyst) || ctx.clashScore >= 55;

  if (hasHairlineFracture || hasAlloyRejection) {
    if (ctx.activeKeystones.kintsugiDoctrine) return 'KINTSUGI_FORGED'; // Retakan ditambal urat emas!
    if (ctx.activeKeystones.calamityVessel && hasAlloyRejection && ctx.effectiveVolatility >= 50) {
      return 'UNSTABLE_BLEND';
    }
    return 'SHATTERED_SLAG';
  }

  // 3. Jalur Sukses Deterministik
  if (ctx.attemptAnomaly && ctx.anomalyMastery >= 35) return 'ANOMALY_ALLOY';
  if (ctx.clashScore >= 30 || ctx.deltaT >= 2) return 'UNSTABLE_BLEND';
  return 'STANDARD_ALLOY';
}
```

---

## 3. Spesifikasi Pipeline *Vault-to-JSON* (`vaultParser.ts`)

Agar game engine maupun aplikasi web [[Blueprint - The Forge Constellation App]] tidak perlu menduplikasi data secara manual, skrip Node.js/TypeScript **`vaultParser.ts`** akan mengompilasi seluruh Obsidian Vault menjadi satu file data terstruktur **`world_database.json`**.

```mermaid
flowchart LR
    V["Obsidian Vault\n(01-Metals s/d 07-Enchantments)"] --> SCAN["1. File Scanner\n& YAML Frontmatter Parser"]
    SCAN --> LINK["2. Wikilink Extractor\n([[Target]] Resolution)"]
    LINK --> VAL{"3. Strict Schema &\nIntegrity Validator"}
    VAL -->|Error: Missing Field / Broken Link| FAIL["Build Failed\n(Laporan File + Baris Error)"]
    VAL -->|Valid 100%| OUT["4. Export Generator\n(world_database.json)"]
    OUT --> APP["Game Engine &\nForge Constellation App"]
```

### A. Cakupan Direktori Sumber & Pemetaan Koleksi JSON

| Folder Sumber Vault | Koleksi Target di `world_database.json` | Field YAML Wajib yang Divalidasi |
| :--- | :--- | :--- |
| `01-Metals/` *(Terrestrial, Meteoric, Extraterrestrial)* | `metals[]` | `metal_name`, `origin`, `rarity_tier`, `thermal_tier`, `mana_conductivity`, `primary_affinity`, `secondary_affinity`, `base_stats` (`weight`, `durability`, `hardness`, `volatility`), `mining_location`, `mining_hazard`, `base_value`, `currency_tier` |
| `02-Weapons/Entries/` | `weapons[]` | `item_name`, `category`, `rarity_tier`, `metals_used[]`, `core_used`, `traits[]`, `is_unique_1_of_1` |
| `03-Cores/` *(bila tersedia)* | `cores[]` | `core_name`, `core_type`, `rarity_tier`, `power_output`, `trade_offs[]` |
| `04-Armor-and-Gear/Entries/` | `gear[]` | `item_name`, `category`, `rarity_tier`, `metals_used[]`, `core_used`, `traits[]`, `is_unique_1_of_1` |
| `05-Freeform-Sandbox/` | `traits[]` & `kitbashCategories[]` | Ekstraksi tabel *Trait Matrix* & kategori 6 siluet non-konvensional |
| `07-Enchantments-and-Catalysts/` | `catalysts[]`, `runes[]`, `enchantments[]` | Ekstraksi tabel 8 Katalis, 10 Rune (termasuk flag `voidsteelException`), & 7 *Enchantment/Soul-Infusion* |

### B. Aturan Validasi Error (*Strict Build Gate*)

Pipeline `vaultParser.ts` wajib menghentikan proses ekspor (`exit code 1`) dengan laporan diagnostik presisi jika menemukan pelanggaran berikut:
1. **Empty / Missing Frontmatter Field**: Menolak file bila ada field YAML wajib yang kosong (`""`), `null`, atau hilang.
2. **Invalid Enum / Out-of-Range Stat**: Memastikan `thermal_tier` ∈ `{T1..T5}`, `mana_conductivity` ∈ `{E, D, C, B, A, S, EX}`, `base_stats.*` ∈ `[0, 100]`, dan `currency_tier` ∈ `{Coin, Mana Stone, Barter}`.
3. **Broken Wikilink Check**: Membangun kamus seluruh basename `.md` di vault lalu mengecek setiap regex `\[\[([^\]\|]+)(?:\|[^\]]+)?\]\]`.
   - *Hard Error*: Typo atau tautan mati ke file yang tidak terdaftar.
   - *Allowed Whitelist Warning*: Tautan *forward* terencana yang didaftarkan eksplisit di `parser.config.json` (seperti folder `03-Cores/` atau `Primordial Weapons - The Unforged` selama tahap *Planning*).
4. **Duplicate ID & 1-of-1 Registry Check**: Mencegah dua file memiliki `item_name` atau `metal_name` identik dan menandai seluruh entri `is_unique_1_of_1: true` ke blok `worldSingularityRegistry[]`.

### C. Struktur Output `world_database.json`

```json
{
  "schemaVersion": "1.0.0",
  "generatedAt": "2026-12-14T00:00:00Z",
  "stats": {
    "metals": 25,
    "weapons": 23,
    "gear": 22,
    "catalysts": 8,
    "runes": 10,
    "enchantments": 7
  },
  "worldSingularityRegistry": [
    "Aethel-Null, The Quiet End",
    "Tuning-Fork Lance Silent Bell",
    "Primordial-Forged Claymore Genesis",
    "Chrono-Pocket Astrolabe"
  ],
  "metals": [],
  "weapons": [],
  "gear": [],
  "catalysts": [],
  "runes": [],
  "enchantments": []
}
```

### D. Dependensi Node.js yang Direncanakan
- **`gray-matter`**: Ekstraksi YAML frontmatter presisi.
- **`zod`**: Validasi skema ketat untuk setiap tipe entitas sebelum serialisasi JSON.
- **`fast-glob`**: Pemindaian rekursif cepat (mengabaikan `.obsidian/` dan `Templates/`).

---

## Navigasi Terkait
- [[Sistem Enhancement & Tempering (+1 to +99)]] — 4 Fase Enhancement, 4 tingkat kegagalan (*Annealing* / *Kintsugi*), *Milestone Evolution*, & *Synchronization* `1-of-1`
- [[Sistem Kegagalan Tempa & Kerusakan Material]] — Kerusakan logam/organik/Core, *Tool Degradation*, cedera penempa, & *Re-Smelting / Scrap Recycling / Kintsugi Salvage*
- [[Blueprint - The Forge Constellation App]] — Arsitektur HTML5 Canvas, 8 Keystone lengkap, & `SkillNode` interface
- [[Sistem Kompleksitas Metalurgi]] — 4 parameter metalurgi & tabel hasil penggabungan
- [[Hukum Keterbatasan & Kemustahilan]] — *Inverse Freedom Curve*, *Point of No Return*, & *Finality Lock*
- [[Konsep Game Engine]] — Sistem Upgrade `+1–+99` & Hukum Tunggal (`1-of-1`)
- [[00-START-HERE]]
