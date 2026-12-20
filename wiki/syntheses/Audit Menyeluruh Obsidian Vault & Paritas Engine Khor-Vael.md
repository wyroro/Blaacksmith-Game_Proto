---
title: "Audit Menyeluruh Obsidian Vault & Paritas Engine Khor-Vael"
type: "synthesis"
category: "Synthesis Report"
status: "Active"
query_prompt: "Analisa menyeluruh seluruh isi Obsidian Vault Khor-Vael, kesehatan struktur LLM Wiki, inkonsistensi data, serta paritas desain terhadap aplikasi forge-simulator/"
created: "2026-12-14"
updated: "2026-12-14"
sources:
  - "index.md"
  - "00-START-HERE.md"
  - "engine-data/world_database.json"
  - "forge-simulator/src/hooks/useWorldDatabase.ts"
source_count: 4
tags:
  - llm-wiki
  - synthesis
  - audit
  - lint
  - architecture
  - khor-vael
---

# Audit Menyeluruh Obsidian Vault & Paritas Engine Khor-Vael

> [!abstract] Synthesis Question & Verdict
> **Question**: Bagaimana kondisi menyeluruh Obsidian Vault *Blacksmith & Crafting Game Engine (Khor-Vael)* secara struktur pengetahuan, konsistensi lore/data, dan keselarasan implementasinya dengan aplikasi web `forge-simulator/`?
> **Bottom Line**: Fondasi desain dan *worldbuilding* Khor-Vael sangat kuat dan kohesif (**119 halaman terkompilasi**, **0 orphan pages**, **0 error YAML frontmatter**, **86 entri terekspor ke `world_database.json`**), dengan ~65% *core gameplay loop* sudah berjalan nyata di `forge-simulator/`. Namun terdapat **2 pilar besar yang belum ditulis** (`03-Cores/` kosong total & 5 `[[Primordial Weapons - The Unforged]]` belum dibuat—menyumbang **81 dari 84 broken wikilinks**), beberapa kontradiksi terminologi/angka (`Mythic` vs `Mythos`, `25` vs `28` logam), karakter *mojibake* UTF-8 di beberapa file logam, serta fitur-fitur *mid-to-endgame* vault (Ekonomi 3-Lapis + *Coin Smelting*, Enhancement `+1–+99` / *Annealing*, *Breakthrough Trials* 7 NPC Legendaris) yang belum masuk ke simulator.

---

## 1. Snapshot Kesehatan Vault (`wiki:status`, `wiki:lint`, `parse-vault`)

| Metrik Audit | Hasil | Status |
| :--- | :---: | :--- |
| **Total Halaman Terkompilasi** | `119` halaman | Sangat kaya & terstruktur |
| **Orphan Pages (0 inbound link)** | `0` | Sempurna — graf 100% terhubung |
| **Missing Frontmatter / Stub / Duplikat** | `0` / `0` / `0` | Sempurna |
| **YAML Schema Warnings (`parse-vault`)** | `0` warning (`86` entri JSON) | Pipeline Vault → JSON bersih |
| **Broken / Forward Wikilinks (`wiki:lint`)** | `84` kemunculan (`26` target unik) | **Prioritas Perbaikan #1** |
| **Broken Links di Folder Parser** | `27` kemunculan (`13` target unik) | Seluruhnya berasal dari `03-Cores/` & *Primordial Weapons* |
| **Lapisan LLM Wiki (`raw/`, `wiki/`)** | `0` raw, `1` synthesis (dokumen ini) | Infrastruktur siap, baru mulai diisi |

---

## 2. Temuan Kritis: 5 Celah Struktural & Kontradiksi Data

### A. Pilar Hilang #1 — Folder `03-Cores/` Kosong Total (`66/84` Broken Links)
- [[Arsitektur Trinity - Core Metal Weapon]] menempatkan **Core** sebagai 1 dari 3 pilar fundamental (`Core × Metal × Form`), dan `scripts/vaultParser.ts` secara eksplisit memindai `03-Cores/Entries/`.
- Faktanya, folder `03-Cores/` **belum ada** sehingga `world_database.json` mengekspor `cores: []` dan `forge-simulator/src/hooks/useWorldDatabase.ts` terpaksa memakai daftar `CANONICAL_CORES` yang di-*hardcode*.
- **23 target wikilink yang putus berasal dari Core**: 12 entri spesifik (`[[Aether Turbine]]`, `[[Kinetic Spring]]`, `[[Dragon Stone]]`, `[[Dual Polarity Core]]`, `[[Gravity Node]]`, `[[Monster Heart]]`, `[[Storm Heart]]`, `[[Anti-Rad Core]]`, `[[Astral Crystal]]`, `[[Magnetic Coil]]`, `[[Void Heart]]`, `[[Wind Crystal]]`) serta 11 kelas Core (`[[Aether Core]]`, `[[Arcane Core]]`, `[[Gravity Core]]`, `[[Kinetic Core]]`, `[[Sanguine Core]]`, `[[Spatial Core]]`, `[[Stabilizer Core]]`, `[[Stellar Core]]`, `[[Temporal Core]]`, `[[Thermal Core]]`, `[[Void Core]]`).

### B. Pilar Hilang #2 — `[[Primordial Weapons - The Unforged]]` (`15` Broken Links)
- Dirujuk `15` kali di lintas dokumen inti ([[01 - Kosmologi & Mitos Penciptaan]], [[02 - Linimasa Sejarah (5 Ages of the Forge)]], [[Sistem Leveling & Spesialisasi Langka]], [[Valkor, The First Smith]], [[00-START-HERE]]), sekaligus menjadi 5 slot terakhir untuk mencapai target **50 Item Kanon** pada [[Ensiklopedia Item Dunia (Canonical Catalog)]] (saat ini aktif `45`: `23` Weapons + `22` Armor/Gear).

### C. Lompatan Penomoran Folder & Bab World Bible
- **Root Vault**: Melompat dari `02-Weapons/` → `04-Armor-and-Gear/` (hilang `03-Cores/`), dan dari `05-Freeform-Sandbox/` → `07-Enchantments-and-Catalysts/` (hilang `06-.../`, kandidat ideal untuk *Primordial Weapons* atau *Workshop Infrastructure T1–T5*).
- **World Bible (`12-World-Bible/`)**: Melompat dari [[05 - Peta Makro, Kota Besar, & Jalur Dagang]] langsung ke [[07 - Kepulauan, Keajaiban Alam, & Samudra Tak Terjamah]] (tidak ada bab `06 - ...`).

### D. Kontradiksi Terminologi, Data Usang, & *Mojibake* UTF-8

> [!warning] Contradiction / Drift yang Ditemukan
> 1. **`Mythic` vs `Mythos`**: [[Konsep Game Engine]] dan [[Sistem Ekonomi & Lokasi Mining]] memakai tier **`Mythic`**, sedangkan [[Ensiklopedia Item Dunia (Canonical Catalog)]], 45 entri item kanon, dan kode simulator memakai **`Mythos`**. Perlu ditetapkan 1 istilah kanon tunggal (`Mythos`).
> 2. **25 vs 28 Logam**: [[00-START-HERE]] dan [[Sistem Ekonomi & Lokasi Mining]] masih menyebut *"25 logam"* dan belum memasukkan 3 logam samudra (`01-Metals/Abyssal-and-Wonders/`: [[Thalassite]], [[Pelagium]], [[Fulgurite-Gold]]) ke tabel lokasi tambang & nilai jual, padahal [[Wiki Logam - Master Index]] dan `01-Metals/` sudah berisi **28 logam**.
> 3. **Kesalahan Rujukan Folder Template**: [[00-START-HERE]] menyebut `Template - Blacksmith NPC` untuk `08-Blacksmiths-and-Guilds/`, padahal 7 profil NPC legendaris aktual berada di `10-World-and-NPCs/Legendary-NPCs/`.
> 4. **Encoding *Mojibake* UTF-8**: Karakter rusak (`â€”`, `â€“`, `Â°C`, `WidmanstÃ¤tten`) muncul pada file seperti [[Fulgurite-Gold]], [[Meteoric Iron]], dan [[Tungsten]] (ikut terbawa ke ringkasan `index.md`).
> 5. **2 Forward Links Konsep**: [[Kreativitas - Siklus Tanpa Henti dari Masalah Menuju Solusi]] menautkan `[[Problem Solving]]` dan `[[Desain & Iterasi]]` yang belum dibuat di `wiki/concepts/`.

### E. Granularitas Parser untuk Katalis & Organik
- Folder `07-Enchantments-and-Catalysts/` (`3` file tabel) dan `11-Organic-Materials/` (`3` file tabel) belum dipecah menjadi entri YAML individual per item, sehingga `world_database.json` hanya mengekspor metadata 3 halaman indeksnya, bukan objek stat individual per Katalis/Rune/Organik.

---

## 3. Matriks Paritas: Desain Obsidian Vault vs Aplikasi `forge-simulator/`

| Sistem di Obsidian Vault | Status di `forge-simulator/` | Catatan Gap & Peluang |
| :--- | :---: | :--- |
| **28 Logam & `forging_level` (1–100)** | **Terimplementasi (100%)** | Dibaca langsung dari `world_database.json` + 28 ikon PNG |
| **4 Rumus Kegagalan Deterministik** | **Terimplementasi (100%)** | `Burn Margin`, `Alloy Rejection`, `QSI`, `Backpressure`, `Tool Degradation`, `Anti-Complexity`, `Kintsugi` |
| **Minigame Tempa 6 Tahap + Game Feel** | **Terimplementasi (95%)** | *Core Soak*, `55ms` *Hit-Stop* & *Streak*, *Hold-to-Quench*, Web Audio Mixer; kurang *interactive Rune Carving* di Step 5 |
| **6 Ras & 308+ Node *The Forge Constellation*** | **Terimplementasi (95%)** | 6 Starting Node, 8 Keystone, 5 Relic Socket beradius, 24 ikon Constellation UI Kit; belum terikat matriks diskriminasi 5 negara |
| **Living Idle Hub (5 Scene + Karakter + UI Kit LoR)** | **Terimplementasi (95%)** | *Home*, *Mining* (*Auto-Mine*), *Smelt* (*Queue*), *Forge*, *Shop* (*Auto-Customer*); 3 sheet opsional di `06_ui_sheets_to_slice/` belum ditaruh |
| **Ekonomi 3-Lapis & *Coin Smelting*** | **Parsial (35%)** | Baru 1 mata uang utama (*Coin* + counter *Mana Stone*); belum ada `CC/SC/GC/PC`, *Coin Smelting* + risiko *Mint Defacement*, & *Barter Tier 3* |
| **Enhancement `+1` s/d `+99` & *Annealing*** | **Parsial (30%)** | Step 6 saat ini fokus *Affinity Stone Enchantment*; kurva `+1–+99`, status *Stressed/Annealing*, *Milestone +25/+50/+75/+99*, & *Synchronization 1-of-1* belum aktif di alur utama |
| **5 Faksi, 7 NPC Legendaris, & *Breakthrough Trials*** | **Parsial (25%)** | 7 NPC sudah ada di `world_database.json`, namun belum tampil sebagai penguji kenaikan Rank (`Lvl 15/35/70/90/100`) atau pemberi reputasi faksi |
| **Infrastruktur Tungku (`T1–T5`) & *Freeform Kitbashing* Penuh** | **Parsial (20%)** | Masih berupa checklist terbuka di [[Flowchart & Core Loop]] (baru ada upgrade Palu & Thermal Training di Merchant) |

---

## 4. Roadmap Rekomendasi Prioritas (Next Actions)

- [x] **Prioritas 1 — Tutup 100% Broken Wikilinks (`03-Cores/` & `Primordial Weapons`)**: Selesai — dibangun [[Wiki Core & Modul Energi - Master Index]] + 12 entri YAML Core di `03-Cores/Entries/` + 11 kelas Core di `03-Cores/Classes/` + [[Primordial Weapons - The Unforged]] (5 artefak puncak `#46`–`#50`), memasok `cores` asli ke `world_database.json`!
- [x] **Prioritas 2 — Pembersihan Data & Konsistensi Vault**: Selesai — `Mythic` → `Mythos` diseragamkan, [[00-START-HERE]], [[Sistem Ekonomi & Lokasi Mining]], [[Arsitektur Trinity - Core Metal Weapon]], [[Ensiklopedia Item Dunia (Canonical Catalog)]], & [[01 - Kosmologi & Mitos Penciptaan]] disinkronkan ke **28 logam** & **50 item kanon**, UTF-8 *mojibake* di seluruh 28 file logam dipulihkan, dan [[Problem Solving]] + [[Desain & Iterasi]] telah dibuat.
- [x] **Prioritas 3 — Lengkapi Bab Hilang (`06`)**: Selesai — [[06 - Infrastruktur Tungku & Arsitektur Bengkel (T1-T5)]] telah dibuat dan dihubungkan dari [[00-START-HERE]], [[05 - Peta Makro, Kota Besar, & Jalur Dagang]], & [[Flowchart & Core Loop]].
- [x] **Prioritas 4 — Upgrade Gameplay Simulator Fase Berikutnya**: Selesai — **Coin Smelting (+ Mint Defacement)** aktif di `SmeltingView.tsx`, **7 Breakthrough Trials (7 NPC Legendaris dari `world_database.json`)** aktif di `QuestsView.tsx`, dan **Tempering `+1–+99` + Annealing + Milestone Evolutions (`+25/+50/+75/+99`) + Synchronization `1-of-1`** aktif di `ResourceEnchantPanel.tsx` & `MarketInventoryView.tsx`!

---

## 5. Cited Wiki Pages
- [[00-START-HERE]]
- [[Arsitektur Trinity - Core Metal Weapon]]
- [[Ensiklopedia Item Dunia (Canonical Catalog)]]
- [[Flowchart & Core Loop]]
- [[Konsep Game Engine]]
- [[Kreativitas - Siklus Tanpa Henti dari Masalah Menuju Solusi]]
- [[Sistem Ekonomi & Lokasi Mining]]
- [[Sistem Enhancement & Tempering (+1 to +99)]]
- [[Sistem Kegagalan Tempa & Kerusakan Material]]
- [[Implementasi - Khor-Vael Forging Simulator (Studio HUD, Gelombang A & B)]]
- [[UI_DESIGN_SYSTEM]]

## Navigation
- [[index|Master Wiki Index]]
- [[log|Wiki Operation Log]]
