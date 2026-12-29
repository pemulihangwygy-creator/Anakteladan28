# Episode 001 — YouTube package (@Anakteladan28)

**File in Drive:** `Anakteladan28_EP-001_6-fakta-sains_1080x1920_60fps_FINAL.mp4` (build copy: `Anakteladan28_1080p60.mp4`) — 1080×1920, 60 fps, H.264 High, AAC 48 kHz 256 kbps, faststart, 10 666 frames, 2:57.8; master −14.5 LUFS / −1.5 dBTP, sha256 `063e436c7c57f738080f39f918dd8b8859bc90e3e1b980189da769deb8278a8e`

**Visual method:** every frame is drawn in code (SVG geometry, gradients, procedural noise, masks, particles) — no generated or stock imagery anywhere in the build. `node tools/qa.mjs` fails the publish if any raster art appears.

---

## Title (pilih satu)

1. **6 Fakta Sains dalam Al-Qur'an yang Baru Bisa Dibuktikan 14 Abad Kemudian**
2. 6 Ayat, 6 Bidang Ilmu: Yang Baru Terbukti di Laboratorium Abad Ini

---

## Description

Enam ayat. Enam bidang ilmu yang berbeda. Tidak satu pun dari ayat itu berfungsi sebagai buku pelajaran sains — semuanya baru bisa diperiksa manusia berabad-abad kemudian.

Di video ini:
00:00 Guru anatomi di Riyadh, 1980-an
00:14 Ujung jari — pola yang tak pernah sama
00:39 Besi yang tidak lahir di bumi
01:03 Gunung dan akar yang tenggelam
01:23 Dua laut yang bertemu tapi tidak menyatu
01:43 Langit yang diluaskan
02:02 Siklus air: empat langkah yang menopang kehidupan
02:22 Rangkuman enam tanda
02:41 Yang perlu jujur kita akui

Yang perlu jujur kita akui: iman tidak berdiri di atas satu penemuan. Tapi kalau kalimat yang turun empat belas abad lalu ternyata cocok dengan temuan laboratorium hari ini, itu layak dipikirkan.

Tulis satu kata di kolom komentar: **Insya Allah**.

Sumber rujukan: QS Al-Qiyamah 75:3–4 (sidik jari), QS Al-Hadid 57:25 (besi), QS An-Naba' 78:6–7 (gunung sebagai pasak), QS Al-Furqan 25:53 & Ar-Rahman 55:19–20 (dua laut), QS Adz-Dzariyat 51:47 (langit diluaskan), QS Al-Baqarah 2:164 (siklus air). Temuan ilmiah: sidik jari & dermatoglifi, nukleosintesis bintang (B2FH, 1957), isostasi, ekspedisi Challenger (1873), hukum Hubble (1929), siklus hidrologi.

#AlQuran #SainsIslam #FaktaSains #Islam #Sains #Anakteladan28 #Shorts #Dakwah #IlmuPengetahuan

---

## Hashtags (untuk kolom deskripsi / komentar pertama)

`#AlQuran #SainsIslam #FaktaSains #Islam #Sains #Anakteladan28 #Shorts #Dakwah`

---

## Tags (YouTube tag field, dipisah koma, total < 500 karakter)

al quran dan sains, fakta sains dalam al quran, 6 fakta al quran, sains islam, sidik jari al quran, besi dari langit, gunung pasak, dua laut tidak menyatu, langit diluaskan, siklus air al quran, mukjizat al quran, bukti al quran, ilmu pengetahuan islam, kajian sains islam, anakteladan28, shorts islam, fakta islam menarik, al quran dan ilmu pengetahuan, kisah islami, dakwah singkat

---

## Pinned comment

Enam tanda, enam bidang ilmu. Mana yang paling membuatmu berhenti sejenak? Tulis di kolom komentar — satu kata saja: **Insya Allah**.

---

## Upload checklist

- [ ] Visibility: Public, jadwal sesuai kebutuhan
- [ ] Category: Education
- [ ] "Altered content": Yes (ilustrasi animasi & narasi sintetis)
- [ ] Audience: Not made for kids
- [ ] Language: Indonesian
- [ ] Comments: On (pin komentar di atas)
- [ ] End screen: none (short, loop-friendly)
- [ ] Watermark @Anakteladan28 sudah terbakar di safe zone atas

---

## Narration and mix

Five stems: narration (high-pass 80 Hz, 7 kHz de-ess, 3:1 compression), ambience,
foley, score, master. Ambience and score are carved −2.5 dB around 300 Hz–3.5 kHz
and sidechained to the voice (6:1, 120 ms attack, 450 ms release), so the voice
never fights the bed. Master: −14 LUFS integrated, ≤ −1.0 dBTP true peak.

**Sound effects:** the cue sheet (`src/audio/sfx_manifest.json`) lists 9 ambience
beds and 22 foley hits with exact frames and descriptions. No effect is
synthesised — a slot with no recording is silent, and the build writes the list
of empty slots to `out/sfx-missing.json`. Drop cleared 48 kHz/24-bit WAVs into
`assets/sfx/` under the names in that file and the next render fills them in.
Licences go in `assets/sfx/LICENSES.md`.
