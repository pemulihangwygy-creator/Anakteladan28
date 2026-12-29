# SKILL — Produksi YouTube Short 2D Motion Graphics (Anakteladan28)

Skill permanen untuk memproduksi video Short 1080×1920 @ 60 fps secara
programatik: tanpa generate gambar, tanpa render farm, tanpa deploy lokal.

## 1. Prinsip produksi
- **Visual prosedural**: vector 2D digambar dengan `@napi-rs/canvas`
  (gradien, path, tipografi, partikel, grain). Tidak ada AI image generation.
- **Audio prosedural + TTS**: score dan SFX disintesis dari nol
  (`src/audio/synth.ts`); VO dari TTS (`generate_speech`) dengan format **MP3**.
- **Tanpa progress bar** durasi/halaman. Hanya watermark channel.
- Output: 1 video `.mp4` + 1 paket YouTube (judul/deskripsi/hashtag/tag).

## 2. Stack
| Kebutuhan | Paket | Catatan |
|---|---|---|
| Frame canvas | `@napi-rs/canvas` | prebuilt `.node`; font woff2 didukung |
| Font | `@fontsource/*` | Archivo (display), Inter (body), Space Grotesk (label), Amiri (Arab) |
| Encoder | `@ffmpeg-installer/linux-x64` | ffmpeg 4.1 statis: libx264, aac, libmp3lame, loudnorm |
| Runtime | `tsx` + `typescript` | JSX pakai `jsxFactory: h` (bukan React) |
| Typecheck | `@types/node` | dev dependency; `npm run typecheck` harus bersih |

> ffmpeg 4.1: **jangan** pakai `-fps_mode` (tidak dikenal). Pakai `-vsync cfr`.

## 3. Pipeline
```bash
cd video-production
npm install
# VO (TTS) → output/vo/*.mp3
# rapatkan jeda VO → node scripts/tighten-vo.mjs output/vo/<file>.mp3
# QA stills → npx tsx src/main.tsx stills 2 20 45 90 130 165
# preview cepat → npx tsx src/main.tsx preview 25
# produksi penuh → npx tsx src/main.tsx full
```
`full` menghasilkan:
- `output/audio/music.wav`, `sfx-*.wav`, `master.wav`, `master.m4a`
- `output/Anakteladan28-4-Fakta-1400-Tahun.mp4`
- `output/youtube-package.md` + `title.txt` / `description.txt` / `hashtags.txt` / `tags.txt`

`output/`, `scratch/`, dan `node_modules/` diabaikan Git. Source, skill, dan
memory tetap disimpan di repo; artefak render tidak perlu di-commit.

## 4. VO (voice-over)
- Suara: **`voice-01`** (pria, Indonesia, aksen Indonesia, jelas).
  Daftarkan ulang kalau sesi baru: `add_voice` → `language: id-ID`,
  `voice_identity: {gender: masculine, use_case: educational}`.
- Format **MP3** (bukan WAV). `generate_speech` batas **10 klip per giliran**;
  sisanya lanjut pada giliran berikutnya.
- Total VO target **155–165 dtk**; `buildTimeline()` menambah jeda antar-scene
  supaya total **170 dtk (2:50)** — selalu di dalam 2:40–2:59.
- Jeda diam natural di TTS agak longgar → jalankan
  `scripts/tighten-vo.mjs` (potong jeda > 0,32 dtk) tanpa mengubah tempo/pitch.

## 5. Desain visual dan layout aman
- Palet editorial hangat (`src/content.ts → PAL`): kertas `#F3ECDF`, tinta
  `#1B1916`, aksen terracotta `#B45A28`, tiap fakta punya tint sendiri.
- Tipografi: Archivo 800/900 (judul & angka hero), Inter 400/500 (body),
  Space Grotesk 500 (label letterspaced), Amiri 700 (kutipan Arab, RTL).
- Layout 1080×1920: margin 96; kicker y≈258; judul y≈360–372; body y≈648+;
  blok sains y≈892; kartu kutipan y≈1085–1267; panel ilustrasi y≈1300–1885.
- Motion: reveal berjenjang (easeOutCubic/Back), push-in kamera 1,022→1,0,
  wipe "curtain" di batas scene (0,55 dtk per sisi), grain film + vignette.
- Watermark **`@Anakteladan28`** pill di **pojok kanan atas** (selalu ada).
- Teks panjang jangan dibiarkan sebagai satu baris tanpa batas. Gunakan
  `Text({ maxWidth, leading })` untuk body/sains/terjemahan; judul dan CTA yang
  memang dirancang per baris harus diukur agar tidak melewati margin.
- Kartu kutipan memakai dua kolom: terjemahan ringkas di kiri dengan
  `maxWidth`, Arabic RTL di kanan. Jangan menumpuk terjemahan penuh di atas
  Arabic; simpan terjemahan penuh sebagai data terpisah bila diperlukan.
- Label ilustrasi yang dekat tepi panel diposisikan rata kanan/kiri dengan
  koordinat panel, bukan koordinat absolut yang dapat keluar dari clip.

## 6. Audio
- Score lo-fi reflektif 78 BPM, progresi Dm9 → Bbmaj7 → Fmaj7 → Cadd9,
  pad + sub bass + pluck + kick/hat/shaker + vinyl crackle.
- SFX: `whoosh, pop, chime, riser, impact, swish, tick, shimmer`.
- Mix: VO dipuncakkan 0,94; music 0,30; SFX 0,55–1,0; glue `tanh`;
  `loudnorm=I=-15:TP=-1.5:LRA=11` → AAC 192k 48 kHz.
- WAV hanya intermediate produksi; deliverable video menggunakan audio AAC.

## 7. Ukuran file & upload Drive
- Encoding final: `libx264 -preset slow -crf 16 -profile high -level 4.2
  -vsync cfr` → sekitar 74 MB untuk 170 dtk; batas upload Drive 100 MB.
- Naikkan CRF hanya jika ukuran mendekati 100 MB.
- Upload **hanya 2 file**: video `.mp4` + paket YouTube `.md`/`.txt`.
  Jangan upload dokumentasi produksi, WAV, stills, atau artefak QA.

## 8. QA
- `scripts/qa.mjs` (grid mean/std), `scratch/ascii.mjs`, `scratch/bands.mjs`,
  dan `scratch/rows.mjs` membantu memeriksa densitas dan ink.
- `read_file` pada PNG juga dapat digunakan untuk inspeksi visual; cek semua
  scene pada frame final, bukan hanya frame animasi awal.
- Samakan timeline stills/preview dengan `full` (target 170 dtk) sebelum QA.
- Periksa: judul, body, sains, kartu kutipan, label ilustrasi, watermark, dan
  tidak ada teks yang terpotong atau tumpang-tindih.

## 9. Jebakan umum
- `lin()`/`rad()` harus diberi koordinat nyata — koordinat `(0,0,0,0)` membuat
  gradien degenerat.
- Jangan pakai `localhost`/preview server — produksi murni CLI.
- Setelah refactor modul, pastikan pemanggil `writeYouTubePackage()` menerima
  direktori output; jangan bergantung pada proses lama yang sudah dimuat.
