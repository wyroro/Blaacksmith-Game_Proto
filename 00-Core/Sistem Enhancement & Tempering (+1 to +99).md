---
title: "Sistem Enhancement & Tempering (+1 to +99)"
category: "Core Mechanics"
status: "Active"
tags:
  - gamedev
  - enhancement
  - progression
  - metallurgy
  - balancing
---

# Sistem Enhancement & Tempering (`+1` s/d `+99`)

> [!abstract] Peningkatan Berbasis Fisika Logam, Bukan Sekadar Angka
> Di dalam [[Konsep Game Engine|Blacksmith & Crafting Game Engine]], meningkatkan peralatan dari `+1` menuju `+99` bukanlah tombol judi acak tanpa makna. Setiap tingkat *Enhancement* memaksa kisi kristal logam masuk ke kepadatan energi yang lebih tinggi—menuntut perawatan *Annealing*, pembuktian di medan tempur (*Battle-Tested XP*), pilihan evolusi pada **Milestone**, serta kepatuhan penuh pada [[Hukum Keterbatasan & Kemustahilan]].

---

## 1. Empat Fase Enhancement (`+1` s/d `+99`)

```mermaid
flowchart LR
    P1["Fase 1: Structural Tempering\n(+1 s/d +30)\nPemadatan Fisik Dasar"] --> P2["Fase 2: Resonant Infusion\n(+31 s/d +60)\nPenyelarasan Mana & Katalis"]
    P2 --> P3["Fase 3: Over-Tempering\n(+61 s/d +90)\nMelampaui Batas Elastisitas"]
    P3 --> P4["Fase 4: Singularity Tempering\n(+91 s/d +99)\nWajib Battle-Tested XP → Apex"]
```

| Fase Enhancement | Rentang Level | Rank Penempa Minimal ([[Hierarki & Spesialisasi Penempa]]) | Syarat Material & Katalis | Risiko Dominan | Fokus Evolusi Peralatan |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **1. Structural Tempering** | **`+1` – `+30`** | *Apprentice* (`+15`) → *Journeyman* (`+30`) | Bijih dasar, *Pine-Resin Oil*, & `Coin` | Rendah (*Thermal Slip* ringan di atas `+15`) | Pemadatan butiran logam, pembuangan pengotor mikro, & membuka **Milestone `+25`** |
| **2. Resonant Infusion** | **`+31` – `+60`** | *Journeyman* (`+35`) → *Master Artisan* (`+60`) | *Mana Stone*, *Flux/Quench* `T2–T3` ([[Wiki Katalis & Media Pendingin]]) | Sedang (*Thermal Slip* & **Metal Fatigue / `Stressed`**) | Penyelarasan jalur *Mana Conductivity*, penguncian Rune ([[Wiki Rune & Ukiran]]), & membuka **Milestone `+50`** |
| **3. Over-Tempering** | **`+61` – `+90`** | *Grandmaster* (`+85`) → *Mythic-Smith* (`+90`) | *Aether Token*, *Philosopher's Dust*, *Liquid Starlight*, *Void Flux* | Tinggi (**Warping** & **Catastrophic Shatter**) | Menyatukan *Enchantment/Soul-Infusion* permanen ke kisi logam & membuka **Milestone `+75`** |
| **4. Singularity Tempering** | **`+91` – `+99`** | *Mythic-Smith* / *Forge-Ascendant* | **WAJIB *Battle-Tested XP*** + *Primordial Ash* / *Barter Tier 3* | Ekstrem (*Point of No Return* & *Shatter*) | Tidak dapat di-spam di bengkel! Item wajib dipakai menumbangkan ancaman nyata di antara tiap level menuju **Milestone `+99` (*Apex Masterwork*)** |

> [!tip] Hubungan dengan Kurva Balancing Matematika
> Detail pengali *Effective Power Index* (`M(L)`) dan **Aturan Emas Perbandingan Tier (`Normal +99 ≈ Legendary +25 ≈ Mythos +1`)** didefinisikan secara matematis pada [[Blueprint - Metallurgy Math & Vault Parser]].

---

## 2. Empat Tingkat Kegagalan (*Enhancement Failure Tiers*)

Kegagalan penempaan tidak selalu berarti item langsung hilang. Sistem mengevaluasi keparahan kegagalan berdasarkan selisih suhu, status kelelahan logam, dan `Structural Volatility`:

| Tingkat Kegagalan | Rentang Risiko | Efek Mekanis pada Peralatan | Cara Pemulihan / Mitigasi |
| :--- | :---: | :--- | :--- |
| **1. Thermal Slip** *(Ringan)* | `+16` – `+60` | Suhu tungku meleset sesaat: level tidak naik, katalis *Flux/Quench* hangus, dan `Durability` turun ringan (`-5%` s/d `-10%`) | Cukup dipoles/diperbaiki biasa; tingkatkan *Thermal Control* atau gunakan [[Aether-Lens Monocle]] |
| **2. Metal Fatigue** *(Status `Stressed`)* | `+31` – `+85` | Tempaan beruntun menumpuk tegangan internal hingga item masuk status **`Stressed`** (peluang gagal naik `2x` & risiko *Warping/Shatter* melonjak tajam) | **Wajib *Annealing*** — istirahatkan item dengan pemanasan lembut + pendinginan lambat menggunakan minyak/abu hingga status `Stressed` bersih sebelum lanjut menempa |
| **3. Warping** *(Mutasi Permanen)* | `+61` – `+90` | Struktur bilah/pelat melengkung atau berubah secara permanen (*trade-off* stat tak terduga: mis. `-10% Speed` tetapi `+12% Impact`, atau `-15% Durability` tetapi `+15% Crit`) | Bersifat permanen (*minor Point of No Return*); hanya bisa dimitigasi dengan [[Grandmaster's Tuning-Hammer]] atau dirombak oleh *Defect-Alchemist* |
| **4. Catastrophic Shatter** *(Hancur Total)* | `+71` – `+99` *(atau memaksa item `Stressed`)* | Kisi kristal meledak berkeping-keping menjadi **Shattered / Slag** (tersisa `15–25%` *Scrap* & memberi *Insight from Failure XP* pada [[Sistem Leveling & Spesialisasi Langka]]) | **Pengecualian Keystone `Kintsugi Doctrine`**: Jika aktif ([[The Forge Constellation (Passive Web)]]), *Shatter* dicegat dan ditambal [[Gold]]/[[Orichalcum]] menjadi **`Kintsugi-Forged`** (`-15%` base stat + `1` *Unique Passive* acak)! |

---

## 3. Sistem *Milestone Evolution* (`+25`, `+50`, `+75`, `+99`)

Alih-alih hanya menaikkan angka mentah, empat titik puncak ini mengizinkan pandai besi **memilih arah evolusi identitas permanen** sebuah senjata atau zirah:

| Milestone | Nama Evolusi | Pilihan Cabang Permanen | Dampak pada Identitas Item |
| :---: | :--- | :--- | :--- |
| **`+25`** | **Fokus Fisik** *(Physical Tempering)* | Pilih 1: **Razor Honing** (`+Crit & Armor Pierce`), **Dense Tempering** (`+Stagger & Impact`), atau **Feather-Balance** (`+Speed & -15% Weight`) | Menentukan karakter gerak fisik senjata/zirah sejak fase *Journeyman* |
| **`+50`** | **Fokus Energi** *(Resonant Alignment)* | Pilih 1: **Conduit Overdrive** (`+25%` daya 10 Rune), **Elemental Infusion** (memperkuat *Primary Affinity*), atau **Stability Ward** (`-20%` *Mana Backlash / Volatility*) | Mengikat cara item menyalurkan mana & bereaksi terhadap lingkungan |
| **`+75`** | **Buka *Trait Matrix*** *(Trait Awakening)* | Membuka `1` slot evolusi perilaku langsung dari [[Library Sifat & Perilaku (Trait Matrix)]] (*Reactive*, *Sentient/Ego*, atau *Conceptual* minor sesuai Rarity & logam) | Mengubah peralatan kuat menjadi entitas berkarakter unik (mis. *Thermodynamic Shift*, *Stored-Action*, atau *Ego*) |
| **`+99`** | **Gelar Abadi & *Indestructible T1–T3*** *(Apex Masterwork)* | Menganugerahkan **Gelar Abadi** (*Chronicle Title* yang tercatat di sejarah dunia), menyempurnakan sinergi *Milestone*, & status **`Indestructible` terhadap seluruh serangan/bahaya kelas `T1–T3`** | Puncak tertinggi seni tempa non-Singularity; bahkan pedang [[Iron]] `+99` tidak lagi bisa dipatahkan oleh zirah/senjata `T1–T3` biasa! |

---

## 4. Aturan [[Hukum Keterbatasan & Kemustahilan]] pada Enhancement

Tidak semua logam boleh diperlakukan seragam di atas landasan *Enhancement*. Engine membagi perilaku material menjadi **3 hukum disiplin**:

### A. Kemudahan Logam `T1 – T2` (*High-Modifiability*)
- Logam fana seperti [[Iron]], [[Copper]], [[Silver]], [[Gold]], [[Titanium]], dan [[Mythril]] sangat lentur terhadap proses *Annealing* dan *Structural Tempering*.
- Karena biaya bahan rendah dan risiko *Warping* kecil, logam `T1–T2` adalah jalur paling ideal untuk didorong secara penuh menuju `+99 Apex Masterwork` — membuktikan filosofi *Aturan Emas Tier* (`Normal +99 ≈ Legendary +25 ≈ Mythos +1`).

### B. Pengecualian Logam *Point of No Return* ([[Adamantite]], [[Neutronium]])
- Sesuai **Hukum Kesalahan Permanen** ([[Hukum Keterbatasan & Kemustahilan]]), [[Adamantite]] (*Shape Memory Lock*) dan [[Neutronium]] (*Degenerate Matter Pressure*) **menolak pemanasan ulang biasa** setelah pertama kali didinginkan.
- **Cara Meningkatkan Levelnya**:
  1. **Cold-Hammering Ekstrem**: Menggunakan *Harmonic Forging Hammer* / palu bertekanan gravitasi tanpa melelehkan ulang struktur utamanya (butuh `Mythic-Smith+`).
  2. **Battle-Tested Tempering**: Mengalirkan energi benturan nyata (*Battle-Tested XP*) langsung ke pelat/bilah dengan membawanya bertarung melawan Boss kelas `Legendary–Cosmic`, lalu mengunci pemadatannya di bengkel dengan katalis (*Wyvern-Blood Quench* / *Primordial Ash*).

### C. *Finality Lock* pada Tier `Godly`, `Cosmic`, & `Primordial` → **Synchronization (`0% – 100%`)**
> [!caution] Larangan Palu Ulang pada Artefak `1-of-1`
> Seluruh artefak **Hukum Tunggal (`1-of-1`)** yang telah dicatat oleh *The Akashic Anvil* ([[01 - Kosmologi & Mitos Penciptaan]])—seperti [[Aethel-Null, The Quiet End]], [[Tuning-Fork Lance Silent Bell]], [[Primordial-Forged Claymore Genesis]], [[Chrono-Pocket Astrolabe]], dan 5 [[Primordial Weapons - The Unforged]]—**TIDAK menggunakan sistem upgrade `+1 s/d +99`** karena tunduk mutlak pada **Finality Lock**.

Sebagai gantinya, artefak `Godly`, `Cosmic`, dan `Primordial` berkembang melalui **Synchronization (`0%` → `100%`)**:
- **`0% – 25%` (*Dormant Recognition*)**: Artefak mengakui pemegangnya sebagai pengguna sementara; efek dasar aktif tetapi *Trade-Off* / *Cosmic Burden* terasa penuh.
- **`26% – 60%` (*Harmonic Attunement*)**: Dicapai lewat *Battle-Tested XP* dan menyelesaikan *Chronicle Trials* bersama artefak; penalti *Paradox / Mana Drain* mulai menyusut.
- **`61% – 99%` (*Sovereign Resonance*)**: Keselarasan kehendak (*Ego*) hampir penuh; membuka variasi *Conceptual Law* tersembunyi.
- **`100%` (*True Singularity Awakening*)**: Pemilik dan artefak menyatu sempurna di hadapan *The Akashic Anvil* — seluruh potensi `Godly / Cosmic / Primordial` aktif tanpa kompromi, setara melampaui batas `+99 Apex Masterwork`!

---

## 5. Meja *Differential Tempering & Hamon* (Identitas *Pure Steel*)

> [!tip] Keunggulan *Pure Master-Tempered* dibanding Senjata Rune
> Mengacu pada [[Sistem Disiplin Finishing & Meja Spesialis]], proses *Tempering* dilakukan di **Meja *Differential Tempering & Hamon*** (spesialisasi alami *Ferrok-Kin* / *Pyro-Metallurgist* serta *Pelagian* via *Hydrostatic Pressure Chamber*):
> - **Clay-Coating Bias (`Edge` vs `Spine`)**: Pemain menentukan pola *Hamon* antara **Razor Edge** (ketajaman & *Crit* ekstrem), **Balanced Hamon** (keseimbangan), atau **Fortress Spine** (*Durability* raksasa).
> - **Zero-Mana Pure Steel Immunity**: Senjata hasil *Differential Tempering* tanpa Rune dan tanpa Core memiliki **0% tanda mana** — menjadikannya kebal terhadap *Silence*, kebal *Anti-Magic* [[Voidsteel]], bebas *Resonance Backpressure*, serta bersinergi penuh dengan Keystone *Absolute Purity*.

---

## Navigasi Terkait
- [[Sistem Disiplin Finishing & Meja Spesialis]] — 4 Meja Disiplin Terpisah & *Relay Forging*
- [[Blueprint - Metallurgy Math & Vault Parser]] — Rumus kurva `M(L)` 3 fase & tabel *Aturan Emas Tier*
- [[Hukum Keterbatasan & Kemustahilan]] — *Point of No Return*, *Mandatory Trade-Off*, & *Finality Lock*
- [[The Forge Constellation (Passive Web)]] — Keystone *Kintsugi Doctrine* & *Borrowed Era*
- [[Sistem Leveling & Spesialisasi Langka]] — Mekanik *Battle-Tested XP* & *Insight from Failure XP*
- [[Flowchart & Core Loop]] | [[Konsep Game Engine]] | [[00-START-HERE]]
