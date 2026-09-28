# Spirit Labyrinth: Ring of Ascension

## 🎮 Game Overview

**Spirit Labyrinth: Ring of Ascension** adalah game 2D Action Roguelite yang terinspirasi dari Soul Land dan Hades. Jelajahi labirin prosedural yang luas dan membingungkan, kalahkan monster, kumpulkan Spirit Ring, dan naik ke puncak kekuatan!

## 🌟 Fitur Utama

### 🏰 Labirin Maze yang Besar & Membingungkan
- **Ukuran Dinamis**: Maze membesar setiap lantai (15x15 hingga 42x42 cells)
- **Fog of War**: Area yang belum dijelajahi tertutup awan gelap
- **Teleport Trap**: Perangkap teleport yang bisa mengirim Anda ke jalan buntu
- **Death Pits**: Area berbahaya yang memberikan damage
- **Procedural Generation**: Setiap run menghasilkan maze yang unik

### ⚔️ Sistem Combat yang Smooth
- **Movement Smooth**: Acceleration-based movement tanpa stutter
- **Dash dengan I-Frames**: Dodge serangan dengan dash yang memiliki invincibility frames
- **Combo System**: Combo counter untuk reward performa tinggi
- **Hitstop & Screen Shake**: Feedback visual yang satisfying saat attack
- **Damage Numbers**: Visual feedback untuk setiap damage

### 💍 Spirit Ring System (Fitur Inti)
- **6 Tier Ring**: White → Yellow → Purple → Black → Red → Gold
- **RNG Berbasis Performa**: Performa Anda menentukan kualitas ring
- **Element System**: 6 elemen (Fire, Water, Wind, Shadow, Light, Earth)
- **Skills per Ring**: Setiap ring tier 3+ memiliki skill unik
- **Corruption System**: Ring bisa corrupted (+50% stats tapi ada efek negatif)
- **Fusion System**: Gabungkan 2 ring tier sama untuk upgrade

### 👹 Monster & Boss
- **4 Tipe Monster**: Spirit Wolf, Vine Crawler, Crystal Bat, Shadow Wisp
- **Mini-Boss**: Ancient Treant (setiap 5 lantai)
- **Final Boss**: Spirit Emperor (lantai 10)
- **Smart Pathfinding**: Monster mengikuti jalur maze dengan benar
- **Scaling Difficulty**: Monster semakin kuat setiap lantai

### 🎯 Sistem Performa (Performance Score)
```
PS = (ComboScore × 0.30) + (NoHitBonus × 0.40) 
   + (SpeedScore × 0.20) + (DamageScore × 0.10)
```
- **Combo Score**: Max combo / 50
- **No Hit Bonus**: Bonus jika tidak terkena damage
- **Speed Score**: Selesai cepat = skor lebih tinggi
- **Damage Score**: Damage dealt / monster HP

### 🏛️ Meta Progression (Temple of Spirits)
- **Soul Shards**: Mata uang permanen dari setiap run
- **Permanent Upgrades**:
  - Vitality: +10 Max HP per level
  - Strength: +1 STR per level
  - Luck: +1 LUCK per level
  - Swift Dash: +0.05s i-frames
  - Ring Slots: +1 slot ring (max 9)

### 🎨 Visual & Audio
- **Biome System**: 5 biome berbeda (Spirit Forest, Crystal Cave, Ancient Ruins, Void Abyss, God Domain)
- **Particle Effects**: Trail, glow, dan efek visual untuk setiap aksi
- **Dynamic Camera**: Smooth follow dengan look-ahead dan zoom dinamis
- **Procedural Audio**: Sound effects dibuat secara real-time (tidak perlu file audio)
- **Ambient Particles**: Partikel atmosferis untuk setiap biome

## 🎮 Controls

| Input | Aksi |
|-------|------|
| **WASD** | Gerak |
| **Left Click** | Attack (kombo 3-hit) |
| **Right Click** | Skill Ring Slot 1 |
| **Q** | Skill Ring Slot 2 |
| **Space** | Dash (i-frame 0.3s) |
| **R** | Ultimate (butuh ring T5+) |
| **E** | Interact (portal, chest, retreat) |
| **Tab** | Buka Ring Menu |
| **Escape** | Exit Run (kembali ke Temple) |
| **M** | Toggle Sound |

## 🎯 Objective

1. **Jelajahi Maze**: Temukan jalan melalui labirin yang membingungkan
2. **Kalahkan Monster**: Bersihkan setiap room dari monster
3. **Kumpulkan Ring**: Dapatkan Spirit Ring dari monster yang dikalahkan
4. **Cari Exit Portal**: Setelah semua monster mati, cari portal ke lantai berikutnya
5. **Retreat Portal**: Di room awal ada portal untuk exit run (keep 50% shards)
6. **Kalahkan Boss**: Di lantai 10, kalahkan Spirit Emperor untuk menang!

## 📊 Statistik Karakter

### Stat Dasar
- **STR (Strength)**: +damage fisik
- **AGI (Agility)**: +speed, +crit chance, +dodge
- **INT (Intelligence)**: +damage sihir, +max MP
- **VIT (Vitality)**: +max HP, +defense
- **LUCK (Luck)**: +peluang ring tier tinggi, +drop rate

### Stat Turunan
```
Max HP      = 100 + (VIT × 10)
Max MP      = 50 + (INT × 5)
Attack      = 10 + (STR × 2)
Magic Power = 10 + (INT × 2)
Crit Chance = 5% + (AGI × 0.5%)
Dodge       = 3% + (AGI × 0.3%)
Move Speed  = 200 + (AGI × 2) px/s
```

## 💡 Tips & Tricks

1. **Performa Tinggi = Ring Lebih Bagus**
   - Jangan terkena damage (No Hit Bonus 40%)
   - Buat combo tinggi (Combo Score 30%)
   - Selesai cepat (Speed Score 20%)

2. **Kelola Resource**
   - Ambil health pickup (hijau) dan MP pickup (biru)
   - Buka chest untuk reward tambahan
   - Gunakan retreat portal jika HP rendah

3. **Hindari Trap**
   - Teleport trap (ungu) bisa mengirim ke jalan buntu
   - Death pits (merah) memberikan damage terus-menerus
   - Perhatikan warning indicator

4. **Gunakan Compass**
   - Setelah semua monster mati, compass muncul di atas
   - Compass menunjuk ke exit portal
   - Ikuti arah compass untuk menemukan jalan keluar

5. **Build Diversity**
   - Coba kombinasi ring berbeda
   - Element advantage: Fire > Vine, Light > Shadow, dll
   - Upgrade meta progression untuk permanent boost

## 🎨 Spirit & Traits

### 5 Spirit Awal
| Spirit | Element | Bonus | Weakness |
|--------|---------|-------|----------|
| Phoenix | Fire | +10% Fire DMG | -5% Water DEF |
| Abyss | Shadow | +10% Dodge | -10% Max HP |
| Tempest | Wind | +15% Move Speed | -10% DMG |
| Gaia | Earth | +20% Max HP | -10% Speed |
| Radiant | Light | +10% Healing | -15% Night DMG |

### 4 Traits
| Trait | Bonus | Weakness |
|-------|-------|----------|
| Bloodlust | +15% DMG | -10% DEF |
| Fragile Genius | +20% INT | -15% HP |
| Iron Will | +10% DEF | -5% Speed |
| Lucky Star | +20% LUCK | -10% STR |

## 🏆 Scoring System

### Performance Score (PS)
- **0-30**: Ring Tier 1-2 (Common)
- **30-50**: Ring Tier 2-3 (Uncommon)
- **50-70**: Ring Tier 3-4 (Rare)
- **70-85**: Ring Tier 4-5 (Epic)
- **85-100**: Ring Tier 5-6 (Legendary)

### Pity System
- 20 kills tanpa T4+ → Boost chance T4-T6
- 40 kills tanpa T4+ → Guaranteed T4+

## 🎵 Audio System

Game menggunakan **procedural audio** - semua sound effects dibuat secara real-time menggunakan Web Audio API. Tidak perlu file audio eksternal!

- Hit sounds
- Critical hit sounds
- Dash sounds
- Monster death sounds
- Ring absorption fanfare
- UI clicks
- Portal sounds
- Boss appearance
- Victory fanfare
- Death sound

## 🚀 Cara Menjalankan

### Development
```bash
npm install
npm run dev
```

### Build
```bash
npm run build
```

File output ada di `dist/` - bisa di-host di static server manapun.

## 🎯 Roadmap

- [x] Core gameplay loop
- [x] Procedural maze generation
- [x] Spirit Ring system
- [x] Combat system
- [x] Meta progression
- [x] Fog of war
- [x] Teleport traps
- [x] Death pits
- [x] Smart monster pathfinding
- [x] Smooth movement
- [x] Visual effects
- [x] Procedural audio
- [ ] Multiplayer co-op
- [ ] More biomes
- [ ] More boss types
- [ ] Achievement system
- [ ] Daily challenges

## 📝 Credits

**Game Design & Development**: Senior Game Developer Implementation
**Inspiration**: Soul Land (Douluo Dalu) + Hades
**Engine**: React + TypeScript + HTML5 Canvas
**Audio**: Web Audio API (Procedural)

## 🎮 Enjoy the Game!

Selamat menjelajahi Spirit Labyrinth! Semoga beruntung mendapatkan Gold Tier Ring! 💍✨

---

**Version**: 1.0.0  
**Last Updated**: 2026  
**Platform**: Web Browser (Chrome, Firefox, Edge, Safari)
