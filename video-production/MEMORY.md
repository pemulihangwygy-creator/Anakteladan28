# MEMORY — Anakteladan28 Video Production

Memori produksi permanen. Perbarui file ini setiap selesai membuat video.

## Identitas channel
- Channel: **@Anakteladan28** (watermark pill, pojok kanan atas, selalu tampil).
- Bahasa konten: **Indonesia**. Niche: sains & wahyu / fakta terstruktur.
- Format: YouTube Short vertikal **1080×1920 @ 60 fps**, durasi **2:40–2:59**
  (target 2:50 / 170 dtk).

## Suara VO
- `voice-01` — pria Indonesia, aksen Indonesia agak dalam, jelas.
  (Daftar ulang dengan `add_voice` bila sesi baru; jangan pakai voice-00.)
- VO format **MP3**. Batas TTS 10 klip/giliran.
- Naskah lengkap ada di `content/vo-script.md` (versi longgar) — versi produksi
  memakai teks yang lebih padat per segmen.

## Angka produksi (video pertama — 2026-12-29)
- Judul: **4 Fakta yang Sudah Disebut 1400 Tahun Lalu 🤯 #shorts**
- Struktur: hook → intro → 4 fakta (oseanografi, embriologi, geologi,
  meteorologi) → outro.
- Durasi VO (setelah `tighten-vo`): 13,14 / 8,46 / 35,63 / 31,92 / 27,25 /
  30,51 / 14,26 = 161,17 dtk; gap 1,405 dtk → total **170,00 dtk**.
- Timeline (detik): hook 0–14,55 · intro 14,55–24,41 · fakta1 24,41–61,45 ·
  fakta2 61,45–94,77 · fakta3 94,77–123,43 · fakta4 123,43–155,34 ·
  outro 155,34–170,00.
- Encode: libx264 preset slow CRF 16 → 170 dtk ≈ 74 MB (batas Drive 100 MB).

## Alur kerja yang sudah terbukti
1. `npm install` (canvas + fontsource + ffmpeg-installer + tsx + @types/node).
2. Generate VO per segmen (maks 10/giliran) → `output/vo/*.mp3`.
3. `node scripts/tighten-vo.mjs <semua file mp3>` → `tight-*.mp3`.
4. `npx tsx src/main.tsx stills <waktu…>` (timeline target 170 dtk) + QA visual/numerik.
5. `npm run typecheck` → harus bersih.
6. `npx tsx src/main.tsx full` (render ±10–13 menit untuk 170 dtk).
7. Upload ke Drive: hanya video + paket YouTube.

## Pelajaran / keputusan desain
- Panel ilustrasi **harus** menerima `stops` dan membangun gradien dengan
  koordinat panel (`panel()`), bukan `lin(...,0,0,0,0)`.
- ffmpeg 4.1: pakai `-vsync cfr`, bukan `-fps_mode cfr`.
- Layout fakta: body/sains/terjemahan memakai `Text({ maxWidth, leading })`
  agar wrap otomatis; judul hook/outro dipecah menjadi baris yang terukur.
- Kartu kutipan (y 1085–1267) memakai dua kolom: terjemahan ringkas di kiri
  (`maxWidth: 350`) dan Arabic RTL di kanan; terjemahan penuh tetap tersimpan
  sebagai `translation` dan tidak ditumpuk di atas Arabic.
- Label ilustrasi dekat tepi panel diposisikan rata kanan/kiri relatif terhadap
  panel agar tidak terpotong oleh clip.
- Vignette 0,13 (bukan 0,20) — 0,20 terlalu gelap di sudut.
- Jeda antar-scene 1,4 dtk dipakai untuk "napas" + SFX whoosh/riser.
- Hashtag YouTube harus tanpa spasi; tag tetap boleh berupa frasa. Paket tidak
  perlu memuat catatan produksi tambahan.
- `output/` diabaikan Git; hanya source, skill, memory, dan konfigurasi yang
  disimpan di repo.

## Delivery selesai — 2026-12-29
- MP4 final: `output/Anakteladan28-4-Fakta-1400-Tahun.mp4`
  (74.190.096 bytes; 2:50,03; 1080×1920; 60 fps; H.264 + AAC 192k).
- Drive folder kanal: `1flktrCNS_gizSQuM5hjrO-QQ-gHIobgW` (`Anakteladan28`).
- Video Drive ID: `1cs8JnnZ5ZZyWbsQ9QSBRZ-h2JEAvKRnc`.
- YouTube package Drive ID: `1VQqBLL9Qw8ZkiLQ97nf5A-gsHGuFwSVP` (1.477 bytes).
- Hanya dua file baru diupload: MP4 + package. Tidak ada WAV, stills, atau docs
  produksi yang diupload.
- QA final: frame hook/intro/4 fakta/outro diperiksa dari MP4; tidak ada overflow
  atau tumpang-tindih; `npm run typecheck` lolos.

## Upgrade berikutnya (backlog)
- [ ] Variasi ilustrasi per fakta (objek utama lebih detail lagi).
- [ ] Musik: variasikan progresi per scene, sidechain pada kick.
- [ ] SFX: tambah `page`, `whoosh-deep` untuk transisi outro.
- [ ] Hook: tambah animasi countdown 4→1 di intro.
- [ ] Template paket YouTube per niche.
