---
title: "Sistem Kitbashing & Kreativitas Bebas"
category: "Freeform Sandbox"
version: "1.0.0"
status: "Active"
tags:
  - sandbox
  - kitbashing
  - freeform
  - crafting
  - creative
---

# Sistem Kitbashing & Kreativitas Bebas

> [!abstract] Kreativitas Tanpa Batas Kelas Senjata
> Dalam [[Konsep Game Engine|Blacksmith & Crafting Game Engine]], seorang pandai besi tidak pernah dikurung dalam kotak "Pedang", "Kapak", atau "Perisai" semata. Selama ia memahami fisika metalurgi ([[Sistem Kompleksitas Metalurgi]]) dan memiliki modul mekanis serta inti daya (`03-Cores/`), ia bebas merakit **objek apa pun**—mulai dari biola pemotong baja, payung senapan gerhana, lengan hidrolik peninju benteng, hingga peti mati melayang berisi kehampaan.

> [!warning] Batasan Tier — Kurva Kebebasan Terbalik
> Kebebasan kitbashing liar berlaku **penuh (`100%`) pada tier rendah hingga menengah (`Normal` – `Rare`)**, lalu **semakin dibatasi secara ketat pada tier tinggi (`Epic`, `Legendary`, `Mythos`, hingga `Godly` / `Cosmic` / `Primordial`)** karena panas ekstrem, gravitasi absolut, volatilitas, dan *Finality Lock* menghancurkan mekanisme kompleks. Sebelum merakit material kelas atas, wajib pahami [[Hukum Keterbatasan & Kemustahilan]].

---

## 1. Konsep 3 Lapisan Rakit Bebas (*Freeform Kitbashing Architecture*)

Setiap kreasi liar dibangun dengan menyusun **3 Lapisan Modular Bebas** di atas pondasi material `01-Metals/` dan inti energi `03-Cores/`:

```mermaid
flowchart LR
    L1["Lapisan 1: Form / Silhouette\n(Wujud Bebas: Biola, Payung,\nProstetik, Jubah, Peti Mati, dll.)"]
    L2["Lapisan 2: Kinetic / Functional Module\n(Piston, Rantai, Pegas, Laras,\nEngsel, Dawai, Ruang Vakum)"]
    L3["Lapisan 3: Behavioral Traits\n(Reactive, Sentient/Living,\nConceptual Rule-Breaking)"]
    MAT["Material & Core\n(01-Metals + 03-Cores)"]
    OUT["Custom Freeform Creation\n(Unik, Fungsional & Tunduk\npada Hukum Metalurgi)"]

    L1 --> OUT
    L2 --> OUT
    L3 --> OUT
    MAT --> OUT
```

| Lapisan | Pertanyaan Desain | Contoh Komponen | Pengaruh pada Mekanik |
| :--- | :--- | :--- | :--- |
| **1. Form / Silhouette** | *Seperti apa wujud fisiknya dan bagaimana ia dipakai atau diayunkan?* | Biola, Payung, Gunting Raksasa, Lengan Mekanik, Sepatu Bilah, Peti Mati, Lentera | Menentukan *hitbox*, gaya animasi, slot pemakaian (*Hand / Back / Limb / Orbital / Wearable*), dan estetika utama |
| **2. Kinetic / Functional Module** | *Mekanisme gerak atau rekayasa apa yang tertanam di dalamnya?* | **Piston** (*pilebunker*), **Rantai** (*whip-extend*), **Pegas** (*spring-launch*), **Laras** (*recoil/projectile*), **Engsel** (*transform/fold*), **Dawai Resonansi**, **Kamar Vakum** | Mengubah wujud pasif menjadi alat tempur multi-fungsi; menuntut logam rangka & pelumas/isolator yang cocok agar tidak macet atau pecah |
| **3. Behavioral Traits** | *Hukum fisika atau sifat hidup apa yang menggerakkan perilakunya?* | Seluruh sifat dari [[Library Sifat & Perilaku (Trait Matrix)]] (*Thermodynamic Shift*, *Ego*, *Stored-Action*, *Weight-Inversion*, dll.) | Melahirkan identitas sejati kreasi — mengubah bentuk eksentrik menjadi artefak tak tergantikan |

> [!tip] Hukum Fisika Tetap Berlaku!
> Kebebasan bentuk **tidak menghapus konsekuensi metalurgi**. Membuat biola dari [[Neutronium]] tanpa modul *Gravity-Offset* atau *Weight-Inversion* tetap akan mustahil diangkat; memasang laras pijar [[Magmaite]] pada engsel [[Copper]] akan melelehkan engselnya sendiri. Gunakan [[Template - Custom Creation]] untuk merancang kreasi bebas Anda.

---

## 2. Katalog Kategori Gear Non-Konvensional (6 Kategori)

### A. Acoustic & Musical (*Senjata Resonansi & Gelombang Suara*)
Memanfaatkan getaran kisi kristal logam (terutama denting kristal [[Mythril]] dan kejernihan [[Silver]]) untuk mengubah nada, dentuman, dan frekuensi menjadi serangan fisik maupun mantra area.

| Contoh Kreasi | Form + Functional Module | Sinergi Material (`01-Metals`) | Sinergi Core (`03-Cores`) | Sifat & Konsep Kerja |
| :--- | :--- | :--- | :--- | :--- |
| **Resonance Violin-Blade** | Biola + Busur Bilah Bergerigi + Dawai Tegang Tinggi | [[Mythril]] (badan akustik) + [[Starlight Steel]] (dawai) + [[Silver]] (tepi busur) | [[Arcane Core]] / [[Aether Core]] | Setiap gesekan dawai melontarkan tebasan gelombang suara penembus zirah; cocok dipasangi trait *Echo / Afterimage* |
| **Doom-Bell Chime** | Lonceng Perang Gantung + Bandul Pegas Berayun | [[Calamity Ore]] (kubah lonceng) + [[Tungsten]] (bandul berat) + [[Dark Iron]] (pengikat) | [[Void Core]] / [[Kinetic Core]] | Satu dentangan menyebarkan gelombang entropi yang meretakkan perisai musuh dan memutus konsentrasi penyihir |
| **Harmonic Tuning-Fork Halberd** | Garpu Tala Raksasa + Engsel Getar + Resonator Gagang | [[Orichalcum]] (cabang garpu) + [[Copper]] (kumparan akustik) + [[Titanium]] (tangkai) | [[Aether Core]] / [[Kinetic Core]] | Hantaman pertama menggetarkan cabang garpu pada frekuensi tinggi; serangan kedua menyalurkan *Stored-Action* getaran penghancur |

---

### B. Everyday & Aesthetic (*Objek Harian Berbahaya & Elegan*)
Menyamarkan mesin perang mematikan ke dalam siluet sopan, bangsawan, atau domestik—sangat populer di kalangan pembunuh bergaya, kolektor relik, dan bangsawan perang.

| Contoh Kreasi | Form + Functional Module | Sinergi Material (`01-Metals`) | Sinergi Core (`03-Cores`) | Sifat & Konsep Kerja |
| :--- | :--- | :--- | :--- | :--- |
| **Aegis Gun-Parasol** | Payung Lipat + Engsel Perisai Mekar + Laras Tersembunyi di Tangkai | [[Titanium]] (rangka tulang) + [[Lunar Silver]] (kanopi pemantul) + [[Adamantite]] (ujung laras) | [[Kinetic Core]] / [[Arcane Core]] | Dibuka untuk memantulkan mantra dan proyektil, ditutup untuk menembakkan peluru berkecepatan tinggi atau menusuk bagai rapier |
| **Twin-Shear Scissorblade** | Gunting Raksasa + Engsel Poros Lepas-Pasang + Pegas Penjepit | [[Magmaite]] (bilah kanan) + [[Froststeel]] (bilah kiri) + [[Iridium]] (poros isolator) | [[Thermal Core]] / [[Stabilizer Core]] | Dapat digunakan menyatu untuk memotong zirah dengan *Thermal Shock* atau dipisah lewat engsel menjadi sepasang pedang kembar (*Thermodynamic Shift*) |
| **Solar-Eclipse Lantern** | Lentera Gantung + Rantai Ayun + Cermin Rana Putar | [[Solarite]] (sumbu fusi) + [[Lunar Silver]] (rana cermin) + [[Gold]] (rangka filigri) | [[Stellar Core]] | Memutar rana lentera mengalihkan aura antara *Solar Flare* pembakar kegelapan dan bayangan ilusi *Lunar* (*Lunar / Solar Cycle*) |
| **Tempest Folding War-Fan** | Kipas Lipat + Engsel Bilah Bertumpuk + Alur Angin | [[Mythril]] (bilah lipat) + [[Titanium]] (tulang rusuk) + [[Aetherium Shard]] (poros) | [[Spatial Core]] / [[Aether Core]] | Kibasan lembut melontarkan pusaran angin tajam dan membelokkan panah; bisa dilempar lalu kembali via *Spatial-Tether* |

---

### C. Prosthetics & Cyber-Fantasy (*Anggota Tubuh Mekanis & Eksoskeleton Integratif*)
Menyatukan metalurgi dengan anatomi pemakainya—memanfaatkan *Symbiotic Bond* agar alat tempur merespons langsung sinyal saraf dan detak jantung.

| Contoh Kreasi | Form + Functional Module | Sinergi Material (`01-Metals`) | Sinergi Core (`03-Cores`) | Sifat & Konsep Kerja |
| :--- | :--- | :--- | :--- | :--- |
| **Pilebunker Prosthetic Arm** | Lengan Mekanik + Piston Hidrolik Bertekanan + Pasak Penembus | [[Adamantite]] (lapisan luar) + [[Tungsten]] (pasak piston) + [[Copper]] (saraf konduktor) | [[Kinetic Core]] | Pukulan melepaskan tembakan piston berdaya tembus benteng; energi benturan dapat disimpan untuk ledakan beruntun |
| **Zero-G Thruster Greaves** | Kaki Mekanik + Pegas Torsi + Nozzle Gravitasi | [[Titanium]] (rangka) + [[Aetherium Shard]] (nozzle) + [[Iridium]] (sendi peredam) | [[Gravity Core]] / [[Spatial Core]] | Memungkinkan lompatan multi-arah di udara, lari di dinding vertikal, serta tendangan berakselerasi *Weight-Inversion* |
| **Astral Pinion-Wings** | Sayap Mekanis Punggung + Engsel Bulu-Bilah Lepas-Pasang | [[Starlight Steel]] (bulu bilah) + [[Nebulite]] (membran adaptif) + [[Mythril]] (rangka sayap) | [[Spatial Core]] / [[Stellar Core]] | Berfungsi untuk terbang singkat, menjadi perisai pelindung, sekaligus menembakkan rentetan bulu bilah otonom |

---

### D. Autonomous & Puppetry (*Entitas Otonom, Swarm & Boneka Tempur*)
Kreasi yang bergerak tanpa harus terus-menerus digenggam—dikendalikan lewat benang mana, medan gravitasi, atau kesadaran *Ego* mandiri.

| Contoh Kreasi | Form + Functional Module | Sinergi Material (`01-Metals`) | Sinergi Core (`03-Cores`) | Sifat & Konsep Kerja |
| :--- | :--- | :--- | :--- | :--- |
| **Orbital Void-Coffin** | Peti Mati Melayang + Rantai Pengikat + Pintu Ruang Vakum | [[Voidsteel]] (dinding dalam) + [[Dark Iron]] (rangka luar) + [[Meteoric Iron]] (rantai jangkar) | [[Void Core]] / [[Gravity Core]] | Melayang mengikuti pemilik sebagai perisai masif, gudang senjata ekstra, atau menjebak musuh di dalam ruang *Null* pemakan sihir |
| **Myriad Star-Needle Swarm** | Sekawanan 24–64 Jarum Mikro + Medan Penarik Magnetik | [[Starlight Steel]] (jarum) + [[Aetherium Shard]] (inti kendali) + [[Silver]] (pelapis anti-kutukan) | [[Spatial Core]] / [[Aether Core]] | Menyerang serempak dari segala arah, membentuk formasi jaring, atau mengorbankan sebagian jarum untuk efek *Fragile-Nova* |
| **Soul-Thread Automaton** | Boneka Marionette + Sendi Engsel Presisi + Benang Konduktor | [[Bloodstone Iron]] (rangka hidup) + [[Iron]] (penstabil sendi) + [[Gold]] (benang rune) | [[Sanguine Core]] / [[Kinetic Core]] | Bertarung berdampingan sebagai duplikat gerakan pemilik; dapat ditanamkan trait *Ego / Personality* untuk aksi otonom penuh |

---

### E. Wearable Weapons (*Senjata Sandang & Busana Tempur*)
Menghapus batas antara pakaian/armor ([[Wiki Armor & Gear - Master Index]]) dan senjata—setiap gerakan tubuh menjadi tebasan atau tangkisan alami.

| Contoh Kreasi | Form + Functional Module | Sinergi Material (`01-Metals`) | Sinergi Core (`03-Cores`) | Sifat & Konsep Kerja |
| :--- | :--- | :--- | :--- | :--- |
| **Razor-Heel Kick-Blades** | Sepatu Tempur + Bilah Tumit Pegas + Engsel Kunci Putar | [[Titanium]] (sol ringan) + [[Tungsten]] (bilah tumit) + [[Mythril]] (jalur angin) | [[Kinetic Core]] | Setiap tendangan memicu pegas bilah memanjang seketika, memberi daya potong berat pada seni bela diri kecepatan tinggi |
| **Living Nebulite War-Cloak** | Jubah Logam Cair + Alur Sirkuit Morphing | [[Nebulite]] (kain logam cair) + [[Chronosteel]] (kancing temporal) + [[Silver]] (pinggiran) | [[Spatial Core]] / [[Temporal Core]] | Berubah seketika dari jubah pelindung menjadi sayap duri, tentakel penangkap, atau pedang panjang mengikuti kehendak pemilik |

---

### F. Containers & Traps (*Wadah Taktis, Bom Alkimia & Perangkap Medan*)
Kreasi bagi ahli strategi dan *Gadgeteer* yang mengubah ruang pertempuran itu sendiri menjadi senjata.

| Contoh Kreasi | Form + Functional Module | Sinergi Material (`01-Metals`) | Sinergi Core (`03-Cores`) | Sifat & Konsep Kerja |
| :--- | :--- | :--- | :--- | :--- |
| **Neutronium Snare-Sphere** | Bola Perangkap + Pegas Pembuka + Pengunci Gravitasi | [[Neutronium]] (inti) + [[Iridium]] (cangkang) + [[Titanium]] (sirip lempar) | [[Gravity Core]] | Ringan saat dilempar berkat *Weight-Inversion*, lalu mengaktifkan massa bintang neutron saat menyentuh tanah untuk menjepit musuh di tempat |
| **Cryo-Magma Flask Bomb** | Wadah Dua-Kamar + Sekat Pecah Tekanan | [[Magmaite]] (kamar A) + [[Froststeel]] (kamar B) + [[Iridium]] (dinding luar) | [[Thermal Core]] / [[Stabilizer Core]] | Sekat internal pecah saat benturan, memicu reaksi inkompatibilitas *Thermal Shock* terarah menjadi ledakan uap kristal (*Fragile-Nova*) |
| **Dimensional Mimic-Box** | Peti Stasis + Engsel Dimensi + Segel Pemakan Sihir | [[Voidsteel]] (ruang dalam) + [[Primordial Ore]] (kunci hukum) + [[Adamantite]] (rangka) | [[Void Core]] / [[Spatial Core]] | Menelan proyektil musuh atau menyimpan serangan penuh (*Stored-Action*) untuk dimuntahkan kembali saat tutup peti dibuka |

---

## 3. Alur Merakit Kreasi Bebas di Bengkel

1. **Tentukan Siluet & Mekanisme**: Pilih wujud non-konvensional dan modul kinetik yang diinginkan menggunakan [[Template - Custom Creation]].
2. **Validasi Logam & Core**: Pastikan material dari [[Wiki Logam - Master Index]] dan modul `03-Cores/` memenuhi aturan suhu & polaritas pada [[Sistem Kompleksitas Metalurgi]].
3. **Tanamkan Behavioral Trait**: Pilih 1–3 sifat unik dari [[Library Sifat & Perilaku (Trait Matrix)]] sesuai kapasitas *Rarity* dan batas `Volatility`.
4. **Uji Stabilitas & Quirk**: Setiap kreasi non-konvensional dengan kompleksitas tinggi berpeluang memunculkan *Quirk* unik atau kesadaran awal saat melewati fase upgrade `+16` s/d `+99` ([[Konsep Game Engine]]).

---

## Navigasi Terkait
- [[Hukum Keterbatasan & Kemustahilan]] — Kurva Kebebasan Terbalik & 4 Hukum Kemustahilan
- [[Library Sifat & Perilaku (Trait Matrix)]] — Katalog lengkap sifat Reactive, Sentient, & Conceptual
- [[Template - Custom Creation]] — Template pencatatan ide senjata/gear bebas
- [[Arsitektur Trinity - Core Metal Weapon]] — Hubungan `Core × Metal × Form`
- [[Wiki Armor & Gear - Master Index]] — Katalog Armor 3-Lapis, Shields, Accessories & Tools
- [[Wiki Logam - Master Index]] — Indeks 25 logam lintas asal
- [[Konsep Game Engine]] & [[Flowchart & Core Loop]]
