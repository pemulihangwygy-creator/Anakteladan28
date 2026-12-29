// ---------------------------------------------------------------------------
// content.ts — palette, typography scale, and the editorial content model
// ---------------------------------------------------------------------------

export const PAL = {
  paper: '#F3ECDF',
  paperDeep: '#E8DCC6',
  ink: '#1B1916',
  inkSoft: '#57503F',
  inkFaint: '#8C8270',
  accent: '#B45A28',
  accentSoft: '#D08A4E',
  teal: '#2C5D62',
  tealSoft: '#5E8B8E',
  gold: '#BE8526',
  sage: '#77875F',
  sky: '#7E97A8',
  rose: '#A9503F',
  line: '#D8CCB4',
  card: '#FBF7EE',
};

export const TYPE = {
  kicker: { family: 'Space500', size: 34, ls: 9, fill: PAL.accent },
  heroNum: { family: 'Archivo900', size: 400 },
  h1: { family: 'Archivo800', size: 96, leading: 104 },
  h2: { family: 'Archivo800', size: 74, leading: 82 },
  body: { family: 'Inter400', size: 44, leading: 62 },
  bodyStrong: { family: 'Inter600', size: 44, leading: 62 },
  label: { family: 'Space500', size: 30, ls: 7 },
  arabic: { family: 'Amiri700', size: 52, leading: 92 },
  chip: { family: 'Archivo800', size: 40 },
};

export const MARGIN = 96;

export interface Fact {
  id: string;
  num: string;
  kicker: string;
  title: string;
  titleLines: string[];
  body: string[];
  scienceLabel: string;
  science: string[];
  arabic: string[];
  arabicRef: string;
  translation: string;
  /** Short on-screen excerpt; the full translation remains above for reference. */
  translationShort: string;
  tint: string;
  ink: string;
}

export const FACTS: Fact[] = [
  {
    id: 'sea',
    num: '01',
    kicker: 'OSEANOGRAFI',
    title: 'Dua Laut yang Tak Bercampur',
    titleLines: ['Dua Laut yang', 'Tak Bercampur'],
    body: [
      'Mediterania dan Atlantik bertemu di Selat Gibraltar.',
      'Keduanya tidak langsung bercampur — dipisah garis',
      'tipis yang bertahan hingga puluhan kilometer.',
    ],
    scienceLabel: 'KENAPA?',
    science: ['Perbedaan salinitas & suhu membuat kerapatan air berbeda,', 'sehingga kedua air itu saling menolak.'],
    arabic: ['هُوَ الَّذِي مَرَجَ الْبَحْرَيْنِ', 'هَٰذَا عَذْبٌ فُرَاتٌ وَهَٰذَا مِلْحٌ أُجَاجٌ', 'وَجَعَلَ بَيْنَهُمَا بَرْزَخًا وَحِجْرًا مَحْجُورًا'],
    arabicRef: 'QS. Al-Furqan : 53',
    translation: '“Dia membiarkan dua laut mengalir; yang ini tawar, yang itu asin; dan Dia jadikan di antara keduanya batas yang tak terlampaui.”',
    translationShort: '“...Dia jadikan di antara keduanya batas yang tak terlampaui.”',
    tint: '#2C5D62',
    ink: '#12333A',
  },
  {
    id: 'embryo',
    num: '02',
    kicker: 'EMBRIOLOGI',
    title: 'Empat Tahap Embrio',
    titleLines: ['Empat Tahap', 'Embrio'],
    body: [
      'Nutfah. Alaqah. Mudghah. Lalu tulang,',
      'lalu dibalut otot. Empat kata, empat tahap,',
      'dalam satu ayat.',
    ],
    scienceLabel: 'ILMUWAN BILANG',
    science: ['“Deskripsi seperti ini tak mungkin sekadar tebakan.', 'Ilmu embrio pada tahun 600 M belum ada.” — Prof. K. Moore'],
    arabic: ['ثُمَّ خَلَقْنَا النُّطْفَةَ عَلَقَةً', 'فَخَلَقْنَا الْعَلَقَةَ مُضْغَةً', 'فَخَلَقْنَا الْمُضْغَةَ عِظَامًا فَكَسَوْنَا الْعِظَامَ لَحْمًا'],
    arabicRef: 'QS. Al-Mu’minun : 14',
    translation: '“Kemudian Kami jadikan nutfah itu ’alaqah, lalu ’alaqah Kami jadikan mudghah, lalu Kami jadikan tulang, lalu Kami balut tulang itu dengan daging.”',
    translationShort: '“...lalu Kami balut tulang itu dengan daging.”',
    tint: '#A9503F',
    ink: '#5E2418',
  },
  {
    id: 'mountain',
    num: '03',
    kicker: 'GEOLOGI',
    title: 'Gunung itu Pasak',
    titleLines: ['Gunung', 'itu Pasak'],
    body: [
      'Gunung menjulang ke atas. Tapi yang paling',
      'menentukan justru tak terlihat: akarnya',
      'menembus kerak bumi puluhan kilometer.',
    ],
    scienceLabel: 'ISTILAH RESMI',
    science: ['Isostasi: akar yang dalam menstabilkan kerak bumi,', 'meredam getaran, dan menyeimbangkan lempeng.'],
    arabic: ['أَلَمْ نَجْعَلِ الْأَرْضَ مِهَادًا', 'وَالْجِبَالَ أَوْتَادًا'],
    arabicRef: 'QS. An-Naba’ : 6–7',
    translation: '“Bukankah Kami menjadikan bumi sebagai hamparan, dan gunung-gunung sebagai pasak?”',
    translationShort: '“...dan gunung-gunung sebagai pasak?”',
    tint: '#77875F',
    ink: '#33401F',
  },
  {
    id: 'cloud',
    num: '04',
    kicker: 'METEOROLOGI',
    title: 'Awan Setengah Juta Ton',
    titleLines: ['Awan Setengah', 'Juta Ton'],
    body: [
      'Satu awan badai bisa seberat setengah juta ton —',
      'setara dua ratus gajah — tapi ia',
      'tetap melayang.',
    ],
    scienceLabel: 'MEKANISME',
    science: ['Miliaran tetesan kecil terbawa arus panas ke atas,', 'bertumpuk jadi gumpalan raksasa, lalu jatuh saat membesar.'],
    arabic: ['أَلَمْ تَرَ أَنَّ اللَّهَ يُزْجِي سَحَابًا', 'ثُمَّ يُؤَلِّفُ بَيْنَهُ ثُمَّ يَجْعَلُهُ رُكَامًا', 'فَتَرَى الْوَدْقَ يَخْرُجُ مِنْ خِلَالِهِ'],
    arabicRef: 'QS. An-Nur : 43',
    translation: '“Tidakkah engkau melihat bahwa Allah menggerakkan awan, lalu mengumpulkannya, lalu menjadikannya bertumpuk, lalu engkau lihat hujan keluar dari celahnya?”',
    translationShort: '“...lalu engkau lihat hujan keluar dari celahnya.”',
    tint: '#5E7488',
    ink: '#24384A',
  },
];

export const BRAND = '@Anakteladan28';

export const OUTRO = {
  question: 'Mana yang paling',
  question2: 'membuatmu merenung?',
  questionLines: ['Mana yang paling', 'membuatmu', 'merenung?'],
  cta: 'Tulis nomornya di komentar',
  cta2: 'dan ikuti',
};

export const HOOK = {
  kicker: 'SAINS & WAHYU',
  title: '4 Fakta yang Sudah',
  title2: 'Disebut 1400 Tahun Lalu',
  titleLines: ['4 Fakta yang', 'Sudah Disebut', '1400 Tahun Lalu'],
  subs: ['Belum ada mikroskop.', 'Belum ada teleskop.', 'Belum ada satelit.'],
  big: '1400',
  bigLabel: 'TAHUN LALU',
};

export const INTRO = {
  kicker: 'EMPAT FAKTA · EMPAT BELAS ABAD',
  lines: ['Bukan cerita lama.', 'Ini deskripsi yang', 'baru terbukti.'],
  tail: 'Yang keempat, mungkin membuatmu terdiam.',
};
