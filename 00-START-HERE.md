---
title: "00-START-HERE — Blacksmith & Crafting Game Engine Wiki"
category: "Vault Dashboard"
status: "Active"
tags:
  - dashboard
  - start-here
  - gamedev
  - wiki
---

# ⚒️ Blacksmith & Crafting Game Engine — Vault Dashboard

> [!abstract] Selamat Datang di Pusat Dokumentasi Engine (*Khor-Vael*)
> Obsidian Vault ini adalah basis pengetahuan modular lengkap untuk proyek **Blacksmith & Crafting Game Engine** yang berlatar di alam **Khor-Vael (*The Tempered Realm*)**—menyatukan *World Bible* (Bab 01–09), arsitektur inti, **28 logam** lintas 4 asal, **12 Core & 11 Kelas Energi**, **50 item kanon dunia** (`15` W1 + `30` W2 + `5` Primordial Weapons), armor 3-lapis, sandbox kitbashing, katalis/rune/enchantment, progresi penempa, spesifikasi teknis, ekosistem faksi/NPC, dan material organik.

---

## 🧠 LLM Wiki Command Center (Karpathy 3-Layer System)
Vault ini juga dikonfigurasi sebagai **persistent, compounding LLM Wiki** (Arsitektur 3-Lapis):
- [[index|Master Wiki Index (`index.md`)]] — Katalog lengkap seluruh halaman wiki lintas kategori (dibaca LLM pertama kali saat *Query* & diperbarui setiap *Ingest*)
- [[log|Wiki Operation Log (`log.md`)]] — Kronologi *append-only* seluruh aktivitas `ingest`, `query`, `lint`, dan `update`
- [Raw Sources (`raw/README.md`)](raw/README.md) — Lapisan sumber mentah **immutable** (`articles/`, `papers/`, `notes/`, `assets/`); jatuhkan artikel/paper/catatan di sini lalu minta LLM melakukan *Ingest*
- [Compiled Wiki Layer (`wiki/README.md`)](wiki/README.md) — Halaman terkompilasi (`wiki/sources/`, `wiki/concepts/`, `wiki/entities/`, `wiki/syntheses/`) yang saling terhubung dengan katalog *Khor-Vael*
- [LLM Wiki Schema (`AGENTS.md`)](AGENTS.md) — Skema aturan & alur kerja agen (`CLAUDE.md` mengarah ke sini; skill aktif di `.agents/skills/llm-wiki/SKILL.md`)
- [[Audit Menyeluruh Obsidian Vault & Paritas Engine Khor-Vael]] — Laporan sintesis audit vault, peta kesenjangan lore-ke-engine, & status pembersihan (`wiki/syntheses/`)
- [[Analisis Kritis Gameplay, Simulasi Ekonomi, & Roadmap Fase 4 Khor-Vael]] — Simulasi playthrough kuantitatif, 6 kritik gameplay/ekonomi, & checklist solusi **Fase 4** (`wiki/syntheses/`)
- [[Evaluasi Studio & Peta Pengembangan Khor-Vael (Pasca-Disiplin & Living Hub)]] — **Penilaian Studio Terkini (`8.3/10`)**: audit pasca-implementasi *4 Meja Disiplin*, *Meja Sketsa Home*, *Video MP4*, & *Musik Adaptif*, 5 temuan friksi sistemik, & roadmap 3 Sprint (`wiki/syntheses/`)
- [[Benchmark Review Game Blacksmithing & Pelajaran Desain untuk Khor-Vael]] — Riset ulasan pemain 9 game *blacksmithing* (*Bladesong*, *KCD2*, *Vintage Story*, *Jacksmith*, *Blacksmith Master*, *Weapon Shop Fantasy*, *Potion Craft*, *Recettear/Moonlighter*) & 7 mekanik adopsi (`wiki/syntheses/`)
- [[Riset Desain dan Pasar Game Blacksmith Kustomisasi Senjata]] — Ringkasan riset Google Docs (data pasar Steam Des 2026, psikologi *IKEA Effect*, audit *Khor-Vael*) & **Pemilahan 3 Zona (*Hijau/Kuning/Merah*)** (`wiki/sources/`)

---

## 0. Pengenalan Dunia *Khor-Vael* — World Bible (`12-World-Bible/`)
Mulai dari sini untuk memahami mitologi, sejarah, geografi, dan tatanan sosial yang menyatukan seluruh sistem game engine:
- [[01 - Kosmologi & Mitos Penciptaan]] — Valkor (*The First Smith*), 5 [[Primordial Weapons - The Unforged]], asal 3 strata logam, *The Akashic Anvil* (`1-of-1`), & *The Forge Constellation* di langit malam
- [[02 - Linimasa Sejarah (5 Ages of the Forge)]] — Diagram Mermaid `timeline` 5 Era dari *The Unforged Age* hingga *Age of Fractured Skies*
- [[03 - Atlas Geografi & Ekosistem Bioma]] — 6 Wilayah Utama *Khor-Vael* yang menghubungkan Faksi, Logam, Material Organik, & *World Events*
- [[04 - Hukum Sosial, Ekonomi, & Moralitas Tabu]] — Stratifikasi Ekonomi 3-Lapis, hukum *The Flesh Edict*, & rantai pasok antar-faksi via *NPC Orders*
- [[05 - Peta Makro, Kota Besar, & Jalur Dagang]] — Topologi benua, 5 kota besar faksi, jalur rel baja, sungai mana, & rute pelayaran kepulauan
- [[06 - Infrastruktur Tungku & Arsitektur Bengkel (T1-T5)]] — 5 tingkatan fasilitas bengkel (*Charcoal Hearth* `T1` → *Singularity Anvil* `T5`), 4 stasiun *Living Hub*, & lokasi tempa liar *Natural Wonders*
- [[07 - Kepulauan, Keajaiban Alam, & Samudra Tak Terjamah]] — 3 Gugusan Kepulauan, 5 *Natural Wonders* (lokasi tempa liar), *The Uncharted Shroud*, & 3 logam super langka ([[Thalassite]], [[Pelagium]], [[Fulgurite-Gold]])
- [[08 - Ras, Fisiologi Tempa, & Politik Spesies]] — 6 Ras Utama & 6 titik *Starting Node* Konstelasi, fisiologi tempa, matriks diskriminasi 5 negara, & jalur evolusi *Trans-Racial*
- [[09 - Tokoh Legendaris & Dewa Tempa]] — 6 Penempa Legendaris perwakilan ras (*Borin*, *Magnar*, *Lyraen*, *Unit-00*, *Nerissa*, *Vaelen*), **[[Valkor, The First Smith]]**, & peta konflik politik dunia *(Penutup Bab World Bible)*

---

## 1. Dokumen Inti (`00-Core/`)
- [[Kreativitas - Siklus Tanpa Henti dari Masalah Menuju Solusi]] — **Filosofi Dasar Kreativitas Engine**: siklus tanpa henti dari *gesekan/masalah* → *iterasi* → *solusi kontekstual* → *batas zaman & masalah baru*
- [[Konsep Game Engine]] — Visi utama, modularitas, afinitas 4 strata elemen, Rarity, Upgrade `+1` s/d `+99`, & **Hukum Tunggal (1-of-1)**
- [[Arsitektur Trinity - Core Metal Weapon]] — Hubungan fundamental `Core × Metal × Form`
- [[Flowchart & Core Loop]] — Diagram Mermaid 5 fase gameplay & alur keputusan metalurgi
- [[Sistem Kompleksitas Metalurgi]] — 4 parameter (`Thermal Tier T1–T5`, `Mana Conductivity E–EX`, `Elemental Polarity`, `Structural Volatility`) & hasil alloy
- [[Sistem Kegagalan Tempa & Kerusakan Material]] — Kerusakan logam (*Slag*, *Hairline Fracture*, *Weak Spot*, *Unstable Scrap*), material non-logam & *Core Fracture*, *Tool Degradation*, cedera penempa, & *Salvage/Kintsugi*
- [[Sistem Enhancement & Tempering (+1 to +99)]] — 4 Fase Enhancement, 4 tingkat kegagalan (*Annealing* / *Kintsugi*), *Milestone Evolution* (`+25/+50/+75/+99`), & *Synchronization (`0–100%`)* untuk `1-of-1`
- [[Sistem Disiplin Finishing & Meja Spesialis]] — Arsitektur *Forked Post-Forge* anti-mainstream: **4 Meja Disiplin Terpisah** (*Differential Tempering Hamon*, *Rune Carving & Runeword Circuit*, *Organic Ergonomics & Hazard Insulation*, *Core Calibration*) yang terkunci berdasarkan Ras/Build + *Multi-Smith Relay Forging*
- [[Sistem Ekonomi & Lokasi Mining]] — Ekonomi 3-lapis (`Coin` + *Coin Smelting*, `Mana Stone`, `Barter/Renown/Kontrak`) & peta tambang **28 logam**
- [[Wiki Logam - Master Index]] — Tabel indeks master seluruh **28 Logam** (`13 Terrestrial`, `5 Meteoric`, `7 Extraterrestrial`, `3 Abyssal & Wonders`: [[Thalassite]], [[Pelagium]], [[Fulgurite-Gold]])
- [[Ensiklopedia Item Dunia (Canonical Catalog)]] — Registri lengkap **50 Item Kanon Aktif** (`15` Gelombang 1 + `30` Gelombang 2 + `5` [[Primordial Weapons - The Unforged]])

---

## 2. Katalog Peralatan & Material (`01`–`06`)
- **Logam (`01-Metals/`)**: Telusuri lewat [[Wiki Logam - Master Index]] (subfolder `Terrestrial/`, `Meteoric/`, `Extraterrestrial/`, `Abyssal-and-Wonders/`)
- **Senjata Kanon (`02-Weapons/Entries/`)**: 23 entri senjata individual terindeks pada [[Ensiklopedia Item Dunia (Canonical Catalog)]]
- **Core & Modul Energi (`03-Cores/`)**:
  - [[Wiki Core & Modul Energi - Master Index]] — Pilar energi *Arsitektur Trinity*, rumus *Resonance Backpressure*, katalog **12 Core Kanon** (`03-Cores/Entries/`), & **11 Kelas Core Arketipe** (`03-Cores/Classes/`)
- **Armor, Shields, Relics, Traps & Tools (`04-Armor-and-Gear/`)**:
  - [[Wiki Armor & Gear - Master Index]] — Sistem Armor Modular 3 Lapisan, katalog 15 blueprint, & matriks kesiapan tambang
  - 22 entri gear kanon individual di `04-Armor-and-Gear/Entries/`
- **Primordial Weapons (`06-Primordial-Weapons/`)**:
  - [[Primordial Weapons - The Unforged]] — Registri puncak **5 Senjata Primordial** (`1-of-1`, `0%` Kitbashing, slot kanon `#46`–`#50`) ciptaan [[Valkor, The First Smith]]

---

## 3. Kreativitas Bebas & Penyeimbang (`05-Freeform-Sandbox/`)
- [[Sistem Kitbashing & Kreativitas Bebas]] — 3 Lapisan Rakit Bebas & 6 kategori gear non-konvensional
- [[Library Sifat & Perilaku (Trait Matrix)]] — Katalog sifat *Reactive*, *Sentient/Living*, & *Conceptual Rule-Breaking*
- [[Hukum Keterbatasan & Kemustahilan]] — *Kurva Kebebasan Terbalik* & 4 Hukum Kemustahilan penyeimbang sandbox

---

## 4. Katalis, Rune & Enchantment (`07-Enchantments-and-Catalysts/`)
- [[Wiki Katalis & Media Pendingin]] — Katalog 8 Katalis *Flux* & *Quench* (`Pine-Resin Oil` hingga `Primordial Ash`)
- [[Wiki Rune & Ukiran]] — Katalog 10 Rune ukiran (`Vael` hingga `Kronos`), aturan *Mana Conductivity*, & pengecualian [[Voidsteel]]
- [[Wiki Enchantment & Soul-Infusion]] — Katalog 7 *Enchantment & Soul-Infusion* (`Vanguard's Fortitude` hingga `Conceptual Severance`) beserta trade-off hukum

---

## 5. Para Penempa & Serikat (`08-Blacksmiths-and-Guilds/`)
- [[Hierarki & Spesialisasi Penempa]] — 6 Peringkat Penempa (*Apprentice* s/d *Forge-Ascendant*), 5 Cabang Spesialisasi, & mekanik kolaborasi *Multi-Smith Relay Forging*
- [[Sistem Leveling & Spesialisasi Langka]] — Progresi Level `1–100`, 3 Sumber XP (*Precision*, *Failure Insight*, *Battle-Tested*), *Breakthrough Trial*, & 4 Spesialisasi Ultra-Langka (*Calamity-Tamer*, *Defect-Alchemist*, *Ego-Whisperer*, *Star-Splicer*)
- [[The Forge Constellation (Passive Web)]] — Peta skill pasif radial 100 poin bergaya *Path of Exile* (5 sektor hibrida, *Relic Sockets*, & 4 *Keystone* pengubah hukum alam)

---

## 6. Spesifikasi Teknis & Blueprint Aplikasi (`09-Tech-Specs/`)
- [[Architecture - Khor-Vael Godot 4.8 Engine (Master Blueprint)]] — Peta arsitektur studio *One-Man Team* & *LLM Wiki* untuk `khor-vael-godot/` (6 Autoload, 7 Room HUD, *The Forge Constellation* radial interaktif, 6 Ras, 5 Faksi, 5 World Events, *Trinity Forging*, & panggung 2D+3D Blender)
- [[Implementasi - Khor-Vael Forging Simulator (Studio HUD, Gelombang A & B)]] — Dokumentasi implementasi aktif aplikasi web simulator (`Locked 100vh HUD`, 8 Kontrak NPC, *Core Soak*, `55ms` *Hit-Stop* & *Streak*, *Procedural Audio Mixer*, Auto-Save `localStorage`, *Auto Level-Up*, *Armory Vault & Codex*, & 6 siklus *World Events*)
- [[Blueprint - The Forge Constellation App]] — Tech spec implementasi React + TypeScript + HTML5 Canvas (300+ node polar, BFS shortest-path, orphan check, 8 Keystone lengkap, `SkillNode` interface, & checklist UI)
- [[Blueprint - Metallurgy Math & Vault Parser]] — Kurva balancing upgrade `+1–+99` (Aturan Emas Tier), rumus *Anomaly Forging* & pengecualian *Kintsugi*, serta spesifikasi pipeline `vaultParser.ts` → `world_database.json`
- [[Blueprint - Layered Weapon Renderer & Akashic Manifestation (AI Portrait)]] — Arsitektur visual hibrida 2-lapis (*Procedural 4-Layer 2D `0ms`* + *On-Demand AI True-Form Portrait* khusus *High-Tier* dengan *Collector Resale `×2.2–×5.0`* & guardrail Anti-P2W)

---

## 7. Ekosistem Dunia, Faksi & NPC (`10-World-and-NPCs/`)
- [[Sistem NPC Customer & Order Bengkel]] — 3 tipe pesanan berbasis masalah (*Standard Commission*, *Expedition Contract*, *Sovereign Request*) & *Living Feedback Loop*
- [[Faksi & Wilayah Dunia]] — 5 Faksi utama (*Ironbound Guild*, *Crater Scavengers*, *Leyline Conclave*, *Sovereign Courts*, *Astral Wardens*), wilayah tambang, & benefit reputasi
- [[Siklus Dunia & World Events]] — 5 World Events dinamis (*Meteor Shower*, *Total Eclipse*, *Leyline Surge*, *Calamity Drift*, *Dimensional Fracture*) & dampaknya pada pasar/Anomaly
- **NPC Penempa Legendaris (`10-World-and-NPCs/Legendary-NPCs/`)**: 7 profil individual ([[Borin Anvil-Heart Kael]], [[Magnar Iron-Lung]], [[Lyraen of the Spire]], [[Unit-00 The Clockwork Heretic]], [[Nerissa of the Atoll]], [[Vaelen The Fractured Null]], [[Valkor, The First Smith]]) terindeks pada [[09 - Tokoh Legendaris & Dewa Tempa]]

---

## 8. Material Non-Logam & Organik (`11-Organic-Materials/`)
- [[Wiki Flora & Kayu Fantasi]] — 5 material tumbuhan (*Ironwood*, *Ember-Bark*, *Ley-Silk Vine*, *Frost-Willow*, *World-Tree Heartwood*) untuk gagang, busur, & bahan bakar tungku
- [[Wiki Fauna & Bagian Monster]] — 6 material makhluk (*Dire-Boar Leather*, *Giant Spider-Silk*, *Wyvern Sinew*, *Basalt-Turtle Carapace*, *Ancient Dragonbone*, *Abyssal Leviathan-Scale*)
- [[Wiki Material Manusia & Tabu]] — 4 material *Soul-Link* & kebangkitan *Ego* (*Craftsman's Blood*, *Saint's/Mage's Hair*, *Hero's Marrow-Ash*, *Condensed Soul-Shard*) beserta legalitas faksi

---

## 9. Templates (`Templates/`)
- [[Template - Metal Entry]] — Menambah logam baru ke `01-Metals/`
- [[Template - Core Entry]] — Menambah modul Core energi baru ke `03-Cores/Entries/`
- [[Template - Gear Blueprint]] — Menambah blueprint armor/shield/tool ke `04-Armor-and-Gear/`
- [[Template - Custom Creation]] — Mencatat ide bebas *Freeform Kitbashing*
- [[Template - Enchantment or Catalyst]] — Menambah *Flux*, *Quench*, *Rune*, atau *Enchantment* baru
- [[Template - Blacksmith NPC]] — Membuat profil karakter NPC pandai besi legendaris di `10-World-and-NPCs/Legendary-NPCs/`
- [[Template - NPC Order]] — Membuat skenario pesanan pelanggan NPC berbasis masalah di `10-World-and-NPCs/`
- [[Template - Organic Material]] — Menambah material organik *Flora*, *Fauna*, atau *Human-Taboo* ke `11-Organic-Materials/`
- [[Template - Source Summary]] — Ringkasan terkompilasi dari sumber mentah `raw/` ke `wiki/sources/`
- [[Template - Concept Page]] — Halaman konsep & teori lintas topik ke `wiki/concepts/`
- [[Template - Entity Page]] — Halaman entitas umum/referensi eksternal ke `wiki/entities/`
- [[Template - Synthesis Report]] — Menyimpan hasil *Query*, perbandingan, & audit *Lint* ke `wiki/syntheses/`
