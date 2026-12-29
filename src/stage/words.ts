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
    'Mulai dari yang paling dekat: ujung jarimu.',
    "Al-Qur'an menyebut bahwa Allah sanggup menyusun kembali ujung-ujung jari manusia, bagian tubuh yang tampak paling sepele.",
    'Lebih dari seribu tahun kemudian, ilmuwan baru menyadari bahwa pola di ujung jari tidak ada yang sama, bahkan pada kembar identik.',
    'Peluang dua orang punya pola identik: satu banding enam puluh empat miliar.',
  ],
  y3: [
    'Lalu besi.',
    'Surah Al-Hadid menyebut besi diturunkan dari langit.',
    'Selama berabad-abad itu terdengar seperti kiasan.',
    'Sampai tahun seribu sembilan ratus lima puluh tujuh, empat ilmuwan menjelaskan bahwa unsur besi memang tidak lahir di bumi.',
    'Besi ditempa di inti bintang yang jauh lebih besar dari matahari, terlempar saat bintang itu meledak, lalu sebagian jatuh ke planet kita.',
  ],
  y4: [
    'Gunung.',
    'Ayatnya menyebut gunung sebagai pasak.',
    'Dari permukaan kita hanya melihat puncaknya.',
    'Di bawah, akar gunung masuk ke dalam bumi, dan bisa jauh lebih dalam daripada tinggi gunung itu sendiri.',
    'Prinsip itu baru dirumuskan ilmu kebumian pada abad kesembilan belas, dengan satu nama: isostasi.',
  ],
  y5: [
    'Kemudian dua laut yang bertemu, tapi tidak menyatu.',
    'Di Selat Gibraltar, air Samudra Atlantik berhadapan dengan air Laut Mediterania.',
    'Suhu, kadar garam, dan massa jenisnya berbeda, sehingga keduanya tetap terpisah seperti punya dinding sendiri.',
    'Batas itu baru terukur lewat ekspedisi Challenger, tahun seribu delapan ratus tujuh puluh tiga.',
  ],
  y6: [
    'Langit.',
    'Ayat ini turun ketika manusia membayangkan langit sebagai atap yang diam dan rapat.',
    'Justru di situ dikatakan bahwa langit itu diluaskan.',
    'Tahun seribu sembilan ratus dua puluh sembilan, Edwin Hubble mengukur galaksi-galaksi yang menjauh,',
    'dan menemukan bahwa ruang itu sendiri sedang mengembang.',
  ],
  y7: [
    'Dan air.',
    "Al-Qur'an menggambarkan hujan yang turun, mengalir, lalu menghidupkan bumi yang tadinya mati.",
    'Ratusan tahun kemudian kita baru bisa memetakan siklus itu dengan lengkap: penguapan, kondensasi, presipitasi, penyerapan.',
    'Empat langkah sederhana yang menopang seluruh kehidupan di darat.',
  ],
  y8: [
    'Enam tanda.',
    'Enam bidang ilmu yang berbeda.',
    'Sidik jari, besi, gunung, laut, langit, air.',
    'Tidak satu pun dari ayat itu berfungsi sebagai buku pelajaran sains.',
    'Semuanya baru bisa diperiksa manusia berabad-abad kemudian.',
  ],
  y9: [
    'Yang perlu jujur kita akui: iman tidak berdiri di atas satu penemuan.',
    'Tapi kalau kalimat yang turun empat belas abad lalu ternyata cocok dengan temuan laboratorium hari ini, itu layak dipikirkan.',
    'Satu kata di kolom komentar: Insya Allah.',
  ],
} as const;

export type NarrationKey = keyof typeof NARRATION;

/** Flattens the narration into the word list used for word-sync. */
export const wordsOf = (key: NarrationKey): string[] =>
  NARRATION[key].join(' ').split(/\s+/).filter(Boolean);
