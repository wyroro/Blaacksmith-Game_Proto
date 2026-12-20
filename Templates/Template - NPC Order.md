---
order_title: "{{title}}"
client_name: ""
faction: "" # The Ironbound Guild | The Crater Scavengers | The Leyline Conclave | The Sovereign Courts | The Astral Wardens
tier: "Standard Commission" # Standard Commission | Expedition Contract | Sovereign Request
problem_description: ""
recommended_materials: []
reward_type: "" # Coin | Mana Stone / Ore Share | Barter / Renown / Singularity Access
failure_consequence: "" # Contoh: -15 Renown, Penalti Ganti Rugi, atau Kematian Permanen NPC
tags:
  - npc-order
  - quest
  - blacksmith
  - template
---

# {{title}}

> [!quote] Permintaan Klien (`client_name`)
> *"Dialog pembuka dari NPC yang menjelaskan masalah tempur, monster, atau bahaya tambang yang sedang ia hadapi—tanpa menyebutkan angka stat mentah."*

---

## 1. Ringkasan Kontrak

| Parameter | Detail |
| :--- | :--- |
| **Klien** | `Nama NPC & Peran` |
| **Faksi** | `Nama Faksi` (lihat [[Faksi & Wilayah Dunia]]) |
| **Tipe Pesanan** | `Standard Commission / Expedition Contract / Sovereign Request` ([[Sistem NPC Customer & Order Bengkel]]) |
| **Kondisi Dunia Aktif** | `Normal / Meteor Shower / Total Eclipse / Leyline Surge / Calamity Drift / Dimensional Fracture` ([[Siklus Dunia & World Events]]) |
| **Jenis Imbalan** | `Coin / Mana Stone / Barter & Renown` ([[Sistem Ekonomi & Lokasi Mining]]) |

---

## 2. Diagnosis Masalah & Opsi Solusi Kreatif

- **Inti Masalah**: Penjelasan rinci mengenai bahaya lingkungan (*Thermal*, *Cryo*, *Radiation*, *Anti-Magic*, *Weight*) atau sifat musuh yang dihadapi NPC.
- **Material & Modul yang Direkomendasikan**:
  - Logam (`01-Metals/`): `[[Logam 1]]`, `[[Logam 2]]`
  - Katalis / Rune (`07-Enchantments-and-Catalysts/`): `Flux / Quench / Rune`
  - Pendekatan Alternatif (*Kitbashing / Armor*): Solusi non-konvensional yang tetap valid menyelesaikan masalah klien.

---

## 3. Hasil *Living Feedback Loop*

| Skenario Hasil | Dampak Terhadap Bengkel & Dunia |
| :--- | :--- |
| **Sukses Sempurna (*Masterwork / Tepat Sasaran*)** | NPC selamat, mengalirkan *Battle-Tested XP* maksimal, membawa bonus drop langka, & menaikkan *Faction Renown* |
| **Sukses Parsial (*Berfungsi namun Berisiko*)** | Misi selesai dengan luka; imbalan penuh dibayar tetapi *Battle-Tested XP* & bonus drop berkurang |
| **Gagal / Cacat (*Gear-Jam / Overheat / Salah Polaritas*)** | Penurunan *Renown*, rumor buruk di guild, hingga **kematian permanen NPC** sesuai `failure_consequence` |

---

## Navigasi
- Sistem Pesanan: [[Sistem NPC Customer & Order Bengkel]]
- Faksi Dunia: [[Faksi & Wilayah Dunia]]
- Event Dunia: [[Siklus Dunia & World Events]]
- Beranda Vault: [[00-START-HERE]]
