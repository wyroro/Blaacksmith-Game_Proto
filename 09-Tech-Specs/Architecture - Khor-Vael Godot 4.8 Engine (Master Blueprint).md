---
title: "Architecture - Khor-Vael Godot 4.8 Engine (Master Blueprint)"
type: "tech-spec"
category: "Technical Specifications"
status: "Active"
created: "2026-12-15"
updated: "2026-12-15"
sources:
  - "00-Core/Konsep Game Engine.md"
  - "00-Core/Arsitektur Trinity - Core Metal Weapon.md"
  - "00-Core/Sistem Kompleksitas Metalurgi.md"
  - "00-Core/Sistem Kegagalan Tempa & Kerusakan Material.md"
  - "00-Core/Sistem Enhancement & Tempering (+1 to +99).md"
  - "05-Freeform-Sandbox/Hukum Keterbatasan & Kemustahilan.md"
  - "08-Blacksmiths-and-Guilds/The Forge Constellation (Passive Web).md"
  - "10-World-and-NPCs/Sistem NPC Customer & Order Bengkel.md"
  - "10-World-and-NPCs/Siklus Dunia & World Events.md"
  - "12-World-Bible/06 - Infrastruktur Tungku & Arsitektur Bengkel (T1-T5).md"
  - "12-World-Bible/08 - Ras, Fisiologi Tempa, & Politik Spesies.md"
tags:
  - gamedev
  - godot
  - architecture
  - llm-wiki
  - tech-spec
  - blueprint
---

# Architecture — Khor-Vael Godot 4.8 Engine (Master Blueprint)

> [!abstract] Single Source of Truth (LLM Wiki × Godot 4.8)
> Dokumen ini berfungsi sebagai **peta kognitif dan arsitektur studio** bagi agen LLM maupun developer manusia yang mengerjakan `khor-vael-godot/` (Godot 4.8 Vulkan Forward+ & Blender 4.5). Seluruh sistem di Godot terhubung langsung ke 152 catatan kanon di Obsidian Vault (`00-Core/` s/d `12-World-Bible/`).

---

## 1. Peta Koneksi Vault → Godot 4.8 (Knowledge Graph)

```mermaid
flowchart TB
    subgraph VAULT["Obsidian Vault (152 Pages — Source of Truth)"]
        V0["00-Core: Trinity, Math, Failure, Enhancement, Economy"]
        V1["01-Metals (28) + 03-Cores (12) + 02/04 Items (45)"]
        V5["05-Freeform-Sandbox: Inverse Freedom & Impossibility Laws"]
        V7["07-Enchantments: 8 Catalysts, 10 Runes, 7 Infusions"]
        V8["08-Blacksmiths: 6 Ranks, Level 1-100, Forge Constellation"]
        V10["10-World-and-NPCs: Orders, 5 Factions, 5 World Events, 7 NPCs"]
        V11["11-Organic-Materials: Flora, Fauna, Human/Taboo"]
        V12["12-World-Bible: 6 Races, Workshop T1-T5, Akashic 1-of-1"]
    end

    subgraph SYNC["Data Pipeline"]
        PARSER["scripts/vaultParser.ts -> engine-data/world_database.json"]
        SYNCG["scripts/syncGodot.ts -> khor-vael-godot/data/ & assets/"]
        BLENDER["blender-pipeline/build_khorvael_assets.py -> 10 Stylized .glb"]
    end

    subgraph AUTOLOADS["Godot 4.8 Autoloads (Core Simulation Layer)"]
        WDB["WorldDatabase (28 Metals, 12 Cores, 6 Races, 5 Factions, 5 Events, Catalysts, Runes, Organics)"]
        CONST["ConstellationEngine (Radial Web, 6 Race Gates, 8 Keystones, BFS Path & Stat Aggregator)"]
        MATH["MetallurgyMath (Deterministic Laws: QSI, AIS, Backpressure, Void Withering, Asymmetry, +1..+99)"]
        WDIR["WorldDirector (Dynamic World Events, Faction Renown, Problem-Driven NPC Orders, 1-of-1 Ledger)"]
        GSTATE["GameState (Save/Load v2, Race Physiology, Workshop T1-T5, Battle-Tested XP, Inventory)"]
        AUDIO["ForgeAudio (Procedural PCM: Anvil Clang, Bellows, Quench Hiss, Chime)"]
    end

    subgraph PRESENTATION["Godot 4.8 UI & 2D+3D Presentation Layer"]
        THEME["scripts/ui/ui_theme.gd (Legends of Runeterra Obsidian & Gold Primitives)"]
        HUB["scripts/main_forge_hub.gd (Locked 100vh HUD — 7 Integrated Rooms)"]
        STAGE3D["scripts/forge_stage_3d.gd (2D Painted Backdrop + 3D Blender Anvil/Tongs/Morph/Hammer)"]
        CUI["scripts/ui/constellation_canvas.gd (Interactive Pan/Zoom Radial Skill Web)"]
        RACEUI["scripts/ui/race_select_overlay.gd (6 Races Physiology & Geopolitical Matrix)"]
    end

    V1 --> PARSER --> SYNCG --> WDB
    V0 & V5 & V7 & V11 --> MATH
    V8 & V12 --> CONST
    V10 & V12 --> WDIR
    WDB & CONST & MATH & WDIR --> GSTATE
    BLENDER --> STAGE3D
    THEME & STAGE3D & CUI & RACEUI --> HUB
    GSTATE & AUDIO --> HUB
```

---

## 2. Matriks Keterhubungan Catatan Obsidian ke Kode Godot

| Folder / Catatan Obsidian | Sistem Mekanik di Godot 4.8 | File Implementasi |
| :--- | :--- | :--- |
| [[Konsep Game Engine]] & [[Arsitektur Trinity - Core Metal Weapon]] | Siklus penuh **Primary Metal + Secondary Alloy + Core + Organic + Flux + Rune** & Hukum **1-of-1 Akashic Anvil** | `world_database.gd`, `metallurgy_math.gd`, `world_director.gd` |
| [[Sistem Kompleksitas Metalurgi]] & [[Sistem Kegagalan Tempa & Kerusakan Material]] | Rumus 100% deterministik: **Burn Margin**, **Alloy Polarity / AIS**, **Quench Shock Index (QSI)**, **Core Backpressure**, **Organic Heat Tolerance**, **Void Withering**, **Tool Wear**, & **Anti-Complexity** | `metallurgy_math.gd` |
| [[Hukum Keterbatasan & Kemustahilan]] & [[Sistem Kitbashing & Kreativitas Bebas]] | **Inverse Freedom Curve** (T1–T2 bebas, T4+ Anti-Complexity kecuali *Clockwork Heresy*), **Point of No Return** (Reheat terkunci), **Finality Lock** (Godly/Cosmic) | `metallurgy_math.gd`, `main_forge_hub.gd` |
| [[Sistem Enhancement & Tempering (+1 to +99)]] | 4 Fase Tempering (+1–+99), **Milestone Evolution** (+25/+50/+75/+99), **Metal Fatigue / Annealing**, gerbang **Battle-Tested XP** di +91–+99, & **Synchronization 0–100%** untuk 1-of-1 | `metallurgy_math.gd`, `game_state.gd` |
| [[Wiki Katalis & Media Pendingin]], [[Wiki Rune & Ukiran]], [[Wiki Enchantment & Soul-Infusion]] | 8 Flux/Quench Katalis (*Pine-Resin Oil*, *Cryo-Brine*, *Void Flux*, *Philosopher's Dust*, *Primordial Ash*, dll.) & 10 Rune (*Vael*–*Kronos*) dengan aturan *Mana Conductivity* & pengecualian [[Voidsteel]] | `world_database.gd`, `metallurgy_math.gd` |
| [[Wiki Flora & Kayu Fantasi]], [[Wiki Fauna & Bagian Monster]], [[Wiki Material Manusia & Tabu]] | 12 Material Organik & Tabu (termasuk *Ley-Silk Vine* Void Withering, *Ancient Dragonbone*, *Craftsman's Blood*, *Condensed Soul-Shard*) + sanksi **The Flesh Edict** | `world_database.gd`, `metallurgy_math.gd`, `world_director.gd` |
| [[08 - Ras, Fisiologi Tempa, & Politik Spesies]] | 6 Ras playable (*Manusia*, *Ferrok-Kin*, *Aethel-Born*, *Kineti-Construct*, *Pelagian*, *Star-Scarred*) lengkap dengan **Starting Node Konstelasi**, pasif fisiologis, Hard Trade-Off, & sikap politik 5 negara | `world_database.gd`, `race_select_overlay.gd`, `constellation_engine.gd` |
| [[The Forge Constellation (Passive Web)]] & [[Blueprint - The Forge Constellation App]] | Peta radial interaktif (Pan/Zoom, 5 Sektor, 3 Highway Rings, 6 Race Gates, **8 Keystones**, BFS pathfinding, orphan-node check) dengan 1 Forge Point per Level | `constellation_engine.gd`, `constellation_canvas.gd` |
| [[06 - Infrastruktur Tungku & Arsitektur Bengkel (T1-T5)]] | Progresi bengkel 5 tingkat (*Charcoal Hearth T1* → *Singularity Cradle T5*) yang secara nyata membatasi `max_furnace_tier` & membuka slot katalis | `world_database.gd`, `game_state.gd`, `main_forge_hub.gd` |
| [[Sistem NPC Customer & Order Bengkel]], [[Faksi & Wilayah Dunia]], [[Siklus Dunia & World Events]] | Pesanan NPC berbasis **masalah taktis** (*Standard*, *Expedition*, *Sovereign*), **Living Feedback Loop** (Battle-Tested XP + risiko kegagalan), 5 Faksi (Renown & rivalitas), & 5 World Events bergulir tiap hari | `world_director.gd`, `main_forge_hub.gd` |
| [[09 - Tokoh Legendaris & Dewa Tempa]] & `10-World-and-NPCs/Legendary-NPCs/` | 7 Breakthrough Trials (Borin, Magnar, Lyraen, Unit-00, Nerissa, Vaelen, Valkor) dengan syarat tempa kontekstual & bonus permanen | `world_database.gd`, `game_state.gd`, `main_forge_hub.gd` |
| [[Kreativitas - Siklus Tanpa Henti dari Masalah Menuju Solusi]] | Filosofi inti loop: setiap pesanan NPC, World Event, dan batasan ras memunculkan *masalah baru* yang hanya bisa dijawab oleh kombinasi material baru | `world_director.gd` |
| [[Analisis Kritis Gameplay, Simulasi Ekonomi, & Roadmap Fase 4 Khor-Vael]] & [[Benchmark Review Game Blacksmithing & Pelajaran Desain untuk Khor-Vael]] | **Material Physics Asymmetry** (Cut/Blunt/Pierce), **3-Technique Anvil** (Heavy/Precision/Fold), **Mouse-Tracked 3D Hammer** di atas **2D Painted Backdrop**, & **Coin Smelting** dengan Mint Defacement | `forge_stage_3d.gd`, `metallurgy_math.gd`, `main_forge_hub.gd` |

---

## 3. Autoload Order & Kontrak Signal (`project.godot`)

Urutan registrasi Autoload WAJIB dipertahankan agar dependensi inisialisasi deterministik:
1. `WorldDatabase` — memuat `res://data/world_database.json` + katalog terstruktur (Races, Factions, Events, Catalysts, Runes, Organics, Workshop Tiers, Forms).
2. `ConstellationEngine` — membangun graf radial 60+ node, 6 Race Gates, & 8 Keystones; menghitung agregat bonus pasif (`get_modifiers()`).
3. `MetallurgyMath` — pure deterministic functions (tidak menyimpan mutable player state; menerima snapshot konteks ras, konstelasi, event, bengkel, & material).
4. `WorldDirector` — mengelola siklus Hari, 5 World Events aktif, reputasi 5 Faksi, antrean NPC Orders berbasis masalah, & Akashic 1-of-1 Ledger.
5. `GameState` — state terpusat pemain & persistensi `user://khorvael_godot_save_v2.json`.
6. `ForgeAudio` — sintetis SFX 16-bit PCM (otomatis nonaktif pada `--headless`).

### Kontrak Signal Utama
- `GameState.state_changed` → memicu refresh HUD & panel kanan/kiri.
- `GameState.notification_emitted(text, tone)` → menampilkan toast bergaya Runeterra di sudut bawah.
- `GameState.item_forged(item)` → memperbarui Akashic Ledger (jika 1-of-1) & menandai progres NPC Orders.
- `ConstellationEngine.constellation_changed` → memperbarui modifier pasif, *Keystone pills*, & kanvas radial.
- `WorldDirector.world_changed` → memperbarui banner World Event, harga pasar, & daftar NPC Orders.

---

## 4. Aturan Teknis Godot 4.8 (Wajib bagi Agen LLM)

1. **Strict GDScript Typing**: Jangan pernah menulis `var x := dict.get(...)` karena `Dictionary.get()` mengembalikan `Variant` (dianggap error/warning keras pada Godot 4.8). Selalu tuliskan tipe eksplisit: `var x: int = int(dict.get(...))`.
2. **Verifikasi Headless Wajib**: Jalankan `& "C:\Users\ROG\Downloads\Godot_v4.8-stable_win64.exe\Godot_v4.8-stable_win64_console.exe" --headless --path "d:\Blacksmith-Engine-Wiki\khor-vael-godot" "res://scenes/VerifyHeadless.tscn"` setiap selesai refactor dan pastikan `exit code 0` tanpa error/warning.
3. **Peluncuran Jendela Live di Windows**: Gunakan `Godot_v4.8-stable_win64_console.exe` dengan `IsDaemon: true` agar jendela Vulkan Forward+ tetap hidup.
4. **Sinkronisasi Vault**: Setelah menambah/mengubah file di `01-Metals/` s/d `11-Organic-Materials/`, jalankan `npm run parse-vault` lalu `npm run sync-godot`.

---

## Navigasi Terkait
- [[Blueprint - Metallurgy Math & Vault Parser]]
- [[Blueprint - The Forge Constellation App]]
- [[Blueprint - Layered Weapon Renderer & Akashic Manifestation (AI Portrait)]]
- [[00-START-HERE]] | [[index]] | [[log]]
