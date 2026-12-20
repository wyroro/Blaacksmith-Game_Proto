---
title: "Wiki Armor & Gear - Master Index"
category: "Master Index"
total_blueprints: 15
tags:
  - armor
  - gear
  - shield
  - accessory
  - tools
  - master-index
---

# Wiki Armor & Gear — Master Index

> [!abstract] Peran Armor, Relik & Peralatan Tempa dalam Engine
> Di dalam [[Konsep Game Engine|Blacksmith & Crafting Game Engine]], senjata hanyalah separuh dari persamaan. Untuk menambang logam `T3`–`T5` di lokasi mematikan ([[Sistem Ekonomi & Lokasi Mining]]), menjinakkan reaksi *Anomaly Forging* ([[Sistem Kompleksitas Metalurgi]]), serta bertahan dari **debuff ekstrem logam Mythos–Cosmic**, pemain wajib merancang zirah modular, perisai, aksesori penyeimbang, dan peralatan pandai besi berpresisi tinggi.

> [!info] Keterhubungan Arsitektur Trinity
> Seluruh blueprint di indeks ini memadukan material dari `01-Metals/` ([[Wiki Logam - Master Index]]) dengan modul inti energi dari `03-Cores/` mengikuti skema [[Arsitektur Trinity - Core Metal Weapon]]. Untuk menambah cetak biru baru, gunakan [[Template - Gear Blueprint]].

---

## 1. Sistem Armor Modular 3 Lapisan

Berbeda dari zirah statis pada RPG konvensional, setiap set **Armor & Exoskeleton** maupun **Shield** dibangun di atas **3 Lapisan Modular** yang saling melengkapi—dan harus mematuhi aturan kompatibilitas [[Sistem Kompleksitas Metalurgi]]:

| Lapisan | Slot Teknis | Fungsi Utama | Kontribusi Stat & Mekanik | Contoh Sinergi Logam & Core |
| :--- | :---: | :--- | :--- | :--- |
| **1. Outer Plate** | `layers.outer` | Perisai eksternal penahan serangan fisik, panas, radiasi, & korosi | `Physical Defense`, `Hardness`, `Hazard Protection`, ketahanan *Shatter* | [[Adamantite]], [[Tungsten]], [[Iridium]], [[Titanium]], [[Solarite]] |
| **2. Under-Weave** | `layers.inner` | Lapisan dalam elastis, isolator suhu/kutukan, & jaringan konduksi mana | `Mobility`, `Mana Conductivity`, isolasi *Thermal/Abyssal*, kenyamanan gerak | [[Mythril]], [[Silver]], [[Copper]], [[Gold]], [[Nebulite]], [[Froststeel]] |
| **3. Core / Harness** | `layers.core` | Rangka penggerak aktif, penyuplai daya mekanis/sihir, & penstabil debuff | `Weight Offset`, `Active Skill`, **Debuff Mitigation**, batas *Overclock* | [[Meteoric Iron]] + Core `03-Cores/` ([[Kinetic Core]], [[Gravity Core]], [[Thermal Core]], [[Arcane Core]]) |

> [!tip] Hukum Isolasi Lapisan
> Memasang **Outer Plate** bersuhu ekstrem seperti [[Magmaite]] atau [[Solarite]] tanpa **Under-Weave** isolator (misalnya [[Iridium]] atau [[Froststeel]] berjembatan [[Meteoric Iron]]) akan memicu kerusakan *Self-Heat* langsung ke pemakainya.

---

## 2. Katalog Master Armor, Shields, Accessories & Tools

### A. Armor & Exoskeleton (4)

| Blueprint Gear | Outer Plate (`01-Metals`) | Under-Weave (`01-Metals`) | Sinergi Core (`03-Cores`) | Hazard Protection & Efek Utama | Peran Strategis |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hydraulic Juggernaut-Plate** | [[Adamantite]] / [[Tungsten]] | [[Iron]] / [[Iridium]] | [[Kinetic Core]] / [[Gravity Core]] | Ketahanan benturan ekstrem, anti-*Stagger*, & penopang bobot zirah kelas `Weight 85–100` | Rangka eksoskeleton hidrolik agar *Juggernaut* sanggup mengangkat pelat [[Adamantite]] hingga inti [[Neutronium]] tanpa kehabisan stamina |
| **Hazard Enviro-Suit** | [[Iridium]] / [[Titanium]] | [[Copper]] / [[Froststeel]] *(atau lapisan [[Magmaite]] untuk tundra)* | [[Thermal Core]] / [[Stabilizer Core]] | Proteksi penuh terhadap panas kaldera `T3–T4`, hipotermia gletser, tekanan laut dalam, & gas/radiasi tambang | Zirah ekspedisi wajib untuk menambang [[Magmaite]], [[Froststeel]], [[Orichalcum]], [[Solarite]], dan [[Calamity Ore]] ([[Sistem Ekonomi & Lokasi Mining]]) |
| **Mana-Weave Battlemage Coat** | [[Mythril]] / [[Orichalcum]] | [[Gold]] / [[Silver]] | [[Arcane Core]] / [[Aether Core]] | Penguat `Mana Conductivity` (`S–EX`), reduksi biaya mantra, & resistansi *Undead/Cursed* | Mantel rantai ultra-ringan yang menyatukan ketangkasan *Spellsword* dengan kapasitas *Enchantment* kelas atas |
| **Phase-Shift Mantle** | [[Nebulite]] / [[Starlight Steel]] | [[Aetherium Shard]] / [[Lunar Silver]] | [[Spatial Core]] / [[Temporal Core]] | *Micro-Phase Dodge* (menggeser tubuh sesaat menembus ruang), kamuflase malam, & pantulan mantra | Menutup kelemahan *Blunt Mitigation* milik [[Nebulite]] dengan menghindari benturan fisik secara spasial sebelum mengenai tubuh |

---

### B. Shields & Off-Hand (4)

| Blueprint Gear | Outer Face (`01-Metals`) | Inner Frame (`01-Metals`) | Sinergi Core (`03-Cores`) | Fungsi Pertahanan & Mekanik | Peran Strategis |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Folding Aegis-Tower** | [[Adamantite]] / [[Neutronium]] | [[Titanium]] / [[Meteoric Iron]] | [[Kinetic Core]] | Perisai menara lipat mekanis; ringkas saat disimpan dan mengembang menjadi dinding kebal *Shatter* saat menahan serangan Boss | Menggabungkan kelincahan [[Titanium]] saat mobilitas dengan keteguhan absolut [[Adamantite]]/[[Neutronium]] saat mode benteng |
| **Kinetic Parry-Buckler** | [[Titanium]] / [[Lunar Silver]] | [[Tungsten]] / [[Silver]] | [[Kinetic Core]] / [[Arcane Core]] | Jendela *Perfect Parry* diperluas; menyerap energi kinetik pukulan berat atau memantulkan proyektil sihir kembali ke lawan | Off-hand andalan *Duelist* dan pemburu penyihir yang memanfaatkan efek *Crescent Mirror* milik [[Lunar Silver]] |
| **Orbital Guard-Plates** | [[Starlight Steel]] / [[Aetherium Shard]] | [[Mythril]] / [[Nebulite]] | [[Spatial Core]] / [[Gravity Core]] | 3–5 pelat perisai melayang otonom yang mengorbit pengguna dan mencegat serangan dari sudut buta secara otomatis | Memanfaatkan sifat anti-gravitasi [[Aetherium Shard]] sehingga kedua tangan bebas memegang senjata dua tangan |
| **Null-Ward Grimoire Case** | [[Voidsteel]] / [[Dark Iron]] | [[Meteoric Iron]] / [[Iridium]] | [[Void Core]] | Menyerap mantra musuh menjadi peredam *Null*, melindungi pengguna dari *Mana Backlash*, & menyegel buku/relik terlarang | Wadah *off-hand* penting bagi pengguna sihir berisiko tinggi dan pemburu *Archmage* untuk melumpuhkan *Barrier* lawan |

---

### C. Accessories & Relics — Penyeimbang Debuff Logam Ekstrem (4)

> [!important] Ekosistem Mitigasi Debuff (*Debuff Mitigation*)
> Logam tier `Epic` hingga `Cosmic` membawa penalti berbahaya yang bisa melumpuhkan penggunanya sendiri (bobot absolut [[Neutronium]], sedotan HP *Blood Toll* [[Bloodstone Iron]], *Mana Backlash* [[Aetherium Shard]], radiasi [[Solarite]], atau *Aura of Ruin* [[Calamity Ore]]). **Accessories & Relics** dirancang khusus sebagai **penyeimbang sistemik** agar build ekstrem tetap layak dimainkan!

| Blueprint Gear | Struktur & Inlay (`01-Metals`) | Sinergi Core (`03-Cores`) | Debuff Logam yang Dinetralkan | Efek Mekanis Utama |
| :--- | :--- | :--- | :--- | :--- |
| **Resonance Signet** | [[Gold]] / [[Orichalcum]] + kawat [[Copper]] / [[Aetherium Shard]] | [[Arcane Core]] | Menekan *Overcharge Backlash* ([[Aetherium Shard]]), *Umbral Dampening* ([[Orichalcum]]), & *Arcane Inertia* ([[Iron]]/[[Tungsten]]) | Menstabilkan arus mana di seluruh slot peralatan (`-40%` risiko *Mana Backlash*) & membuka harmonisasi rune antar-modul |
| **Gravity-Anchor Belt** | [[Iridium]] / [[Titanium]] + pemberat [[Tungsten]] / [[Meteoric Iron]] | [[Gravity Core]] | Memangkas penalti *Absolute Mass* (`-60% Attack Speed`) milik [[Neutronium]] & *Crushing Inertia* milik [[Tungsten]]/[[Adamantite]] | Menghasilkan medan *Gravity-Offset* di pinggang pengguna serta menjaga pijakan di zona tanpa gravitasi (*Rift Fall Zone*) |
| **Aether-Lens Visor** | [[Lunar Silver]] / [[Mythril]] + lensa [[Starlight Steel]] / lapisan obsidian [[Solarite]] | [[Stellar Core]] / [[Temporal Core]] | Menangkal kebutaan radiasi korona [[Solarite]], ilusi persepsi [[Lunar Silver]], & membantu membaca anomali [[Chronosteel]] | Menampilkan pembacaan `Thermal Tier`, garis *Leyline*, serta indikator *Critical Instability Window* saat *Anomaly Forging* |
| **Sanguine Stabilizer Amulet** | [[Silver]] / [[Iron]] + soket [[Bloodstone Iron]] / [[Iridium]] | [[Sanguine Core]] / [[Stabilizer Core]] | Meredam *Blood Toll* (`-2% HP/detik`) milik [[Bloodstone Iron]], *Cursed Taint* ([[Dark Iron]]), & memperlambat *Aura of Ruin* ([[Calamity Ore]]) | Mengalihkan sebagian biaya darah/kutukan ke cadangan inti jimat sehingga senjata *Berserker* dan *Cursed* dapat dipakai lebih lama |

---

### D. Craftsman & Mining Tools — Kunci Ekstraksi & Penempaan Tinggi (3)

> [!warning] Gerbang Progresi Tambang & Tungku
> Sesuai aturan [[Sistem Ekonomi & Lokasi Mining]] dan [[Sistem Kompleksitas Metalurgi]], alat tambang atau palu kelas rendah akan langsung patah, meleleh, atau gagal memicu *Anomaly Forging* pada material `T3`–`T5`. Peningkatan *Craftsman & Mining Tools* merupakan syarat mutlak untuk menembus fase progresi berikutnya di [[Flowchart & Core Loop]].

| Blueprint Tool | Komposisi Material (`01-Metals`) | Sinergi Core (`03-Cores`) | Syarat Mining / Forging yang Dibuka | Kemampuan Khusus |
| :--- | :--- | :--- | :--- | :--- |
| **Rune-Tipped Pickaxe/Drill** | Mata Bor: [[Tungsten]] + [[Iridium]] *(upgrade lanjut: [[Adamantite]] / [[Neutronium]])*; Gagang: [[Titanium]] / [[Meteoric Iron]] | [[Kinetic Core]] / [[Thermal Core]] | Wajib untuk menambang urat `T3`–`T5`: [[Tungsten]], [[Iridium]], [[Adamantite]] (mantel bumi), hingga kawah meteorit padat | Getaran mikro-rune memecah batuan super keras tanpa merusak kemurnian kristal bijih (`+25%` *Rare Ore Yield*) |
| **Harmonic Forging Hammer** | Kepala Palu: [[Tungsten]] / [[Adamantite]] *(tier T5: [[Neutronium]])*; Inti: [[Mythril]] / [[Orichalcum]] | [[Kinetic Core]] / [[Stabilizer Core]] | Membuka penempaan logam ber-`Volatility ≥ 50` ([[Magmaite]], [[Calamity Ore]], [[Chronosteel]]) & memperlebar jendela **Anomaly Forging** | Menyelaraskan frekuensi pukulan dengan kisi kristal logam (`-15` *Alloy Instability Score* & proteksi terhadap *Shattered / Slag*) |
| **Dimensional Containment Tongs** | Capit: [[Iridium]] / [[Voidsteel]] *(atau jepit magnetik [[Aetherium Shard]])*; Isolator: [[Titanium]] / [[Tungsten]] | [[Spatial Core]] / [[Void Core]] | Wajib untuk memanen & memegang material `T4`–`T5` ekstrem: [[Solarite]], [[Nebulite]], [[Voidsteel]], [[Chronosteel]], & [[Primordial Ore]] | Menciptakan medan isolasi mikro di ujung penjepit agar [[Nebulite]] tidak menguap, [[Solarite]] tidak membakar, & [[Chronosteel]] tidak membekukan tangan penempa |

---

## 3. Matriks Singkat Kesiapan Ekspedisi Tambang

| Target Zona Mining | Hazard Utama | Kombinasi Gear Minimal yang Disarankan |
| :--- | :--- | :--- |
| **Kaldera [[Magmaite]] / Kawah [[Solarite]]** | Panas ekstrem `T3–T4` & radiasi cahaya | **Hazard Enviro-Suit** (`T3/T4`) + **Aether-Lens Visor** + **Dimensional Containment Tongs** |
| **Mantel [[Adamantite]] / Inti [[Tungsten]]** | Tekanan batuan ekstrem & kekerasan absolut | **Hydraulic Juggernaut-Plate** + **Rune-Tipped Pickaxe/Drill** (`T3+`) |
| **Zona Rift [[Aetherium Shard]] / [[Neutronium]]** | Anomali nol-gravitasi atau gravitasi penghancur | **Gravity-Anchor Belt** + **Hazard Enviro-Suit** + **Dimensional Containment Tongs** |
| **Celah [[Voidsteel]] / [[Chronosteel]] / [[Primordial Ore]]** | *Absolute Zero*, penghapusan sihir, & paradoks waktu | **Phase-Shift Mantle** + **Null-Ward Grimoire Case** + **Aether-Lens Visor** + **Dimensional Containment Tongs** |

---

## Navigasi Terkait
- [[Arsitektur Trinity - Core Metal Weapon]] — Hubungan `Core × Metal × Form`
- [[Flowchart & Core Loop]] — Integrasi gear dalam siklus mining, forging, dan progresi bengkel
- [[Wiki Logam - Master Index]] — Daftar 25 logam penyusun lapisan armor & alat
- [[Sistem Kompleksitas Metalurgi]] — Hukum kompatibilitas & *Alloy Instability Score*
- [[Sistem Ekonomi & Lokasi Mining]] — Lokasi tambang, hazard, & ekonomi 3-lapis
- [[Template - Gear Blueprint]] — Template pembuatan entri gear individual
