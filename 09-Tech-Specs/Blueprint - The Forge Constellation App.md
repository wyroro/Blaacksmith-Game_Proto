---
title: "Blueprint - The Forge Constellation App"
status: "Implemented"
tags:
  - gamedev
  - tech-spec
  - skill-tree
  - blueprint
---

# Blueprint Teknis — The Forge Constellation App

> [!success] Status: Terimplementasi & Tersambung ke Forge Simulator!
> Seluruh spesifikasi di bawah ini telah diimplementasikan secara nyata pada `forge-simulator/src/components/constellation/ConstellationModal.tsx`, `src/data/treeGenerator.ts` (**300+ node polar**), dan `src/utils/graphEngine.ts`, serta tersambung langsung ke mesin tempa (`metallurgyMath.ts`, `difficultyMath.ts`, `saveState.ts`). Lihat dokumentasi integrasi lengkap pada [[Implementasi - Khor-Vael Forging Simulator (Studio HUD, Gelombang A & B)]].

---

## 1. Konsep Teknis & Arsitektur Inti

| Komponen Arsitektur | Pilihan Teknologi / Algoritma | Alasan Teknis |
| :--- | :--- | :--- |
| **Rendering Engine** | **HTML5 Canvas (`2D Context`)** + `requestAnimationFrame` | Merender **300+ node**, ratusan jalur (*edges*), grid radial, efek *glow* emas/elemen, animasi denyut pencarian, serta *pan & zoom* mulus pada **60fps** tanpa membebani DOM/SVG *layout reflow* |
| **Layout Generator** | **Procedural Polar-Coordinate Generator** (`radius`, `angle`) | Posisi seluruh node dihitung secara deterministik dari pusat `(0, 0)` dengan konversi $x = r \cdot \cos(\theta)$ dan $y = r \cdot \sin(\theta)$ — menjamin simetri 5 sektor, jarak bebas tumpang-tindih, dan kemudahan menambah klaster baru |
| **Path Preview Engine** | **BFS Shortest-Path** (*Breadth-First Search*) | Saat pengguna mengarahkan kursor (*hover*) ke node yang belum aktif, BFS mencari jalur terpendek dari himpunan node aktif terdekat secara instan (`O(V + E)`) untuk menampilkan *path preview* dan menghitung biaya *Forge Points* |
| **Refund Validation** | **Connected-Component Check** (*Orphan-Node Prevention*) | Saat pengguna klik kanan (*refund*) sebuah node, engine menjalankan traversal BFS/DFS dari `Apprentice Hearth` tanpa menyertakan node target. Refund **ditolak** jika ada node aktif lain yang menjadi terputus (*orphan*) dari pusat |
| **Theme & Visual Direction** | **Dark Fantasy / Obsidian** (`#090b10`) | Kontras tinggi antara jalur tidak aktif (abu obsidian redup), jalur aktif (glow emas & warna elemen sektor), dan radius *Relic Socket* tembus cahaya |

---

## 2. Peta 5 Sektor Radial & Tema Warna

Setiap sektor menempati bentang sudut **`72°`** (`360° / 5`) melingkari pusat **Apprentice Hearth**, dengan kode warna visual dan fokus mekanik dari [[Hierarki & Spesialisasi Penempa]]:

| Sektor Radial | Sudut Pusat ($\theta$) | Spesialisasi Utama | Tema Warna & Kode Hex | Fokus Stat Utama |
| :--- | :---: | :--- | :--- | :--- |
| **Utara** | `-90°` | **Runesmith & Soul-Binder** | **Biru / Cyan** (`#38bdf8` / `#0284c7`) | *Mana Conductivity*, *Rune Slots* ([[Wiki Rune & Ukiran]]), *Ego Control* ([[Wiki Enchantment & Soul-Infusion]]) |
| **Timur Laut** | `-18°` | **Void-Handler & Relic-Restorer** | **Ungu / Void** (`#a855f7` / `#7e22ce`) | *Anti-Magic*, *Space / Time Stability*, *Conceptual Seal*, restorasi [[Primordial Weapons - The Unforged]] |
| **Tenggara** | `+54°` | **Pyro-Metallurgist** | **Oranye / Merah** (`#f97316` / `#dc2626`) | *Thermal Control `T1–T5`*, *Anomaly Chance*, efisiensi *Flux & Quench* ([[Wiki Katalis & Media Pendingin]]) |
| **Barat Daya** | `+126°` | **Armorsmith & Hazard-Tailor** | **Hijau / Emerald** (`#10b981` / `#059669`) | *Durability Bonus*, *Weight Reduction*, *Hazard Resist* ([[Wiki Armor & Gear - Master Index]]) |
| **Barat Laut** | `+198°` | **Kinetic Artificer** | **Kuning / Emas** (`#eab308` / `#ca8a04`) | *Kitbashing Complexity* ([[Sistem Kitbashing & Kreativitas Bebas]]), *Mechanism Precision*, *Crit* |

---

## 3. Struktur Node, Highway Rings, Relic Sockets & Keystones

Target kapasitas peta adalah **300–380+ node** dengan hierarki topologi berikut:

### A. Enam Titik Awal Berbasis Ras (*6 Starting Nodes*) & 3 Cincin Penghubung (*Highway Rings*)
Mengacu pada [[08 - Ras, Fisiologi Tempa, & Politik Spesies]], pemilihan ras saat pembuatan karakter menentukan **1 dari 6 *Starting Node*** berbeda di peta konstelasi (otomatis aktif dengan biaya `0` poin):

| Ras Pemain | Starting Node | Posisi di Peta Radial | Keunggulan Jalur Awal |
| :--- | :--- | :---: | :--- |
| **Manusia** *(The Tempered)* | `start_center` — **Apprentice Hearth** | Pusat (`r = 0`) | Akses seimbang ke 5 sektor hibrida via 5 *Primary Spokes* |
| **Aethel-Born** *(The Ley-Veined)* | `start_north` — **Gate of the Loom** | Gerbang Utara (`-90°`, *Inner Ring*) | Langsung mengakses klaster *Runesmith & Soul-Binder* |
| **Star-Scarred** *(The Fractured)* | `start_northeast` — **Gate of the Hollow** | Gerbang Timur Laut (`-18°`, *Inner Ring*) | Langsung mengakses klaster *Void-Handler & Relic-Restorer* |
| **Ferrok-Kin** *(The Iron-Lunged)* | `start_southeast` — **Gate of the Crucible** | Gerbang Tenggara (`+54°`, *Inner Ring*) | Langsung mengakses klaster *Pyro-Metallurgist* |
| **Pelagians** *(The Tide-Forged)* | `start_southwest` — **Gate of the Aegis** | Gerbang Barat Daya (`+126°`, *Inner Ring*) | Langsung mengakses klaster *Armorsmith & Hazard-Tailor* |
| **Kineti-Constructs** *(The Self-Forged)* | `start_northwest` — **Gate of the Pendulum** | Gerbang Barat Laut (`+198°`, *Inner Ring*) | Langsung mengakses klaster *Kinetic Artificer* |

- **Validasi Graf Multi-Start**: Algoritma *BFS Shortest-Path* dan *Orphan-Node Validation* saat klik-kanan *refund* selalu menjadikan `activeStartNodeId` milik ras terpilih (bukan hanya pusat) sebagai **root node** komponen terhubung!
- **3 Cincin Penghubung (*Hybrid Highway Rings*)**:
  1. **Inner Highway Ring (`r ≈ 220`)**: Menghubungkan ke-5 *Gate Starting Nodes* ras spesialis dan pusat `Apprentice Hearth` untuk transisi lintas sektor awal.
  2. **Mid Highway Ring (`r ≈ 490`)**: Jalur utama lintas sektor dengan jembatan menuju **5 Relic Sockets** dan percabangan *Notable Wheels*.
  3. **Outer Highway Ring (`r ≈ 780`)**: Jalur berbiaya tinggi di tepi luar yang menghubungkan klaster `Mythos` serta titik cabang menuju **8 Keystone Nodes**.

### B. Klaster Melingkar (*Notable Wheels*)
- Setiap sektor memiliki **`3–4` Notable Wheels** (klaster berbentuk cincin/busur kecil yang bercabang dua dari jalur utama dan bertemu pada satu puncak **Notable Node** berukuran lebih besar).
- Memungkinkan pemain memilih sisi atas/bawah klaster sesuai fokus stat (*mis. sisi Flux vs sisi Quench pada sektor Pyro-Metallurgist*).

### C. 5 Relic Sockets Beradius
- Ditempatkan pada **5 persimpangan strategis** antar-sektor di sekitar *Mid Highway Ring* (`-54°`, `+18°`, `+90°`, `+162°`, `+234°`).
- Memiliki properti **`radius`** (misal `200–220px` koordinat dunia).
- Saat di-hover atau ditanami *Core* / katalis (seperti `Dragon Stone`, [[Aetherium Shard]], atau [[Resonance Signet Harmony]]), Canvas menggambar **lingkaran aura radius** dan menyorot seluruh *Small & Notable Nodes* di dalamnya yang terpengaruh modifikasi stat/konversi elemen.

### D. 8 Keystone Nodes di Tepi Paling Luar (*Outer Rim*, `r ≈ 980`)
Setiap Keystone berukuran paling besar di peta, terhubung dari *Outer Highway Ring*, dan mengubah hukum [[Hukum Keterbatasan & Kemustahilan]] dengan **Trade-Off Mutlak**:

| # | Nama Keystone | Posisi Sektor | Status Desain | Efek Pengubahan Aturan | Trade-Off Mutlak (*Hukum Pengorbanan Setara*) |
| :---: | :--- | :--- | :---: | :--- | :--- |
| 1 | **Kintsugi Doctrine** | Barat Daya / Tenggara | **Final** | Mengubah retakan *Point of No Return* & *Unstable Blend* menjadi urat tambalan [[Gold]]/[[Orichalcum]] (`+1` Slot Rune *Conduit*, `+20% Crit`, & *Fragile-Nova*) | Kehilangan seluruh bonus *Flawless Masterwork* pada karya mulus; setiap ciptaan menyisakan garis retak sensitif terhadap benturan tepat di sambungan |
| 2 | **Calamity Vessel** | Timur Laut / Tenggara | **Final** | Meniadakan *Shattered / Slag* akibat lonjakan `Volatility ≥ 75` dan mengonversi kelebihan *AIS* menjadi *Cataclysmic Aura* ofensif ([[Calamity Ore]] / [[Bloodstone Iron]]) | Seluruh alat tempa `T1–T2` lapuk dalam hitungan jam saat dipegang; setiap karya memancarkan *Aura of Ruin* permanen yang mengikis gear di sekitarnya |
| 3 | **Clockwork Heresy** | Barat Laut / Utara | **Final** | Melonggarkan *Anti-Complexity Rule* hingga tier `Mythos` (`T4`): mengizinkan `+1` *Functional Module* ekstra dan `2` *Core* mekanis pada satu kreasi *Kitbashing* | `-35% Durability` dasar pada seluruh kreasi, biaya perawatan naik `2x`, dan kesalahan *timing* memicu *Catastrophic Gear-Jam* selama `4 detik` |
| 4 | **Absolute Purity** | Utara / Timur Laut | **Final** | Meningkatkan plafon stat senjata/zirah murni bebas mekanisme kompleks hingga `+40%`, `-25 AIS` pada `T5`, & memperluas jendela restorasi [[Primordial Weapons - The Unforged]] | **Kebebasan *Kitbashing* menjadi `0%` di semua tier** — penempa tidak dapat memasang engsel, pegas, piston, rantai, atau laras bahkan pada logam `T1` |
| 5 | **Blood-Quench Pact** | Tenggara / Utara *(Pyro-Metallurgist & Runesmith)* | **Final** | Membuka *Blood-Quenching* menggunakan vitalitas penempa / [[Bloodstone Iron]] & *Wyvern-Blood Quench*: `+35%` daya Rune `Sanguis/Ignis`, bonus *Lifesteal*, & `-40%` biaya *Mana Crystal* saat *Ascension* | Setiap tempaan mengorbankan Max HP sementara penempa; seluruh karya secara permanen memikul *Blood Toll* pasif dan langsung menolak logam suci ([[Silver]], [[Solarite]]) |
| 6 | **Weight of the World** | Barat Daya / Timur Laut *(Armorsmith & Void-Handler)* | **Final** | Mengonversi seluruh kelebihan bobot logam ekstrem ([[Neutronium]], [[Adamantite]], [[Tungsten]]) menjadi `+Physical Mitigation`, *Gravity Impact*, & kekebalan penuh *Stagger* tanpa *Gravity Core* | Menghapus kemampuan *Dodge Roll / Dash* pada seluruh zirah ciptaan (`-45% Movement Speed`); bila pelat luar retak, gelombang gravitasi balik langsung melumpuhkan pemakai di tempat |
| 7 | **Resonance Cascade** | Utara / Barat Laut *(Runesmith & Kinetic Artificer)* | **Final** | Setiap pemicuan modul kinetik (*piston*, *engsel switch*, *pegas*, *dawai*) memicu rantai seluruh Rune & Enchantment terpasang secara serempak (*Chain Trigger*) dengan `+40%` output tanpa jeda internal | Risiko *Mana Backlash* berlipat **`2x`**; satu kegagalan *timing* memicu *Cascade Burnout* yang membungkam seluruh Rune dan mengunci seluruh engsel mekanis selama `8 detik` |
| 8 | **Borrowed Era** | Puncak Timur Laut *(Void-Handler)* | **Final** | Meminjam waktu masa depan melalui [[Chronosteel]] & *Void Flux*: mempercepat tempaan `T4–T5` / upgrade `+71–+99` secara instan & memberi `1x` *Temporal Rewind* otomatis jika terjadi *Shattered / Slag* pada *Point of No Return* | Menimbulkan *Temporal Debt* (`-50%` kecepatan kerja bengkel setelah pemicuan); seluruh hasil karya membawa kutukan *Borrowed Time* (pelapukan `Durability` pasif & risiko mundur level bila gagal *Ascension* berikutnya) |

---

## 4. Skema Data Node (TypeScript Interface)

Acuan struktur data utama untuk file `src/types/constellation.ts` & generator `src/data/treeGenerator.ts`:

```ts
export type NodeType = 'start' | 'small' | 'notable' | 'keystone' | 'relic';

export type RaceId =
  | 'human'            // Pusat: Apprentice Hearth
  | 'aethel_born'      // Gerbang Utara: Runesmith
  | 'star_scarred'     // Gerbang Timur Laut: Void-Handler
  | 'ferrok_kin'       // Gerbang Tenggara: Pyro-Metallurgist
  | 'pelagian'         // Gerbang Barat Daya: Armorsmith
  | 'kineti_construct';// Gerbang Barat Laut: Kinetic Artificer

export type SectorId =
  | 'center'
  | 'north'      // Runesmith & Soul-Binder (Cyan/Blue)
  | 'northeast'  // Void-Handler & Relic-Restorer (Purple/Void)
  | 'southeast'  // Pyro-Metallurgist (Orange/Red)
  | 'southwest'  // Armorsmith & Hazard-Tailor (Green/Emerald)
  | 'northwest'; // Kinetic Artificer (Yellow/Gold)

export interface StatModifierMap {
  thermalControl?: number;
  hammerPrecision?: number;
  manaConductivity?: number;
  anomalyChance?: number;
  kitbashingLimit?: number;
  durabilityBonus?: number;
  weightReduction?: number;
  hazardResist?: number;
  runeSlots?: number;
  egoControl?: number;
  aisReduction?: number;
  critPrecision?: number;
}

export interface SkillNode {
  id: string;
  name: string;
  type: NodeType;
  sector: SectorId;
  x: number;                   // Koordinat kartesius hasil konversi polar
  y: number;
  connections: string[];       // Daftar ID node tetangga (undirected adjacency list)
  stats: StatModifierMap;      // Daftar buff/stat numerik yang diberikan node
  description?: string;        // Penjelasan singkat atau efek khusus Notable/Keystone
  tradeOff?: string;           // Wajib terisi untuk Keystone (Hukum Pengorbanan Setara)
  radius?: number;             // Radius efek dalam piksel dunia (khusus type === 'relic')
  startingRace?: RaceId;       // Penanda 1 dari 6 Starting Nodes berbasis ras (khusus type === 'start')
}

export interface BuildExportJSON {
  engine: 'Blacksmith-Crafting-Engine';
  version: string;
  race: RaceId;                // Menentukan root Starting Node aktif di konstelasi
  maxForgePoints: number;      // Default: 100 (Lvl 1–100)
  allocatedNodeIds: string[];
  socketedRelics: Record<string, string>; // { [relicSocketNodeId]: relicCoreId }
  activeKeystones: string[];
  computedStats: StatModifierMap;
}
```

---

## 5. Checklist Fitur UI (Siap Eksekusi)

Daftar fitur minimum yang harus terpenuhi saat memasuki fase implementasi kode:

- [x] **Canvas Viewport & Kamera (`ConstellationModal.tsx`)**:
  - [x] Latar gelap obsidian (`#090b10`) dengan grid polar/radial halus dan indikator nama 5 sektor.
  - [x] *Smooth Pan* (klik & seret kanvas) serta *Zoom* menuju posisi kursor (*mouse wheel*) dengan batas zoom ergonomis.
  - [x] Tombol **Center / Reset View** untuk mengembalikan kamera ke *Starting Node* ras aktif.
  - [x] Efek *glow* emas/elemen pada node & jalur aktif, serta lingkaran aura `210px` untuk **Relic Socket** saat di-hover atau terisi *Core*.
- [x] **Interaksi Node & Validasi Graf (`graphEngine.ts`)**:
  - [x] **Hover Node**: Menampilkan *Floating Tooltip* detail (Nama, Tipe Node, Daftar Stat Buff, serta *Trade-Off* khusus Keystone) DAN menyorot *BFS Shortest-Path Preview* dari node aktif terdekat.
  - [x] **Klik Kiri**: Mengalokasikan node (atau seluruh jalur terpendek sekaligus apabila sisa *Forge Points* mencukupi).
  - [x] **Klik Kanan**: *Refund* node dengan *Connected-Component / Orphan Check* (menolak refund jika memutus koneksi node aktif lain dari *Starting Node* ras aktif).
  - [x] **Klik Relic Socket Aktif**: Membuka pemilih *Relic Core* (*Dragon Stone*, [[Aetherium Shard]], [[Resonance Signet Harmony]], *Void Heart*, *Adamant Prism*) dan memperkuat node aktif dalam radius secara real-time.
- [x] **Top Bar & Search Engine (`ConstellationModal.tsx`)**:
  - [x] Pemilih **6 Ras (*Race Selector*)** yang secara dinamis memindahkan *Starting Node* aktif (`Apprentice Hearth` vs 5 Gerbang Sektor) dan tersinkronisasi dengan profil penempa.
  - [x] Judul aplikasi, penghitung **Sisa Forge Points (`FP / Level`)**, dan tombol **Reset Tree**.
  - [x] **Search & Highlight**: Mengetik kata kunci (seperti `"Anomaly"`, `"Thermal"`, `"Keystone"`, atau `"Kintsugi"`) membuat semua node yang cocok berkedip/menyala terang di atas Canvas + menampilkan jumlah hasil cocok.
- [x] **Collapsible Side Panel & Integrasi Engine**:
  - [x] **Live Stat Summary**: Menghitung dan mengirim total seluruh stat penempa langsung ke `metallurgyMath.ts` & `difficultyMath.ts` secara real-time.
  - [x] **Active Keystones List**: Menampilkan seluruh *Keystone* aktif (8/8) dan langsung menyalakan efeknya saat menempa.
  - [x] **Export / Import Build JSON**: Ekspor dan impor skema `BuildExportJSON` + auto-save otomatis ke `localStorage`.

---

## Navigasi Terkait
- [[08 - Ras, Fisiologi Tempa, & Politik Spesies]] — 6 Ras Utama, fisiologi tempa, & 6 titik *Starting Node* konstelasi
- [[Blueprint - Metallurgy Math & Vault Parser]] — Kurva balancing `+1–+99`, rumus *Anomaly Forging*, & spesifikasi pipeline `vaultParser.ts`
- [[The Forge Constellation (Passive Web)]] — Desain konsep 5 sektor, 4 jenis node, & 4 Keystone utama
- [[Sistem Leveling & Spesialisasi Langka]] — Aturan `100 Forge Points` & 4 Spesialisasi Ultra-Langka
- [[Hierarki & Spesialisasi Penempa]] — 6 Peringkat Penempa & 5 Cabang Spesialisasi
- [[Hukum Keterbatasan & Kemustahilan]] — Filosofi *Trade-Off* yang mengendalikan setiap *Keystone*
- [[00-START-HERE]]
