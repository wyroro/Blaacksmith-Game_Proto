---
title: "Sistem Leveling & Spesialisasi Langka"
status: "Active"
tags:
  - gamedev
  - blacksmith
  - leveling
  - hidden-classes
---

# Sistem Leveling (1–100) & Spesialisasi Ultra-Langka

> [!abstract] Penguasaan Sejati Tidak Bisa Di-Grinding
> Dalam [[Konsep Game Engine|Blacksmith & Crafting Game Engine]], seorang pandai besi tidak bisa mencapai puncak hanya dengan memproduksi ribuan belati [[Iron]] secara mekanis. Kenaikan level dari **Lvl 1 menuju Lvl 100** dirancang untuk menghargai **presisi, keberanian bereksperimen, pembuktian karya di medan perang, dan keberhasilan menaklukkan Ujian Kenaikan Tingkat (*Breakthrough Trial*)**.

---

## 1. Mekanik Naik Level (`Lvl 1 → Lvl 100`)

### A. Tiga Sumber Pengalaman (*XP*) Penempa

| Sumber XP | Mekanik Perolehan | Tujuan Desain |
| :--- | :--- | :--- |
| **1. Precision XP** | Diperoleh dari eksekusi presisi saat penempaan: ketepatan suhu tungku (`T1–T5`), ritme palu harmonis, kualitas *quenching* ([[Wiki Katalis & Media Pendingin]]), hasil *Masterwork*, serta keberhasilan *Anomaly Forging* | Menghargai keahlian tangan dan pemahaman teknis, bukan sekadar kuantitas klik |
| **2. Insight from Failure XP** | Diperoleh ketika eksperimen paduan baru, selisih `ΔT`, atau konflik polaritas gagal menjadi *Unstable Blend* atau *Shattered / Slag* ([[Sistem Kompleksitas Metalurgi]]) | Mendorong pemain berani bereksperimen dengan logam inkompatibel tanpa merasa usaha terbuang percuma |
| **3. Battle-Tested XP** | Mengalir balik secara otomatis (*Chronicle Feedback*) saat senjata, zirah, atau alat bertanda tangan penempa dipakai bertarung (mengalahkan monster/Boss, bertahan di tambang ekstrem) | Menghubungkan bengkel langsung dengan ekosistem petualangan dan ekonomi pemain/NPC |

---

### B. Aturan *Diminishing Returns* (Anti-Grinding Logam Rendah)

> [!warning] Hukum Kejenuhan Material (*Material Saturation Rule*)
> Menempa logam jauh di bawah peringkatmu tidak lagi mengasah kemampuanmu. **Pemain tidak dapat melakukan grinding logam `T1` (seperti [[Copper]] atau [[Iron]]) untuk menembus level tinggi!**

| Selisih Tier Logam vs Rank Penempa | Pengali *Precision XP* | Aturan *Insight from Failure XP* |
| :--- | :---: | :--- |
| **Sesuai Rank atau Lebih Tinggi (`≥ 0`)** | **`100% – 150%`** *(Bonus Risiko)* | Penuh untuk kombinasi baru (*First-Time Discovery*) |
| **1 Tier di Bawah Rank (`-1`)** | **`35%`** *(Menurun bertahap per 10 item)* | Hanya `25%` jika memakai variabel katalis/rune baru |
| **2+ Tier di Bawah Rank (`≤ -2`)** | **`0%`** *(Nol XP — hanya menghasilkan produk/koin)* | **`0%`** — mengulang kegagalan yang sama `>3x` tidak lagi memberi *Insight XP* |

---

### C. Hadiah Kenaikan Level: `+1 Forge Point` per Level
Setiap kenaikan level (total **99 *Forge Points*** dari `Lvl 1` ke `Lvl 100`, ditambah `1` titik awal *Apprentice Hearth* = **100 Poin**) dialokasikan ke dalam peta radial [[The Forge Constellation (Passive Web)]] untuk membuka *Small Nodes*, *Notable Nodes*, *Relic Sockets*, hingga *Keystone Nodes* lintas 5 sektor ([[Hierarki & Spesialisasi Penempa]]):
- **Thermal Control**: Menstabilkan suhu tungku & memperkecil penalti selisih `ΔT`.
- **Hammer Precision**: Memperluas jendela *Masterwork* dan mengurangi retak mikro saat *folding*.
- **Runic Sensitivity**: Menaikkan efisiensi *Mana Conductivity* & menekan risiko *Mana Backlash* ([[Wiki Rune & Ukiran]]).
- **Volatility Mastery**: Mengurangi skor *Alloy Instability Score* (`AIS`) dan memperlebar *Critical Instability Window* untuk *Anomaly Forging*.
- **Relay & Chronicle Synergy**: Memperbesar bonus estafet kolaborasi *Multi-Smith Relay Forging* dan laju *Battle-Tested XP*.

---

## 2. Peta Progresi Level `1–100` & Ujian Kenaikan Tingkat (*Breakthrough Trial*)

Pada setiap ujung rentang level (`Lvl 10`, `25`, `45`, `70`, `90`), XP akan **terkunci (*Hard Level Cap*)**. Penempa wajib menyelesaikan **Ujian Kenaikan Tingkat (*Breakthrough Trial*)** untuk naik ke peringkat berikutnya:

```mermaid
flowchart LR
    R1["Apprentice\n(Lvl 1–10 | T1)"] -->|Trial I| R2["Journeyman\n(Lvl 11–25 | T1-T2)"]
    R2 -->|Trial II| R3["Master Artisan\n(Lvl 26–45 | T2-T3)"]
    R3 -->|Trial III| R4["Grandmaster\n(Lvl 46–70 | T3-T4)"]
    R4 -->|Trial IV| R5["Mythic-Smith\n(Lvl 71–90 | T4)"]
    R5 -->|Trial V| R6["Forge-Ascendant\n(Lvl 91–100 | T5)"]
```

| Peringkat (*Rank*) | Rentang Level | Batas Tungku & Upgrade | Fitur Utama yang Terbuka | Ujian Kenaikan Tingkat (*Breakthrough Trial* untuk Menembus Cap) |
| :--- | :---: | :---: | :--- | :--- |
| **1. Apprentice** | `Lvl 1 – 10` | `T1` / `+15` | Peleburan dasar ([[Iron]], [[Copper]], [[Silver]], [[Gold]]), *Pine-Resin Oil*, & *Coin Smelting* dasar | **Trial I (`Lvl 10 → 11`) — *The First Resonance***: Menempa senjata modular `T1` dengan *inlay* penghantar mana (setara [[Gilded Militia-Blade]]) mencapai kualitas *Masterwork* dan mengujinya dalam pertempuran |
| **2. Journeyman** | `Lvl 11 – 25` | `T1 – T2` / `+35` | *Blast/Runic Forge*, logam `T2` ([[Titanium]], [[Mythril]], [[Froststeel]], [[Meteoric Iron]]), pilih **Spesialisasi Utama**, & ukir Rune dasar | **Trial II (`Lvl 25 → 26`) — *Taming the Wild Vein***: Menempa gear `T2` bermodul *Core* atau paduan ber-`Volatility ≥ 35` ([[Dark Iron]] / [[Bloodstone Iron]]) hingga `+25` tanpa cacat struktural |
| **3. Master Artisan** | `Lvl 26 – 45` | `T2 – T3` / `+60` | *Magma/Dragonfire Crucible*, logam `T3` ([[Tungsten]], [[Orichalcum]], [[Magmaite]], [[Adamantite]]), Armor 3-Lapis, & *Overclock* (`+36–+60`) | **Trial III (`Lvl 45 → 46`) — *Trial of Fire & Pressure***: Menempa mahakarya `T3` berbahan [[Adamantite]] atau paduan lintas-asal tanpa bantuan *Relay*, lalu membuktikannya melawan Boss atau Hazard `T3` |
| **4. Grandmaster** | `Lvl 46 – 70` | `T3 – T4` / `+85` | *Astral / Plasma Star-Kiln*, **Anomaly Forging**, *Soul-Infusion*, pilih **Spesialisasi Sekunder**, & *Ascension* (`+61–+85`) | **Trial IV (`Lvl 70 → 71`) — *Defying Polarity***: Melakukan **Anomaly Forging** sukses dari dua logam inkompatibel (mis. [[Magmaite]] + [[Froststeel]] atau [[Solarite]] + [[Lunar Silver]]) di depan Dewan Grandmaster tanpa menghasilkan *Slag* |
| **5. Mythic-Smith** | `Lvl 71 – 90` | `T4` / `+99` | Menaklukkan **Point of No Return** ([[Hukum Keterbatasan & Kemustahilan]]), material ekstrem ([[Calamity Ore]], [[Neutronium]], [[Nebulite]]), & upgrade menuju `+99` | **Trial V (`Lvl 90 → 91`) — *The Unforgiving Anvil***: Menyelesaikan mahakarya `+99 Apex Masterwork` dari material `Extraterrestrial` / `Mythos` (*Barter Tier 3*) yang diakui sejarah (*Battle-Tested* melawan entitas Mythos) |
| **6. Forge-Ascendant** | `Lvl 91 – 100` | `T5` / `+99` *(Conceptual)* | **Penantang *God of Blacksmiths*** — *Singularity Anvil*, menempa artefak **Hukum Tunggal (`1-of-1`)**, & ritual **Primordial Restoration** | **Apex Trial (`Lvl 100`) — *Crown of the First Spark***: Menempa satu artefak `1-of-1` baru yang tercatat di *World Singularity Registry* ATAU memulihkan satu pecahan [[Primordial Weapons - The Unforged]] |

---

## 3. Empat Spesialisasi Ultra-Langka (*Hidden & Forbidden Disciplines*)

Berbeda dari 5 cabang spesialisasi resmi di [[Hierarki & Spesialisasi Penempa]], keempat disiplin terlarang/tersembunyi ini **tidak dapat dipilih lewat menu guild**. Mereka hanya terbuka melalui insiden langka, pengorbanan nyata, dan pembuktian nyali terhadap [[Hukum Keterbatasan & Kemustahilan]]:

| Spesialisasi Ultra-Langka | Syarat Tersembunyi (*Unlock Trigger*) | Kemampuan Eksklusif | Risiko / Harga yang Dibayar (*Mandatory Trade-Off*) | Material & Relik Terkait |
| :--- | :--- | :--- | :--- | :--- |
| **1. Calamity-Tamer** *(Penjinak Bencana)* | Selamat hidup-hidup dari *Local Disaster Event* di bengkel saat menempa [[Calamity Ore]], lalu berhasil menyelesaikan 1 mahakarya *Calamity* dari sisa kawah bengkel tanpa menyerah | Mengubah radiasi destruktif *Aura of Ruin* menjadi aura ofensif terarah (`-25 AIS` khusus elemen `Calamity/Entropy`) dan mengunci ledakan [[Calamity-Flask]] / [[Calamity Censer-Flail]] tanpa merusak pemilik | **Ruin-Touched Hands**: Seluruh alat tempa kelas `T1–T2` langsung lapuk dalam hitungan jam bila disentuh; reputasi diburu/dilarang beroperasi terbuka di kerajaan *Ordo Cahaya* | [[Calamity Ore]], [[Bloodstone Iron]], [[Voidsteel]] |
| **2. Defect-Alchemist (*Kintsugi*)** *(Alkemis Retakan Emas)* | Mengalami kegagalan *Point of No Return* / retak fatal pada mahakarya `Epic+` atau [[Adamantite]], lalu menolak membuangnya—menambal retakan dengan [[Gold]] / [[Orichalcum]] & *Philosopher's Dust* hingga melewati stat awal | Mengubah cacat *Unstable Blend* dan retakan permanen menjadi **Urat *Kintsugi*** yang justru menambahkan `+1` slot Rune *Gold-Conduit*, menaikkan *Critical Damage*, dan memicu efek *Fragile-Nova* terkendali | **Imperfection Vow**: Penempa tidak lagi memperoleh bonus untuk karya "mulus sempurna"; seluruh ciptaannya memikul garis sambungan sensitif yang menerima bonus kerusakan jika dihantam tepat di titik retaknya | [[Adamantite]], [[Gold]], [[Orichalcum]], [[Tungsten]] |
| **3. Ego-Whisperer** *(Pembisik Jiwa Logam)* | Berhasil menenangkan *Ego Clash* ekstrem pada *Soul-Infusion* (seperti *Adaptive Ego: The Critic* atau [[Sanguine Spine-Whip]]) serta membawa minimal `3` senjata ber-ingatan [[Iron]] hingga fase evolusi *Chronicle* | Mampu berkomunikasi langsung dengan kesadaran senjata, membentuk watak *Ego* kustom ([[Library Sifat & Perilaku (Trait Matrix)]]), membangkitkan *Autonomous Assist*, hingga bernegosiasi dengan kehendak artefak `1-of-1` | **Symbiotic Empathy**: Merasakan rasa sakit fisik/mental setiap kali senjata ciptaannya rusak atau diperlakukan buruk oleh pemiliknya; kehilangan efisiensi pada logam *inert* tanpa sejarah | [[Iron]], [[Bloodstone Iron]], [[Orichalcum]], [[Wiki Enchantment & Soul-Infusion]] |
| **4. Star-Splicer** *(Penyambung Bintang)* | Berhasil menyambung material `Extraterrestrial` ekstrem ([[Neutronium]], [[Solarite]], [[Lunar Silver]], atau [[Aetherium Shard]]) melewati batas `ΔT ≥ 3` dengan *Liquid Starlight* / *Primordial Ash*, dan pernah menyentuh fragmen [[Primordial Weapons - The Unforged]] | Membuka *Cosmic Cross-Splicing* (memangkas penalti lintas-asal & gravitasi ekstrem pada `T4–T5`), menyelaraskan dua kutub langit tanpa meledak, serta menjadi kunci utama ritual restorasi [[Primordial Weapons - The Unforged]] | **Star-Burn & Cosmic Aggro**: Panas dan radiasi astral permanen pada tubuh penempa membuat logam `T1` mudah meleleh tak sengaja saat disentuh; keberadaannya terus dipantau entitas *Cosmic* | [[Neutronium]], [[Solarite]], [[Lunar Silver]], [[Primordial Ore]], [[Primordial Weapons - The Unforged]] |

---

## Navigasi Terkait
- [[The Forge Constellation (Passive Web)]] — Peta Radial 100 Poin bergaya *Path of Exile*, 4 Jenis Node (*Relic Sockets*), & 4 *Outer Rim Keystones*
- [[Hierarki & Spesialisasi Penempa]] — 6 Peringkat, 5 Spesialisasi Resmi, & *Multi-Smith Relay Forging*
- [[Hukum Keterbatasan & Kemustahilan]] — *Inverse Freedom Curve*, *Point of No Return*, & *Finality Lock*
- [[Sistem Kompleksitas Metalurgi]] — *Alloy Instability Score* (AIS) & *Anomaly Forging*
- [[Primordial Weapons - The Unforged]] — Target tertinggi *Forge-Ascendant* & *Star-Splicer*
- [[Wiki Katalis & Media Pendingin]] | [[Wiki Rune & Ukiran]] | [[Wiki Enchantment & Soul-Infusion]]
- [[00-START-HERE]]
