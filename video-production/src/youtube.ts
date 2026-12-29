// ---------------------------------------------------------------------------
// youtube.ts — YouTube package copy (title / description / hashtags / tags)
// ---------------------------------------------------------------------------
import fs from 'fs';
import path from 'path';

export const PACKAGE = {
  title: '4 Fakta yang Sudah Disebut 1400 Tahun Lalu 🤯 #shorts',
  description: `1400 tahun lalu. Belum ada mikroskop. Belum ada teleskop. Belum ada satelit.
Tapi ada 4 kalimat yang baru terbukti sekarang — satu per satu.

▶ 00:00  Hook
▶ 00:15  Empat fakta, empat belas abad
▶ 00:24  Fakta 1 — Dua laut yang tak bercampur
▶ 01:01  Fakta 2 — Empat tahap embrio
▶ 01:35  Fakta 3 — Gunung itu pasak
▶ 02:03  Fakta 4 — Awan setengah juta ton
▶ 02:35  Penutup

Mana yang paling membuatmu merenung? Tulis nomornya di komentar. 👇
Terus ikuti @Anakteladan28 — karena fakta berikutnya lebih mengejutkan.

Referensi ilmiah:
• Pertemuan Laut Mediterania–Samudra Atlantik di Selat Gibraltar (fenomena halocline/barocline).
• Tahapan embrio QS. Al-Mu'minun 14 & kajian embriologi modern.
• Isostasi dan akar gunung (QS. An-Naba' 6–7).
• Dinamika awan cumulonimbus (QS. An-Nur 43).

#Anakteladan28 #fakta #sains #quran #sejarah #shorts`,
  hashtags: [
    'Anakteladan28', 'fakta', 'sains', 'quran', 'sejarah', 'shorts',
  ],
  tags: [
    'fakta', 'fakta menarik', 'fakta islam', 'fakta sains', 'sains',
    'ilmu pengetahuan', 'keajaiban al quran', 'al quran dan sains', 'edukasi',
    'pengetahuan umum', 'sejarah islam', 'shorts', 'youtube shorts',
    'Anakteladan28', 'fakta quran', 'embrio', 'oseanografi', 'geologi',
    'meteorologi', 'isostasi', 'motivasi islam', 'belajar', 'fakta viral',
    'viral', 'trending', 'fakta baru',
  ],
};

export function renderPackageMarkdown(): string {
  const p = PACKAGE;
  return `# YouTube Package — ${p.title}

## Judul (Title)
${p.title}

## Deskripsi (Description)
${p.description}

## Hashtag
${p.hashtags.map((h) => '#' + h).join(' ')}

## Tag (YouTube Tags)
${p.tags.join(', ')}
`;
}

export function writeYouTubePackage(outDir: string) {
  fs.mkdirSync(outDir, { recursive: true });
  const md = renderPackageMarkdown();
  fs.writeFileSync(path.join(outDir, 'youtube-package.md'), md);
  fs.writeFileSync(path.join(outDir, 'youtube-package.txt'), md);
  fs.writeFileSync(path.join(outDir, 'title.txt'), PACKAGE.title);
  fs.writeFileSync(path.join(outDir, 'description.txt'), PACKAGE.description);
  fs.writeFileSync(path.join(outDir, 'hashtags.txt'), PACKAGE.hashtags.map((h) => '#' + h).join(' '));
  fs.writeFileSync(path.join(outDir, 'tags.txt'), PACKAGE.tags.join(', '));
  return md;
}
