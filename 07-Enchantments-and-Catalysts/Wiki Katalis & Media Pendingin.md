---
title: "Wiki Katalis & Media Pendingin"
category: "Enchantments & Catalysts"
total_entries: 8
tags:
  - catalysts
  - flux
  - quench
  - metallurgy
  - master-index
---

# Wiki Katalis & Media Pendingin (Flux & Quenching)

> [!abstract] Peran Katalis dalam Simulasi Metalurgi
> Di dalam [[Sistem Kompleksitas Metalurgi]], logam tidak ditempa dalam ruang hampa. **Flux** (ditaburkan saat peleburan/alloying di kuali) dan **Media Pendingin / Quench** (cairan atau ruang tempat logam panas dicelupkan pasca-tempa) menentukan apakah paduan berbahaya akan berakhir menjadi **Shattered / Slag** atau lahir sebagai mahakarya **Standard / Anomaly Alloy**.

---

## 1. Perbedaan Flux vs Quench

| Jenis | Fase Penggunaan ([[Flowchart & Core Loop]]) | Fungsi Utama | Dampak pada Rumus AIS |
| :--- | :--- | :--- | :--- |
| **Flux** | Fase 3A — Peleburan & *Alloying* di Kuali | Membersihkan oksida, menjembatani selisih `Thermal Tier (ΔT)`, meredam konflik polaritas, & membuka jendela *Anomaly Forging* | Memberikan bonus langsung pada faktor stabilizer $C_{\text{stabilizer}}$ |
| **Quench** | Fase 3B — Pendinginan & *Tempering* Pasca-Tempa | Mengunci mikrostruktur kristal, menaikkan `Hardness`/`Durability`, serta menanamkan aura elemen permukaan | Menentukan kualitas akhir tempaan & risiko *Thermal Fracture* saat pendinginan |

---

## 2. Katalog Master 8 Katalis & Media Pendingin

| # | Nama Katalis | Tier | Jenis | Efek Utama | Trade-Off / Risiko | Sinergi Logam (`01-Metals`) |
| :---: | :--- | :---: | :---: | :--- | :--- | :--- |
| 1 | **Pine-Resin Oil** | `Normal` (`T1`) | `Quench` | Pendinginan lembut merata (`AIS -5`), mencegah retak mikro pada senjata pemula & menjaga fleksibilitas bilah | Langsung terbakar habis jika dipakai pada logam `T3+`; tidak memberikan bonus elemen atau konduktivitas mana | [[Iron]], [[Copper]], [[Silver]], [[Titanium]] |
| 2 | **Cryo-Brine Solution** | `Rare` (`T2`) | `Quench` | Mengunci tepi mikro-kristal super tajam (`+10% Hardness`) & memperkuat afinitas `Frost / Water` | Memicu ledakan *Thermal Fracture* instan pada [[Magmaite]] atau [[Solarite]], serta membuat [[Tungsten]] menjadi getas | [[Froststeel]], [[Silver]], [[Lunar Silver]], [[Mythril]] |
| 3 | **Wyvern-Blood Quench** | `Epic` (`T3`) | `Quench` | Mengaktifkan *Awakened Edge* (`+15%` *Burn / Bleed*) dan meningkatkan ketahanan aus pada baja berat | Menaikkan `Volatility +12` pada hasil akhir dan meninggalkan aroma amis darah yang memancing monster predator | [[Orichalcum]], [[Adamantite]], [[Magmaite]], [[Bloodstone Iron]] |
| 4 | **Storm-Salt Flux** | `Rare` (`T2`) | `Flux` | Mengikat pengotor oksida, menurunkan `AIS -10` pada paduan konduktor, & mempercepat alir mana `Lightning / Air` | Memicu percikan listrik liar di dalam tungku yang dapat menyetrum pandai besi bila bengkel tanpa *grounding* [[Copper]] | [[Copper]], [[Titanium]], [[Mythril]], [[Meteoric Iron]] |
| 5 | **Philosopher's Dust** | `Legendary` (`T4`) | `Flux` | Katalis alkimia puncak (`AIS -25`): memangkas penalti selisih suhu `ΔT = 2` sebesar `50%` untuk paduan lintas-asal | Sangat mahal (*Aether Token* di [[Sistem Ekonomi & Lokasi Mining]]); bila proses alloying gagal, seluruh logam di kuali berubah menjadi emas lunak tak bernilai | [[Gold]], [[Orichalcum]], [[Iridium]], [[Meteoric Iron]], [[Adamantite]] |
| 6 | **Void Flux** | `Mythos` (`T4–T5`) | `Flux` | Menekan reaksi *Paradoxical* elemen gelap/kehampaan dan mengunci *Conceptual Seal* agar [[Voidsteel]] tidak menghapus sifatnya sendiri | Langsung memusnahkan seluruh sifat `Light / Solar` di dalam kuali dan menguras cadangan mana penempa selama proses peleburan | [[Voidsteel]], [[Dark Iron]], [[Calamity Ore]], [[Chronosteel]] |
| 7 | **Liquid Starlight** | `Legendary` (`T4`) | `Quench` | Menyelaraskan kisi astral (`+1` efektivitas *Mana Conductivity* sementara saat ukir rune) & menstabilkan logam kristal/semi-gas | Hanya bekerja maksimal di malam hari atau di dalam *Astral Star-Kiln*; menguap kehilangan daya jika terpapar sinar matahari langsung | [[Starlight Steel]], [[Lunar Silver]], [[Aetherium Shard]], [[Nebulite]], [[Mythril]] |
| 8 | **Primordial Ash** | `Cosmic` (`T5`) | `Flux / Quench` | Abu fajar penciptaan (`AIS -40`): memperlebar *Critical Instability Window* untuk **Anomaly Forging** kelas `Godly–Cosmic` & meredam konflik eksistensial | Hanya diperoleh lewat *Barter Tier 3 / World Event* (sekali pakai); kegagalan tempa memicu anomali ruang-waktu permanen yang merusak bengkel | [[Primordial Ore]], [[Chronosteel]], [[Solarite]], [[Lunar Silver]], [[Neutronium]] |

---

## 3. Aturan Keamanan Bengkel & Kombinasi Terlarang

> [!warning] Peringatan Thermal Shock & Polaritas
> - **Mencelup [[Magmaite]] atau [[Solarite]] ke dalam *Cryo-Brine Solution*** tanpa katalis penengah [[Iridium]] akan memicu ledakan uap (*Shattered / Slag*) kecuali memang ditujukan secara sadar untuk **Anomaly Forging**.
> - **Mencampur *Void Flux* dengan *Liquid Starlight*** dalam satu siklus tempa langsung meniadakan keduanya dan menaikkan `AIS +50`.
> - Seluruh eksperimen katalis kelas `T4`–`T5` wajib menggunakan [[Dimensional Containment Tongs]] dan mematuhi [[Hukum Keterbatasan & Kemustahilan]].

---

## Navigasi Terkait
- [[Wiki Rune & Ukiran]] — 10 Rune ukiran & aturan *Mana Conductivity*
- [[Wiki Enchantment & Soul-Infusion]] — 7 Enchantment & *Soul-Infusion* lanjutan
- [[Template - Enchantment or Catalyst]] — Template entri katalis/rune/enchantment baru
- [[Sistem Kompleksitas Metalurgi]] — Rumus *Alloy Instability Score* (AIS)
- [[Wiki Logam - Master Index]] | [[Flowchart & Core Loop]] | [[00-START-HERE]]
