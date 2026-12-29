/**
 * Narration, word for word. The spoken audio is generated from these exact
 * strings, so the captions can be trusted at any timestamp.
 */
export const NARRATION = {
  y1: [
    'Ruangan penuh dokter di Riyadh, awal tahun delapan puluhan.',
    'Seorang guru besar anatomi dari Thailand berdiri dan mengucapkan dua kalimat syahadat.',
    'Bukan karena debat: ia baru saja memeriksa ayat yang saat itu belum bisa dibuktikan manusia.',
  ],
  y2: [
    'Mulai dari ujung jarimu.',
    "Al-Qur'an menyebut Allah sanggup menyusun kembali ujung-ujung jari manusia.",
    'Seribu tahun kemudian ilmuwan menyadari pola di ujung jari tak ada yang sama, bahkan pada kembar identik.',
    'Peluang dua orang punya pola sama: satu banding enam puluh empat miliar.',
  ],
  y3: [
    'Besi.',
    'Surah Al-Hadid menyebut besi diturunkan dari langit.',
    'Berabad-abad itu terdengar seperti kiasan.',
    'Sampai tahun seribu sembilan ratus lima puluh tujuh, empat ilmuwan membuktikan besi tidak lahir di bumi:',
    'ia ditempa di inti bintang, terlempar saat bintang meledak, lalu jatuh ke planet kita.',
  ],
  y4: [
    'Gunung.',
    'Ayatnya menyebut gunung sebagai pasak.',
    'Dari permukaan kita hanya melihat puncak.',
    'Di bawahnya akar gunung masuk ke bumi, bisa lebih dalam daripada tinggi gunung itu sendiri.',
    'Prinsip itu baru dirumuskan abad kesembilan belas, dengan satu nama: isostasi.',
  ],
  y5: [
    'Dua laut yang bertemu, tapi tidak menyatu.',
    'Di Selat Gibraltar, air Atlantik berhadapan dengan air Mediterania.',
    'Suhu, kadar garam, dan massa jenisnya berbeda, jadi keduanya tetap terpisah seperti punya dinding sendiri.',
    'Batas itu terukur lewat ekspedisi Challenger, seribu delapan ratus tujuh puluh tiga.',
  ],
  y6: [
    'Langit.',
    'Ayat ini turun saat manusia membayangkan langit sebagai atap yang diam.',
    'Justru di situ dikatakan langit itu diluaskan.',
    'Tahun seribu sembilan ratus dua puluh sembilan, Hubble mengukur galaksi yang menjauh,',
    'dan menemukan ruang itu sendiri mengembang.',
  ],
  y7: [
    'Air.',
    "Al-Qur'an menggambarkan hujan turun, mengalir, lalu menghidupkan bumi yang tadinya mati.",
    'Ratusan tahun kemudian siklus itu terpetakan lengkap: penguapan, kondensasi, presipitasi, penyerapan.',
    'Empat langkah sederhana yang menopang seluruh kehidupan di darat.',
  ],
  y8: [
    'Enam tanda dari enam bidang ilmu: sidik jari, besi, gunung, laut, langit, air.',
    'Tidak satu pun dari ayat itu berfungsi sebagai buku pelajaran sains.',
    'Semuanya baru bisa diperiksa manusia berabad-abad kemudian.',
  ],
  y9: [
    'Yang perlu jujur diakui: iman tidak berdiri di atas satu penemuan.',
    'Tapi kalau kalimat yang turun empat belas abad lalu ternyata cocok dengan temuan laboratorium hari ini, itu layak dipikirkan.',
    'Satu kata di kolom komentar: Insya Allah.',
  ],
} as const;

export type NarrationKey = keyof typeof NARRATION;

/** Flattens the narration into the word list used for word-sync. */
export const wordsOf = (key: NarrationKey): string[] =>
  NARRATION[key].join(' ').split(/\s+/).filter(Boolean);
