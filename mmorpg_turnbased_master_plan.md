# Master Plan & Blueprint AI Agent: Chaos Creator

Dokumen ini adalah **Single Source of Truth (SSOT)** untuk membangun **Chaos Creator**, sebuah game **Offline Single-Player 2D Turn-Based RPG** bertema **Anime Isekai** dengan gaya **Pixel Art** dan tempo bertarung **santai**. Simpan file ini di root repositori proyek Anda (`MASTER_PLAN.md`) dan jadikan rujukan wajib di setiap sesi *vibe coding* agar agen AI tetap konsisten, modular, dan tidak keluar jalur.

## Identitas Game (Terkunci)

| Parameter | Spesifikasi |
| :--- | :--- |
| **Nama Game** | **Chaos Creator** |
| **Genre & Mode** | Offline Single-Player 2D Turn-Based RPG (Story & Character Journey) |
| **Tema Dunia** | Anime Isekai (protagonis yang terlempar ke dunia fantasi, menapaki perjalanan dari petualang pemula sambil membangkitkan kekuatan *Chaos*) |
| **Gaya Visual** | 2D Pixel Art (gaya JRPG 16-bit, *crisp pixel rendering*) |
| **Kecepatan Bertarung** | Santai (*Classic Turn-Based* — **tanpa countdown timer**, pemain bebas berpikir tiap giliran) |
| **Penyimpanan** | 100% Offline (Save/Load lokal di browser + Export/Import file `.json`) |

## 1. Aturan Ketat untuk AI Agent (Guardrails)

Setiap agen AI yang mengerjakan kode di repositori ini **wajib** mematuhi aturan berikut:

1. **100% Offline & Client-Side**: Dilarang menambahkan backend server, database eksternal, sistem login/akun, WebSocket, atau fitur multiplayer/mabar. Semua data dan progres berjalan lokal di perangkat pemain.
2. **Dilarang Scope Creep**: Kerjakan **hanya** task yang diminta pada fase aktif. Jangan menambahkan sistem baru (seperti crafting kompleks, mini-game memancing, puluhan cabang ending, atau efek 3D) sebelum fase aktif lulus *Definition of Done*.
3. **Pemisahan Ketat Logic vs UI (Pure Engine Pattern)**:
   - `src/engine/` berisi logika murni TypeScript (perhitungan combat, giliran, quest, inventory, save/load) **tanpa** ketergantungan React, DOM, atau Canvas agar mudah di-unit-test.
   - `src/renderer/` hanya bertugas menggambar tilemap dan sprite pixel art di Canvas.
   - `src/components/` & `src/scenes/` hanya menangani tampilan UI/HUD React dan meneruskan input pemain ke engine/store.
4. **Data-Driven Content**: Semua naskah dialog cerita, daftar quest, data monster, skill, item, dan layout peta wajib disimpan terpisah di `src/data/`, bukan di-hardcode di dalam fungsi combat atau komponen React.
5. **Standar Pixel Art Wajib**: Setiap Canvas wajib mengatur `ctx.imageSmoothingEnabled = false` dan CSS `image-rendering: pixelated` agar sprite pixel art selalu tajam dan tidak pernah buram (*blurry*).
6. **Tidak Menghapus Fitur Lama**: Sebelum mengubah file yang sudah berjalan, baca seluruh isi file tersebut dan pastikan fitur dari fase sebelumnya tetap berfungsi.
7. **Wajib Verifikasi**: Di akhir setiap sub-fase, sertakan langkah verifikasi konkret (perintah `typecheck`/`test` dan skenario tes manual di browser) sebelum melanjutkan ke task berikutnya.

## 2. Visi Produk & Batasan MVP (Chapter 1 Vertical Slice)

### Core Gameplay Loop (Perjalanan Karakter)
1. **Eksplorasi & Narasi Isekai**: Pemain menjelajahi kota/desa dan peta dunia 2D, berbicara dengan NPC menggunakan dialog box bergaya anime JRPG, serta mengambil Main Quest & Side Quest.
2. **Pertarungan Turn-Based Santai**: Saat menjelajahi area liar atau dungeon, pemain menghadapi monster dalam pertarungan giliran klasik tanpa timer—memilih strategi antara serangan biasa, *Chaos Skill*, bertahan, atau memakai item.
3. **Progresi Karakter**: Menang pertarungan memberikan EXP, Gold, dan Loot -> naik level, membuka skill baru, membeli perlengkapan di toko desa, lalu melanjutkan alur cerita menuju Boss Chapter 1.

### Batasan Ruang Lingkup (In-Scope vs Out-of-Scope)

| Aspek | In-Scope (Target MVP — Chapter 1) | Out-of-Scope (Tunda Pasca-MVP) |
| :--- | :--- | :--- |
| **Dunia & Peta** | 3 area 2D Pixel Art: Desa Awal (*Starter Village*), Hutan Pinggiran, dan Dungeon Mini-Boss | Open world luas, siklus siang-malam dinamis, sistem cuaca |
| **Cerita & Dialog** | Dialog box JRPG (portrait pixel art + nama + teks bertahap), *Story Flags*, Main Quest Chapter 1 | Voice acting penuh, cutscene video, puluhan rute percabangan |
| **Sistem Combat** | Classic Turn-Based santai (tanpa timer), 1 Protagonis vs 1–3 monster, sistem *Chaos Gauge* sederhana | Real-time action combat, ATB terburu-buru, fitur PvP/Online |
| **Progresi & Ekonomi** | Level Up, stat dasar (`HP`, `MP`, `ATK`, `DEF`, `SPD`), 6–8 skill awal, Inventory, Equip senjata/armor, Shop & Inn | Crafting/alchemy kompleks, skill tree bercabang masif, gacha |
| **Save System** | 3 Slot Save Offline (`localStorage`/`IndexedDB`) + Export/Import file `.json` | Cloud save, sinkronisasi akun, leaderboard online |

## 3. Tech Stack Terkunci (Locked Stack)

Stack ini dipilih karena **ringan, 100% offline, dan sangat dikuasai oleh agen AI** sehingga minim bug konfigurasi. **AI Agent dilarang mengganti stack ini tanpa izin eksplisit pengguna.**

| Layer | Teknologi | Alasan Pemilihan untuk Vibe Coding |
| :--- | :--- | :--- |
| **Framework & Build** | Vite + React + TypeScript (Strict) | Hot-reload instan, sangat mudah membangun HUD, Dialog Box, & Menu RPG |
| **Styling UI** | Tailwind CSS | Cepat membuat jendela menu retro pixel art, HP/MP bar, dan layout responsif |
| **2D Pixel Renderer** | HTML5 Canvas 2D (Custom Tilemap) | Nol konflik lifecycle dengan React, penuh kendali atas *pixel-perfect rendering* |
| **State Management** | Zustand | Ringan dan bersih untuk state global karakter, inventory, quest, dan scene aktif |
| **Save Validation** | Zod | Memvalidasi struktur data Save JSON agar file save tidak rusak saat dimuat |
| **Offline Storage** | `localStorage` (dengan wrapper `SaveManager`) | Bekerja 100% offline tanpa setup server atau database |
| **Testing** | Vitest | Unit test cepat untuk memastikan formula combat, EXP, dan save/load akurat |

## 4. Struktur Direktori Proyek (Fixed Folder Map)

AI Agent wajib menempatkan file sesuai struktur ini agar proyek tidak berubah menjadi *spaghetti code*:

```text
chaos-creator/
├── MASTER_PLAN.md                 # Dokumen rujukan utama ini
├── package.json
├── public/
│   └── assets/                    # Aset pixel art (sprites, tilesets, portraits, audio)
└── src/
    ├── types/                     # Semua TypeScript interface (Character, Battle, Quest, SaveFile)
    ├── data/                      # Data statis (Data-Driven)
    │   ├── skills.ts              # Daftar skill dasar & Chaos Skills
    │   ├── monsters.ts            # Daftar monster & pola AI sederhana
    │   ├── items.ts               # Senjata, armor, potion, key items
    │   ├── maps/                  # Definisi tilemap, kolisi, portal, posisi NPC
    │   └── story/                 # Naskah dialog & definisi quest Chapter 1
    ├── engine/                    # Pure TypeScript Game Logic (TANPA React/DOM)
    │   ├── combat/                # CombatEngine.ts, damageFormula.ts, enemyAI.ts
    │   ├── progression/           # levelUp.ts, equipmentStats.ts
    │   ├── quest/                 # QuestEngine.ts & storyFlags
    │   └── save/                  # SaveManager.ts (validasi Zod, localStorage, import/export)
    ├── stores/                    # Zustand stores (useGameStore, useBattleStore, useUIStore)
    ├── renderer/                  # Canvas 2D renderer (TilemapRenderer, SpriteRenderer, Camera)
    ├── components/                # Komponen UI React (DialogBox, BattleHUD, InventoryModal, SaveModal)
    ├── scenes/                    # Layar utama (TitleScreen, ExplorationScene, BattleScene)
    └── App.tsx                    # Router antar Game Scene
```

## 5. Arsitektur Inti & Kontrak Sistem

### A. Game Scene State Machine
Alur transisi layar utama dikelola terpusat di `useGameStore` (`currentScene`):

| State / Scene | Deskripsi | Transisi yang Diizinkan |
| :--- | :--- | :--- |
| `TITLE_SCREEN` | Menu pembuka *Chaos Creator* (New Game, Continue, Load Save) | -> `EXPLORATION` |
| `EXPLORATION` | Karakter berjalan di peta 2D Pixel Art, berinteraksi dengan NPC/portal | -> `DIALOGUE`, `BATTLE`, `MENU` |
| `DIALOGUE` | Overlay kotak dialog anime/JRPG saat bicara dengan NPC atau event cerita | -> `EXPLORATION`, `BATTLE` (jika memicu boss/event) |
| `BATTLE` | Layar pertarungan Turn-Based santai | -> `EXPLORATION` (Menang/Kabur), `GAME_OVER` (Kalah) |
| `MENU` | Overlay Inventory, Equipment, Status, Quest Log, dan Save/Load | -> `EXPLORATION` |
| `GAME_OVER` | Layar kekalahan dengan opsi muat Save terakhir atau kembali ke Title | -> `EXPLORATION`, `TITLE_SCREEN` |

### B. Turn-Based Combat State Machine (Tempo Santai)
Semua pertarungan di `src/engine/combat/CombatEngine.ts` wajib mengikuti siklus berikut:

1. `INIT`: Muat stat efektif protagonis (base stat + bonus equipment) dan daftar monster; hitung urutan giliran (*Turn Order*) berdasarkan `SPD`.
2. `TURN_START`: Tentukan unit aktif; perbarui durasi buff/debuff.
3. `AWAITING_ACTION`:
   - **Giliran Pemain**: Menunggu input pemain **tanpa batas waktu (no timer)**. Pemain memilih `ATTACK`, `SKILL` (termasuk *Chaos Skill* saat gauge penuh/MP cukup), `ITEM`, `DEFEND`, atau `FLEE`.
   - **Giliran Monster (AI)**: Setelah jeda animasi singkat (`600ms`) agar nyaman dibaca, AI monster memilih aksi berdasarkan pola sederhana di `src/data/monsters.ts`.
4. `RESOLVE_ACTION`: Hitung damage/heal/efek status, perbarui HP/MP/Chaos Gauge, dan catat teks ke Combat Log.
5. `CHECK_END`:
   - Semua monster HP = 0 -> `VICTORY` (berikan EXP, Gold, roll Loot, cek Level Up, update progres Quest).
   - Protagonis HP = 0 -> `DEFEAT` (masuk ke `GAME_OVER`).
   - Pertarungan berlanjut -> kembali ke `TURN_START` untuk unit berikutnya.

### C. Skema Save Data Offline (`SaveFileV1`)
Seluruh progres pemain disimpan dalam satu objek JSON tervalidasi Zod agar mudah di-save, di-load, dan di-backup:

| Field | Isi Utama |
| :--- | :--- |
| `version` | `1` (untuk kompatibilitas migrasi jika skema berkembang) |
| `meta` | `slotId`, `savedAt`, `playTimeSeconds`, `locationName`, `chapterTitle` |
| `player` | `name`, `level`, `exp`, `gold`, `hp`, `maxHp`, `mp`, `maxMp`, `chaosGauge`, `baseStats`, `unlockedSkillIds[]`, `equipped: { weaponId, armorId, accessoryId }` |
| `inventory` | Array `{ itemId, quantity }` |
| `world` | `currentMapId`, `x`, `y`, `facing` |
| `story` | `storyFlags: Record<string, boolean>`, `activeQuests[]`, `completedQuestIds[]` |

## 6. Roadmap Pengembangan Bertahap (Phased Execution Plan)

Kerjakan fase secara berurutan. **Jangan lanjut ke fase berikutnya sebelum semua kriteria Definition of Done terpenuhi.**

### Fase 0: Pondasi Proyek & Setup Pixel Art
- [ ] Inisialisasi proyek Vite + React + TypeScript (strict) + Tailwind CSS + Zustand + Zod + Vitest.
- [ ] Buat struktur folder sesuai Bagian 4 dan konfigurasikan font bergaya pixel art (misalnya *Press Start 2P* atau *Silkscreen* / *VT323* agar teks dialog tetap mudah dibaca).
- [ ] Buat layar `TITLE_SCREEN` sederhana untuk *Chaos Creator* dengan tombol "New Game" dan placeholder Canvas 2D yang menerapkan `imageSmoothingEnabled = false`.
- **Definition of Done**: `npm run dev` berjalan bersih tanpa error, `npm run typecheck` lulus 100%, dan sprite placeholder pixel art tampil tajam tanpa blur.

### Fase 1: Eksplorasi Peta 2D & Pergerakan Karakter
- [ ] Definisikan struktur data tilemap dan buat 2 peta awal di `src/data/maps/`: **Desa Awal** dan **Hutan Pinggiran** (bisa menggunakan tileset pixel art placeholder berwarna/berpola terlebih dahulu).
- [ ] Implementasikan `TilemapRenderer` dan `Camera` di `src/renderer/` yang mengikuti posisi protagonis.
- [ ] Implementasikan pergerakan karakter (WASD / Arrow Keys), deteksi kolisi tembok/objek, dan portal perpindahan antar peta (Desa <-> Hutan).
- **Definition of Done**: Karakter bisa berjalan mulus di Desa Awal, tertahan saat menabrak bangunan/pohon, dan berpindah masuk ke Hutan Pinggiran serta kembali lagi.

### Fase 2: Sistem Dialog Anime Isekai & Main Quest
- [ ] Buat komponen `DialogBox` bergaya JRPG (menampilkan kotak portrait pixel art karakter, nama pembicara, efek teks mengetik, dan tombol lanjut `Space`/`Enter`).
- [ ] Tambahkan 2–3 NPC di Desa Awal (misalnya: Kepala Desa / Resepsionis Guild Isekai & Penjaga Gerbang) beserta naskah prolog singkat di `src/data/story/`.
- [ ] Implementasikan `QuestEngine.ts` dan `storyFlags` untuk melacak progres Main Quest (misalnya: *"Bicara dengan Guild Master -> Kalahkan 3 Slime di Hutan -> Lapor kembali"*).
- [ ] Tambahkan HUD Quest Tracker ringkas di pojok layar eksplorasi.
- **Definition of Done**: Pemain bisa berinteraksi dengan NPC, membaca dialog prolog isekai, menerima quest pertama, dan melihat status quest ter-update secara otomatis.

### Fase 3: Turn-Based Combat Engine (Tempo Santai)
- [ ] Buat data 3 monster awal (`Slime`, `Goblin Scout`, `Corrupted Wolf`) dan 4 skill awal protagonis (termasuk 1 *Chaos Skill* ikonik) di `src/data/`.
- [ ] Implementasikan `CombatEngine.ts` (pure logic) lengkap dengan Turn Order (`SPD`), kalkulasi damage, `DEFEND`, `FLEE`, dan pengisian *Chaos Gauge*—**tanpa countdown timer**.
- [ ] Tulis unit test (`Vitest`) untuk `CombatEngine.ts` guna menguji urutan giliran, akurasi damage, penggunaan MP, dan kondisi menang/kalah.
- [ ] Bangun `BattleScene` bergaya pixel art JRPG: tampilan musuh & protagonis, bar HP/MP/Chaos Gauge, menu aksi klasik, dan Combat Log.
- [ ] Hubungkan encounter di Hutan Pinggiran (misalnya musuh yang terlihat di peta atau *random encounter* terkendali) ke `BattleScene`.
- **Definition of Done**: Pemain bisa masuk pertarungan dari Hutan, bertarung santai tanpa tekanan waktu hingga menang atau kabur, kembali ke peta eksplorasi, dan seluruh unit test lulus.

### Fase 4: Progresi Karakter, Inventory, Equipment & Shop
- [ ] Implementasikan sistem EXP, kurva Level Up, kenaikan stat otomatis, dan pembukaan skill baru di `src/engine/progression/`.
- [ ] Buat menu `Inventory` & `Equipment`: lihat daftar item, pasang/lepas senjata dan armor (langsung memengaruhi stat combat), serta pakai `Health Potion` / `Mana Potion` saat eksplorasi maupun di dalam battle.
- [ ] Tambahkan NPC **Toko (Shop)** untuk membeli/menjual item dengan Gold dan **Penginapan (Inn)** untuk memulihkan HP/MP penuh.
- **Definition of Done**: Menang battle menambah EXP, Gold, dan drop item; naik level meningkatkan stat; membeli dan memakai pedang baru secara nyata menaikkan damage di pertarungan berikutnya.

### Fase 5: Save/Load Offline & Alur Cerita Chapter 1
- [ ] Implementasikan `SaveManager.ts` dengan validasi Zod untuk 3 Slot Save di `localStorage`, dilengkapi tombol **Export Save (.json)** dan **Import Save (.json)** untuk backup manual.
- [ ] Buat peta ke-3: **Dungeon Reruntuhan Awal** beserta **Mini-Boss Chapter 1** lengkap dengan dialog pra-pertarungan dan pasca-pertarungan.
- [ ] Sambungkan seluruh rangkaian cerita Chapter 1 dari Prolog Isekai hingga kemenangan melawan Mini-Boss dan layar *"To Be Continued — Chapter 1 Clear"*.
- **Definition of Done**: Pemain bisa menyimpan progres kapan saja saat eksplorasi, menutup/refresh browser, memuat ulang save tanpa kehilangan item/quest/posisi, dan menamatkan alur Chapter 1 dari awal sampai akhir.

### Fase 6: Polish Pixel Art, Audio & Finalisasi
- [ ] Ganti placeholder sprite dengan aset pixel art final (karakter animasi 4 arah, animasi serang sederhana, tileset, dan portrait anime pixel art).
- [ ] Tambahkan *game feel* klasik: angka damage melayang (*floating damage numbers*), efek layar bergetar halus saat *critical hit*, dan transisi *fade* antar peta/battle.
- [ ] Tambahkan BGM & SFX retro (8-bit/16-bit) opsional dengan tombol Mute/Volume di menu pengaturan.
- [ ] Lakukan balancing stat musuh & Boss Chapter 1, lalu uji `npm run build` agar aplikasi siap dimainkan offline (atau dibungkus ke desktop via Electron/Tauri jika diinginkan).
- **Definition of Done**: Game berjalan mulus 60 FPS di browser tanpa console error, semua aset pixel art tajam, dan alur Chapter 1 terasa utuh sebagai game RPG indie offline.

## 7. Template Prompt untuk Mengarahkan AI Agent

Gunakan template berikut di setiap sesi *vibe coding* agar agen AI tetap patuh pada rencana:

### A. Prompt Memulai Sub-Fase Baru
> "Baca `MASTER_PLAN.md` secara menyeluruh. Kita sedang membangun game offline **Chaos Creator**. Saat ini kita berada di **Fase [X]**, kerjakan **hanya** poin berikut: `[salin 1-2 poin checklist]`. Patuhi semua Guardrails di Bagian 1 (100% offline, pure engine logic, pixel art crisp) dan struktur folder di Bagian 4. Sebelum menulis kode, sebutkan daftar file yang akan dibuat/diubah. Setelah selesai, berikan cara memverifikasinya."

### B. Prompt Saat Terjadi Bug (Anti-Spaghetti)
> "Ada bug pada `[jelaskan gejala bug]`. Jangan mengubah tech stack atau struktur folder di `MASTER_PLAN.md`, dan jangan menghapus fitur fase sebelumnya. Analisa akar masalahnya terlebih dahulu, sebutkan file penyebabnya, lalu perbaiki seminimal dan sebersih mungkin."

### C. Prompt Penyelarasan (Saat AI Mulai Keluar Jalur)
> "Berhenti sejenak. Bandingkan kode saat ini dengan `MASTER_PLAN.md` Bagian 1 (Guardrails) dan Bagian 4 (Struktur Folder). Pastikan tidak ada logika game yang tercampur di komponen React, tidak ada fitur di luar MVP Chapter 1, dan rendering pixel art tetap tajam. Rapikan bagian yang menyimpang."