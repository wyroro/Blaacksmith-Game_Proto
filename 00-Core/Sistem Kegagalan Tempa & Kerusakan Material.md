---
title: "Sistem Kegagalan Tempa & Kerusakan Material"
category: "Core Mechanics"
status: "Active"
tags:
  - gamedev
  - forging-failure
  - metallurgy
  - durability
  - crafting-risk
---

# Sistem Kegagalan Tempa & Kerusakan Material

> [!abstract] Sistem Kegagalan 100% Deterministik — Tanpa RNG Acak
> Di dalam [[Konsep Game Engine|Blacksmith & Crafting Game Engine]], kegagalan menempa bersifat **100% DETERMINISTIK**—dihitung langsung dari rumus fisika metalurgi, toleransi panas organik, kapasitas konduktivitas Core, dan hukum [[Hukum Keterbatasan & Kemustahilan]], **bukan lemparan dadu RNG acak**. Mulai dari peleburan logam ([[Sistem Kompleksitas Metalurgi]]), pemasangan material organik & Core, hingga tahap lanjutan [[Sistem Enhancement & Tempering (+1 to +99)]], setiap kecelakaan memiliki penyebab matematis yang terdiagnosis jelas (*Diagnostic Breakdown*) dan meninggalkan jejak fisik yang terukur.

---

## 0. Empat Kelompok Rumus Deterministik (*Deterministic Failure Equations*)

Seluruh hasil kegagalan saat tombol **FORGE ITEM** dieksekusi dihitung menggunakan 4 kelompok persamaan mutlak berikut (diimplementasikan penuh pada [[Blueprint - Metallurgy Math & Vault Parser]]):

### A. Kelompok 1 — Logam (*Burn Margin*, *Alloy Rejection*, & *Quench Shock Index*)
1. **Burn Margin (*Overheating / Slag*)**:
   $$\text{BurnMargin} = \text{TC}_{\text{eff}} - \Big((T_{\text{metal}} \times 14) + \lfloor V_{\text{metal}} \times 0.25 \rfloor - B_{\text{cool}}\Big)$$
   - $\text{TC}_{\text{eff}} = \text{ThermalControl} + \lfloor \text{Level} \times 0.15 \rfloor + B_{\text{ras}}$.
   - Jika **`BurnMargin < 0`** → **OVERHEATING / SLAG** (logam hangus teroksidasi, **tidak bisa** diselamatkan *Kintsugi*).
   - Jika **`0 ≤ BurnMargin < 10`** → **SLAG INCLUSION / WEAK SPOT** (`-10%` *Durability*, retak pengotor mikro).

2. **Alloy Rejection (*Thermal Gap & Polarity Clash*)**:
   $$\text{ClashScore} = (\Delta T \times 25) + P_{\text{polarity}} - S_{\text{catalyst}} - S_{\text{ras}}$$
   - Di mana $\Delta T = |T_1 - T_2|$ dan $P_{\text{polarity}}$ bernilai `Harmonic = -15`, `Neutral = 0`, `Opposing = +40`, `Paradoxical = +70`.
   - Mode Standar: $\Delta T \ge 3$ tanpa katalis ekstrem **atau** `ClashScore ≥ 55` → **ALLOY REJECTION** (*Unstable Scrap*, **dapat diselamatkan Keystone `Kintsugi Doctrine`**!). `30 ≤ ClashScore < 55` → **UNSTABLE BLEND**.
   - Mode *Anomaly Forging* (`Grandmaster+`): dihitung deterministik via $\text{AnomalyMastery} = \text{TC}_{\text{eff}} + B_{\text{anomaly}} - V_{\text{total}}$. Jika **`AnomalyMastery ≥ 35`** → **ANOMALY ALLOY**; jika `< 35` → **ALLOY REJECTION** (atau diselamatkan `Kintsugi Doctrine` / `Calamity Vessel`).

3. **Quench Shock Index (*Hairline Fracture*)**:
   $$\text{QSI} = |P_{\text{metal}} - P_{\text{quench}}| \times \text{Brittleness}$$
   - Skala Polaritas Termal $P \in [-3, +3]$ (`-3` Cryo ekstrem seperti [[Froststeel]] / *Cryo-Brine*, `0` Netral, `+2` [[Magmaite]] / *Wyvern-Blood*, `+3` [[Solarite]]).
   - $\text{Brittleness} = \text{clamp}\big(\frac{\text{Hardness} - \text{Durability} + 50}{100},\; 0.15,\; 1.00\big)$ (`+0.25` jika *Inlay-Only* atau `Volatility ≥ 70`).
   - Jika **`QSI ≥ 2.20`** → **QUENCH SHOCK → `HAIRLINE FRACTURE`** (**dapat diselamatkan Keystone `Kintsugi Doctrine`** menjadi urat emas!). Jika `1.35 ≤ QSI < 2.20` → status `Stressed` (`-15% Durability`).

### B. Kelompok 2 — Material Organik (*Heat Tolerance* & *Void Withering*)
1. **Heat Tolerance Check**:
   $$T_{\text{contact}} > H_{\max} \implies \begin{cases} \textbf{CHARRED / SPLITTING} & \text{(Flora / Kayu)} \\ \textbf{BRITTLE / CALCIFIED} & \text{(Fauna / Monster)} \end{cases}$$
   - Contoh: *Dire-Boar Leather*, *Giant Spider-Silk*, & *Ironwood* ($H_{\max} = 2$) hangus/mengeras bila dipasang pada logam $T \ge 3$; *Ancient Dragonbone* ($H_{\max} = 4$) retak kalsifikasi pada $T = 5$.
2. **Void Withering (*Instant Decay*)**:
   $$\text{Voidsteel} \land \text{ManaDependent(Organic)} \land \neg(\text{VoidFlux} \lor \text{Primordial}) \implies \textbf{VOID WITHERING}$$
   - Serat bergantung-mana (*Ley-Silk Vine*, *World-Tree Heartwood*, *Saint's/Mage's Hair*, *Hero's Marrow-Ash*, *Condensed Soul-Shard*) layu seketika menjadi debu.

### C. Kelompok 3 — Core (*Resonance Backpressure*)
$$\text{Backpressure} = E_{\text{core}} - C_{\text{metal}}$$
- Kapasitas konduktivitas logam $C_{\text{metal}}$: `E = 25` ([[Iron]]), `D = 40`, `C = 55`, `B = 70`, `A = 85`, `S = 100`, `EX = 120`, `EX+ = 140` *(pengecualian: [[Voidsteel]] memiliki $C_{\text{void}} = 120$ khusus untuk `Void Heart`)*.
- Jika **`Backpressure ≤ 0`** → Sinkron penuh (`100%` daya Core).
- Jika **`0 < Backpressure ≤ 20`** → **`MANA LEAK`** (`-50%` bonus Core, `+15` Volatility, *Mana Drain*).
- Jika **`Backpressure > 20`** → **`CORE FRACTURE`** (ledakan tungku / *Furnace Detonation* — mis. *Dragon Stone* `E=90` di dalam [[Iron]] `C=25` menghasilkan **`+65 Backpressure`**!).

### D. Kelompok 4 — Alat Tempa & Struktur (*Tool Degradation* & *Anti-Complexity Seizure*)
1. **Tool Degradation**:
   $$\text{ToolDegradation} = \max\big(0,\; (T_{\text{metal}} - T_{\text{hammer}}) \times 30\%\big)$$
   - `30%` (`Δ = 1`): keausan palu `3x` & `-10% Durability`.
   - `60%` (`Δ = 2`): muka palu penyok memicu *Weak Spot* (`-25% Durability`).
   - `≥ 90%` (`Δ ≥ 3`): palu hancur di tengah ayunan → **`TOOL SHATTER` (`SHATTERED_SLAG`)**.
2. **Anti-Complexity Seizure**:
   $$(T_{\text{metal}} \ge 4) \land \text{ComplexMechanism} \land \neg\text{ClockworkHeresy} \implies \textbf{ANTI-COMPLEXITY SEIZURE}$$
   - Roda gigi, piston, dan engsel fana remuk seketika oleh densitas kedaulatan logam `T4–T5` (pengecualian parsial hanya untuk ras *Kineti-Construct* pada `T4`, sedangkan `T5`, [[Pelagium]], & *Absolute Purity* selalu memicu *Seizure*).

---

## 1. Tabel Kerusakan Logam (*Metallurgical Failure States*)

Empat mode kerusakan utama terjadi ketika penempa gagal menjaga jendela suhu, ritme pendinginan (*quenching*), kemurnian fluks, atau keselarasan polaritas antar-logam:

| Jenis Kerusakan | Penyebab Utama di Bengkel | Produk / Status Cacat | Dampak Mekanis pada Hasil | Mitigasi & Pencegahan |
| :--- | :--- | :--- | :--- | :--- |
| **Overheating / Burning** | Suhu tungku melampaui batas *Thermal Tier* logam atau logam `T1–T2` dipaksa melebur bersama `T4–T5` (`ΔT ≥ 3`) tanpa katalis | **`Slag`** *(Terak Gosong)* | Struktur karbon & kisi logam teroksidasi hangus; bentuk hancur total dan hanya menyisakan `10–25%` *Scrap* mentah | Naikkan *Thermal Control*, gunakan *Thermal Stabilizer*, atau pisahkan tahap peleburan (*Multi-Stage Forging*) |
| **Quench Shock** | Pendinginan mendadak yang terlalu ekstrem (mis. mencelup [[Magmaite]] panas ke *Cryo-Brine Solution* tanpa kendali, atau memanaskan [[Froststeel]] terlalu cepat) | **`Hairline Fracture`** *(Retak Rambut)* | Item tetap jadi namun menyembunyikan retakan mikro: `-25%` *Max Durability*, langsung masuk status **`Stressed`** ([[Sistem Enhancement & Tempering (+1 to +99)]]), dan berisiko patah saat *parry* berat | Pilih media pendingin sesuai polaritas di [[Wiki Katalis & Media Pendingin]] & lakukan *Annealing* segera |
| **Slag Inclusion** | Pengotor oksida atau residu bijih terperangkap di dalam lipatan tempaan akibat kurang *Flux* atau ritme palu tidak merata | **`Weak Spot`** *(Titik Rapuh)* | Statistik tampak normal di permukaan, tetapi memiliki `15–25%` peluang menerima *Critical Durability Damage* (`3x` aus) atau memicu *Warping* saat di-upgrade `+31+` | Gunakan *Pine-Resin Oil*, *Storm-Salt Flux*, atau *Philosopher's Dust* saat melipat logam |
| **Alloy Rejection** | Penggabungan dua logam `Opposing` / `Paradoxical` gagal melewati *Critical Instability Window* ([[Blueprint - Metallurgy Math & Vault Parser]]) | **`Unstable Scrap`** *(Paduan Menolak)* | Logam terpisah dalam gumpalan bergejolak dengan *Structural Volatility* tinggi; dapat meledakkan percikan elemental ringan jika disimpan sembarangan | Penuhi syarat *Anomaly Forging* (`Mana ≥ A` + *Grandmaster*), atau tangkap kegagalan lewat *Kintsugi Salvage* |

---

## 2. Kerusakan Material Non-Logam (*Organics, Cores, & Taboo*)

Sebuah senjata atau zirah modular ([[Arsitektur Trinity - Core Metal Weapon]]) bukan hanya terdiri dari baja. Kesalahan merangkai material organik, inti energi, dan katalis tabu dapat merusak komponen pendamping bahkan sebelum bilah selesai ditempa:

### A. Flora & Kayu Fantasi ([[Wiki Flora & Kayu Fantasi]])
- **Charring (*Hangus Permukaan*)**: Memasang gagang *Ironwood* atau tangkai busur *Frost-Willow* terlalu dini sebelum *tang* logam benar-benar dingin menghanguskan serat kayu (`-40%` daya cengkeram & *Ergonomics*, rentan patah saat *recoil*).
- **Splitting (*Retak Serat*)**: Memaksakan paku keling dari logam berdensitas tinggi ([[Tungsten]], [[Adamantite]]) ke inti kayu tanpa penyangga kulit atau selongsong *ferrule* membelah batang memanjang.
- **Null-Withering (*Layu Kehampaan*)**: Serat hidup penyalur mana seperti ***Ley-Silk Vine*** dan *World-Tree Heartwood* **langsung layu, memutih kering, dan membusuk menjadi debu dalam hitungan detik** jika bersentuhan langsung dengan [[Voidsteel]] tanpa lapisan isolator netral ([[Iridium]] atau [[Titanium]]).

### B. Fauna & Bagian Monster ([[Wiki Fauna & Bagian Monster]])
- **Thermal Brittle-Hardening (*Pengerasan Rapuh*)**: Lilitan elastis seperti ***Wyvern Sinew*** dan ***Giant Spider-Silk*** akan mengeras, menyusut, dan kehilangan seluruh kelenturannya jika ditempatkan terlalu dekat dengan sumber panas tungku atau logam bertemperatur aktif seperti [[Magmaite]] dan [[Solarite]]—membuat tali busur atau engsel *Under-Weave* putus seketika saat ditarik penuh.
- **Calcification Crack (*Retak Kalsifikasi*)**: ***Ancient Dragonbone*** dan *Basalt-Turtle Carapace* tidak bisa ditempa dengan palu berat standar; benturan keras tanpa teknik ukir-panas terkendali memicu retak memanjang yang menghancurkan saluran resonansi elemental bawaannya.

### C. Modul Inti / Core ([[Arsitektur Trinity - Core Metal Weapon]])
- **`Core Fracture` → *Mana Leak***: Jika rongga (*housing*) logam terlalu sempit, bergetar karena *Weak Spot*, atau gagal mengimbangi output *Core* (seperti *Storm Heart*, *Dragon Stone*, atau *Gravity Node*), lapisan penahan inti akan retak dan membocorkan arus mana liar (`-50%` efisiensi daya + *debuff* kelelahan mana terus-menerus pada pemakainya).
- **Furnace Detonation (*Ledakan Tungku*)**: Memasukkan *Core* berdaya tinggi ke dalam tungku aktif atau gagal menyegel *Void Heart* / *Anti-Rad Core* memicu **`Core Fracture` katastrofik**—menghancurkan seluruh komponen di landasan, memadamkan/merusak fasilitas tungku bengkel, dan menimbulkan *Collateral Damage* berat pada penempa.

### D. Material Tabu & Katalis ([[Wiki Material Manusia & Tabu]] & [[Wiki Katalis & Media Pendingin]])
- **`Blighted Material` (*Material Terkontaminasi*)**: Mencampur *Quench* atau wadah peleburan yang pernah terpapar [[Calamity Ore]] atau ***Condensed Soul-Shard*** tanpa pembersihan ritual menularkan status **`Blighted`** ke seluruh batch logam berikutnya.
- Item berstatus `Blighted` memperoleh aura korup tak terkendali: terus menguras *Sanity/HP* pengguna, menurunkan reputasi secara drastis di depan faksi ortodoks, dan berisiko melahirkan *Hostile Ego* yang memusuhi pembuatnya sendiri.

---

## 3. Risiko *Collateral Damage*: Alat Tempa & Tubuh Penempa

Kegagalan di dalam bengkel *Khor-Vael* tidak pernah terisolasi hanya pada bahan yang sedang ditempa—hukum fisika membalas balik kepada alat dan tubuh sang pandai besi:

### A. *Tool Degradation* pada Alat Tempa ([[Wiki Armor & Gear - Master Index]])
- **Aturan Kesenjangan Tier Alat**: Jika pandai besi memalu, menjepit, atau memotong logam dengan alat yang tier-nya lebih rendah dari material target (*misal: menggunakan [[Grandmaster's Tuning-Hammer]] `T2` untuk memaksa pelat [[Adamantite]] `T4` atau [[Neutronium]] `T5`, atau memegang [[Solarite]] tanpa [[Dimensional Containment Tongs]]*), alat tersebut mengalami **`Tool Degradation` eksponensial**:
  - Selisih `1 Tier`: Keausan alat `3x` lebih cepat + risiko `-10%` *Hammer Precision*.
  - Selisih `≥ 2 Tier`: Muka palu penyok permanen, ujung penjepit meleleh, atau tangkai alat patah di tengah proses—otomatis memicu *Slag Inclusion* atau *Quench Shock* pada benda kerja!
- Bengkel portabel seperti [[Portable Forge-Cube]] juga dapat mengalami *Overheat Lockout* bila dipaksa menahan *Core Fracture* tanpa sistem pendingin.

### B. Cedera Permanen & Evolusi Tubuh Penempa
Ketika terjadi *Furnace Detonation*, percikan [[Magmaite]]/[[Solarite]], atau pecahnya wadah [[Calamity Ore]] tanpa perlindungan memadai (seperti [[Calamity-Diver Suit]]), penempa menghadapi risiko **Cedera Permanen** yang membuka dua jalur perubahan biologis (*Trans-Racial Paths*, lihat [[08 - Ras, Fisiologi Tempa, & Politik Spesies]]):
1. **Jalur Prostetik Kinetik (*Cyber-Forge Augmentation*)**: Luka bakar parah atau kehilangan lengan/jari tempa dapat digantikan dengan lengan mekanik modular (seperti [[Clockwork Prosthetic Arm Valkyrie]] atau rekayasa [[Unit-00 The Clockwork Heretic]])—mengorbankan sebagian sensitivitas organik demi kekuatan pukul dan ketahanan panas yang lebih tinggi.
2. **Jalur Mutasi *Calamity-Tamer***: Selamat dari ledakan radiasi *Blighted Material* / [[Calamity Ore]] meninggalkan bekas luka kristal radiasi di tubuh penempa. Meski menurunkan *Max HP* dan status sosial, trauma fisik ini menjadi salah satu *Unlock Trigger* tersembunyi menuju disiplin terlarang ***Calamity-Tamer*** ([[Sistem Leveling & Spesialisasi Langka]]).

---

## 4. Sistem *Salvage & Recovery* (Daur Ulang & Penyelamatan)

```mermaid
flowchart LR
    FAIL["Hasil Gagal Tempa\n(Slag / Hairline Fracture / Unstable Scrap)"] --> CHECK{"Jenis Kegagalan\n& Tier Logam?"}

    CHECK -->|"Logam T1-T3\n(Bukan Point of No Return)"| RESMELT["1. Re-Smelting\n(Peleburan Ulang: 50-70% Kembali,\n30-50% Yield Loss)"]
    CHECK -->|"Slag / Unstable Scrap /\nLogam T4-T5 Pecah"| RECYCLE["2. Scrap Recycling\n(Bahan Perangkap, Amunisi,\natau Pakan Devourer of Scrap)"]
    CHECK -->|"Keystone Kintsugi Doctrine Aktif\n+ Filler Gold / Orichalcum"| KINTSUGI["3. Kintsugi Salvage\n(Ubah Retakan jadi Urat Emas:\n-15% Base Stat + 1 Unique Passive)"]
```

Setiap kegagalan masih menyisakan nilai strategis bagi pandai besi yang cerdas—disertai perolehan ***Insight from Failure XP*** ([[Sistem Leveling & Spesialisasi Langka]]):

| Metode Recovery | Syarat & Batasan Tier | Hasil & Efisiensi | Pengecualian & Hukum Terkait |
| :--- | :--- | :--- | :--- |
| **1. Re-Smelting** *(Peleburan Ulang)* | Khusus logam **`T1 – T3`** (*Terrestrial* standar & sebagian *Meteoric*) | Mengembalikan **`50% – 70%`** bijih/ingot murni (**`30% – 50%` *yield loss*** akibat oksidasi); menghapus `Hairline Fracture` dan `Weak Spot` | **MUSTAHIL untuk logam *Point of No Return*** ([[Adamantite]], [[Neutronium]], serta artefak *Finality Lock* `Godly`/`Cosmic`) sesuai [[Hukum Keterbatasan & Kemustahilan]] |
| **2. Scrap Recycling** *(Daur Ulang Terak)* | Berlaku untuk semua `Slag`, `Unstable Scrap`, & pecahan *Blighted* (`T1 – T5`) | Diolah menjadi komponen sekali pakai bernilai tinggi: amunisi proyektil berat, perangkap taktis seperti [[Gravity-Caltrops]] & [[Calamity-Flask]], atau bahan konsumsi *Soul-Infusion* ***Devourer of Scrap*** ([[Wiki Enchantment & Soul-Infusion]]) | `Blighted Scrap` wajib disimpan dalam wadah berlapis [[Iridium]] agar tidak mengontaminasi stok gudang lain |
| **3. Kintsugi Salvage** *(Tambal Urat Emas)* | Wajib mengaktifkan Keystone ***Kintsugi Doctrine*** ([[The Forge Constellation (Passive Web)]]) / jalur ***Defect-Alchemist*** + logam pengisi [[Gold]] atau [[Orichalcum]] | Menyelamatkan item yang terkena *Catastrophic Shatter*, *Hairline Fracture*, atau *Alloy Rejection* menjadi item **`Kintsugi-Forged`**: `-15%` stat dasar, tetapi memperoleh **`+1` *Unique Passive* acak** (atau `+1` *Rune Slot*) | Mematuhi *Mandatory Trade-Off*: item *Kintsugi* **tidak akan pernah** bisa memperoleh gelar *Flawless / Absolute Purity*, tetapi sering melahirkan efek hibrida mustahil |

---

## Navigasi Terkait
- [[Sistem Kompleksitas Metalurgi]] — 4 parameter metalurgi & pemicu *Unstable Blend* / *Shattered*
- [[Sistem Enhancement & Tempering (+1 to +99)]] — 4 tingkat kegagalan *Enhancement* (*Thermal Slip*, *Metal Fatigue*, *Warping*, *Shatter*)
- [[Hukum Keterbatasan & Kemustahilan]] — *Point of No Return*, *Mandatory Trade-Off*, & *Anti-Complexity Rule*
- [[Blueprint - Metallurgy Math & Vault Parser]] — Rumus *Anomaly Forging* & logika *Kintsugi* di engine
- [[The Forge Constellation (Passive Web)]] & [[Sistem Leveling & Spesialisasi Langka]] — *Kintsugi Doctrine*, *Calamity-Tamer*, & *Insight from Failure XP*
- [[08 - Ras, Fisiologi Tempa, & Politik Spesies]] — Jalur *Trans-Racial* Prostetik & Mutasi Bencana
- [[Wiki Flora & Kayu Fantasi]] | [[Wiki Fauna & Bagian Monster]] | [[Wiki Material Manusia & Tabu]] | [[Wiki Katalis & Media Pendingin]]
- [[Flowchart & Core Loop]] | [[00-START-HERE]]
