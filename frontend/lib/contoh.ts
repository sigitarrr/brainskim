// Satu materi contoh yang udah jadi, isinya ditulis tangan. Dipakai buat nunjukin tampilan sebelum Skim bisa bikin sendiri.
export type Tanda = 'kuat' | 'lemah' | 'peluang' | 'ancaman'

export const slide: [judul: string, isi: string[]][] = [
  ['Analisis SWOT', ['Manajemen Proyek', 'Pertemuan 6']],
  ['Hari ini bahas apa?', ['Apa itu SWOT', 'Contoh di kantin', 'Cara pakai hasilnya']],
  ['Apa itu SWOT?', ['Cara menilai usaha dari 4 sisi', 'Dua dari dalam, dua dari luar', 'Dipakai sebelum ambil keputusan']],
  ['Kekuatan', ['Kelebihan dari dalam usaha', 'Bisa kita atur sendiri', 'Contoh: masakannya enak']],
  ['Kelemahan', ['Kekurangan dari dalam usaha', 'Bisa kita perbaiki sendiri', 'Contoh: modalnya sedikit']],
  ['Peluang', ['Kesempatan dari luar usaha', 'Nggak bisa diatur, bisa dimanfaatkan', 'Contoh: banyak mahasiswa baru']],
  ['Ancaman', ['Masalah dari luar usaha', 'Nggak bisa diatur, bisa disiapkan', 'Contoh: kantin baru di sebelah']],
  ['Contoh kantin: dari dalam', ['Kuat: enak dan murah', 'Lemah: modal sedikit, tempat sempit']],
  ['Contoh kantin: dari luar', ['Peluang: ada gedung kuliah baru', 'Ancaman: kantin baru di sebelah']],
  ['Habis diisi, terus apa?', ['Pakai kekuatan buat ambil peluang', 'Beresin kelemahan sebelum ancaman datang']],
  ['Bikin rencananya', ['Pilih satu yang paling gampang', 'Kasih tanggal dan siapa yang ngerjain']],
  ['Kesimpulan', ['Dalam: kekuatan dan kelemahan', 'Luar: peluang dan ancaman', 'Cek ulang tiap awal semester']],
]

export const rangkuman: { nama: string; judul: string; awal: string; inti: string; hal: number; kata: string; poin: [tanda: Tanda | number, judul: string, isi: string, hal: number][] }[] = [
  { nama: 'Intinya', judul: 'SWOT bantu kamu lihat posisi usaha.', awal: 'Bayangin kamu punya kantin dan mau buka cabang. Sebelum keluar uang, ', inti: 'cek dulu dua hal dari dalam usaha dan dua hal dari luar.', hal: 3, kata: 'Yang kuning itu intinya. Baca itu dulu, sisanya nyusul.',
    poin: [['kuat', 'Kekuatan', 'Kelebihan dari dalam', 4], ['lemah', 'Kelemahan', 'Kekurangan dari dalam', 5], ['peluang', 'Peluang', 'Kesempatan dari luar', 6], ['ancaman', 'Ancaman', 'Masalah dari luar', 7]] },
  { nama: 'Contoh kantin', judul: 'Kalau dipakai buat kantinmu.', awal: 'Tulis yang beneran terjadi, bukan yang kamu harapkan. ', inti: 'Satu kotak cukup diisi dua atau tiga hal yang paling berpengaruh.', hal: 8, kata: 'Coba ganti kantinnya sama usaha yang kamu tahu.',
    poin: [['kuat', 'Kekuatan', 'Rasanya enak dan murah', 8], ['lemah', 'Kelemahan', 'Modalnya masih sedikit', 8], ['peluang', 'Peluang', 'Ada gedung kuliah baru', 9], ['ancaman', 'Ancaman', 'Kantin baru di sebelah', 9]] },
  { nama: 'Cara pakainya', judul: 'Habis diisi, terus ngapain?', awal: 'SWOT belum selesai kalau baru jadi daftar. ', inti: 'Pakai kekuatanmu buat ambil peluang, dan beresin kelemahan sebelum ancamannya datang.', hal: 10, kata: 'Bagian ini cocok buat jawaban soal esai.',
    poin: [[1, 'Pasangkan', 'Kekuatan mana cocok buat peluang mana', 10], [2, 'Pilih satu', 'Mulai dari yang paling gampang', 11], [3, 'Kasih tanggal', 'Biar beneran dikerjain', 11], [4, 'Cek lagi', 'Ulang tiap awal semester', 12]] },
]

export const kartu: [tanya: string, jawab: string, hal: number][] = [
  ['Apa itu SWOT?', 'Cara menilai usaha dari 4 sisi: kekuatan, kelemahan, peluang, ancaman.', 3],
  ['Mana yang asalnya dari dalam usaha?', 'Kekuatan dan kelemahan.', 12],
  ['Mana yang asalnya dari luar usaha?', 'Peluang dan ancaman.', 12],
  ['Modal kantinmu sedikit. Itu termasuk apa?', 'Kelemahan, karena asalnya dari dalam.', 5],
  ['Ada gedung kuliah baru di dekat kantin. Itu termasuk apa?', 'Peluang, karena datangnya dari luar.', 9],
  ['SWOT udah diisi. Langkah berikutnya apa?', 'Pakai kekuatan buat ambil peluang, terus beresin kelemahan.', 10],
]

export const peta: [tanda: Tanda, nama: string, isi: [teks: string, hal: number][]][] = [
  ['kuat', 'Kekuatan', [['Dari dalam', 4], ['Bisa diatur sendiri', 4], ['Masakannya enak', 8]]],
  ['peluang', 'Peluang', [['Dari luar', 6], ['Bisa dimanfaatkan', 6], ['Gedung kuliah baru', 9]]],
  ['lemah', 'Kelemahan', [['Dari dalam', 5], ['Bisa diperbaiki', 5], ['Modalnya sedikit', 8]]],
  ['ancaman', 'Ancaman', [['Dari luar', 7], ['Bisa disiapkan', 7], ['Kantin sebelah', 9]]],
]

export const soal: { tanya: string; pilihan: string[]; benar: number; sebab: string; hal: number }[] = [
  { tanya: 'Kantin baru buka persis di sebelah kantinmu. Ini termasuk apa?', pilihan: ['Kekuatan', 'Kelemahan', 'Peluang', 'Ancaman'], benar: 3, sebab: 'Datangnya dari luar dan bikin susah, jadi ancaman.', hal: 7 },
  { tanya: 'Mana yang asalnya dari dalam usaha?', pilihan: ['Peluang dan ancaman', 'Kekuatan dan kelemahan', 'Kekuatan dan peluang', 'Kelemahan dan ancaman'], benar: 1, sebab: 'Dua-duanya bisa kamu atur sendiri.', hal: 12 },
  { tanya: 'Tempat makannya sempit. Paling pas masuk ke mana?', pilihan: ['Kelemahan', 'Ancaman', 'Peluang', 'Kekuatan'], benar: 0, sebab: 'Tempat itu punya usahamu sendiri, jadi dari dalam.', hal: 8 },
  { tanya: 'Kampus nerima lebih banyak mahasiswa baru. Buat kantinmu ini apa?', pilihan: ['Kekuatan', 'Ancaman', 'Peluang', 'Kelemahan'], benar: 2, sebab: 'Bukan kamu yang bikin, tapi bisa kamu manfaatkan.', hal: 6 },
  { tanya: 'SWOT udah diisi. Apa yang dikerjain duluan?', pilihan: ['Ditempel di dinding', 'Diisi ulang besok', 'Tambah kotak kelima', 'Pilih satu rencana, kasih tanggal'], benar: 3, sebab: 'Daftar aja belum cukup, harus jadi rencana.', hal: 11 },
]

export const obrolan: [tanya: string, jawab: string, hal: number][] = [
  ['Bedanya kelemahan sama ancaman apa?', 'Lihat asalnya. Kelemahan dari dalam usahamu, misalnya modal sedikit. Ancaman dari luar, misalnya kantin baru di sebelah.', 5],
  ['Kasih contoh selain kantin dong.', 'Usaha fotokopi. Kuat: dekat kampus. Lemah: mesinnya cuma satu. Peluang: musim skripsi. Ancaman: tugas makin banyak yang online. Contohnya dari aku, cara ngisinya dari materimu.', 3],
  ['Ini bakal keluar pas UTS nggak?', 'Aku nggak tahu soalnya. Tapi bagian dalam dan luar muncul hampir di tiap halaman, jadi pelajari itu dulu.', 12],
  ['Jelasin dalam satu kalimat.', 'SWOT itu cek kelebihan dan kekuranganmu, terus lihat kesempatan dan masalah di sekitarmu, sebelum ambil keputusan.', 3],
]
