# Episode 001 — YouTube package (@Anakteladan28)

**File in Drive:** `Anakteladan28_EP-001_6-fakta-sains_1080x1920_60fps_FINAL.mp4` (build copy: `Anakteladan28_1080p60.mp4`) — 1080×1920, 60 fps, H.264 High, AAC 48 kHz 256 kbps, faststart, 10 452 frames, 2:54.2; master −14.4 LUFS / −1.4 dBTP, sha256 `66e7a4aec778c43bbb7384d85bb5caf59882fc5bf0a172e0438afce5bcdac7bf`

**Visual method:** every frame is drawn in code (SVG geometry, gradients, procedural noise, masks, particles) — no generated or stock imagery anywhere in the build. `node tools/qa.mjs` fails the publish if any raster art appears.

---

## Title (pilih satu)

1. **6 Fakta Sains dalam Al-Qur'an yang Baru Bisa Dibuktikan 14 Abad Kemudian**
2. 6 Ayat, 6 Bidang Ilmu: Yang Baru Terbukti di Laboratorium Abad Ini

---

## Description

Enam ayat. Enam bidang ilmu yang berbeda. Tidak satu pun dari ayat itu berfungsi sebagai buku pelajaran sains — semuanya baru bisa diperiksa manusia berabad-abad kemudian.

Di video ini:
00:00 Pembuka — satu ayat
00:15 Ujung jari — pola yang tak pernah sama
00:37 Besi yang tidak lahir di bumi
00:59 Gunung dan akar yang tenggelam
01:20 Dua laut yang bertemu tapi tidak menyatu
01:40 Langit yang diluaskan
01:59 Siklus air: empat langkah yang menopang kehidupan
02:18 Rangkuman enam tanda
02:36 Yang jujur harus kita akui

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

The narration is synthesised inside the repository by `scripts/generate_vo.py`
(edge-tts, `id-ID-ArdiNeural`, one file per chapter: `public/vo/vo01..vo09.mp3`,
391 words). Every sentence is timed by the engine, so `data/vo_timestamps.json`
holds the exact start and duration of all 391 words and the burned-in captions
are locked to those measurements — the active word lights up when the narrator
says it, never earlier. `scripts/verify_vo.py` measures the finished VO stem in
5-second windows and per chapter and fails the build if any window drops below
−42 dBFS; the last passing run reports every window between −18.1 and −23.6 dBFS
from the first word at 0.3 s to the last at 172.6 s, so there is no dead air.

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
