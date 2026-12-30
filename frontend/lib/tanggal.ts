// Hitungan tanggal, minggu kuliah, dan pertemuan. Semuanya pakai jam lokal, bukan UTC.
export const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
export const UTS = 8, UAS = 16

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export function waktu(tgl: string, jam = '00:00') {
  const [y, b, h] = tgl.split('-').map(Number), [j, m] = jam.split(':').map(Number)
  return new Date(y, b - 1, h, j, m)
}
export const tambah = (d: Date, hari: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + hari, d.getHours(), d.getMinutes())
export const hariKe = (d: Date) => (d.getDay() + 6) % 7 + 1
export const senin = (d: Date) => tambah(waktu(iso(d)), 1 - hariKe(d))
// selisih hari kalender: besok pagi tetap 1 walau tinggal beberapa jam
export const beda = (ke: Date, dari: Date) => Math.round((waktu(iso(ke)).getTime() - waktu(iso(dari)).getTime()) / 864e5)

// Libur nasional dan cuti bersama dari SKB 3 Menteri (setneg.go.id). Tambah daftarnya tiap pemerintah ngumumin tahun berikutnya.
const NASIONAL: Record<string, string> = {
  '2026-08-17': 'Hari Kemerdekaan', '2026-08-25': 'Maulid Nabi', '2026-12-24': 'Cuti bersama Natal', '2026-12-25': 'Natal',
  '2027-01-01': 'Tahun Baru', '2027-01-05': 'Isra Mikraj', '2027-02-05': 'Cuti bersama Imlek', '2027-02-06': 'Imlek', '2027-03-08': 'Nyepi',
  '2027-03-09': 'Cuti bersama Idulfitri', '2027-03-10': 'Idulfitri', '2027-03-11': 'Idulfitri', '2027-03-12': 'Cuti bersama Idulfitri', '2027-03-15': 'Cuti bersama Idulfitri',
  '2027-03-25': 'Cuti bersama Wafat Yesus Kristus', '2027-03-26': 'Wafat Yesus Kristus', '2027-03-28': 'Paskah', '2027-05-01': 'Hari Buruh', '2027-05-06': 'Kenaikan Yesus Kristus',
  '2027-05-17': 'Iduladha', '2027-05-18': 'Cuti bersama Iduladha', '2027-05-19': 'Cuti bersama Waisak', '2027-05-20': 'Waisak', '2027-06-01': 'Hari Lahir Pancasila', '2027-06-06': 'Tahun Baru Islam',
  '2027-08-15': 'Maulid Nabi', '2027-08-17': 'Hari Kemerdekaan', '2027-12-24': 'Cuti bersama Natal', '2027-12-25': 'Natal', '2027-12-26': 'Isra Mikraj',
}
// SK Rektor UNEJ 1303/DST/UN25/DT.00.00/2026, baris Masa Kuliah
export const UNEJ = [{ nama: 'gasal', mulai: '2026-08-18', selesai: '2026-12-18' }, { nama: 'genap', mulai: '2027-02-22', selesai: '2027-06-25' }]

// libur: libur kampus yang diisi sendiri, di luar tanggal merah
export type Libur = { dari: string; sampai: string }
// berikut: tanggal masuk semester depan, diisi pas liburan
export type Kuliah = { mulai: string | null; libur?: Libur[]; berikut?: string }
const seminggu = (s: Date, k: Kuliah) => [0, 1, 2, 3, 4].every(i => tanggalLibur(iso(tambah(s, i)), k))
const tanggalLibur = (tgl: string, k: Kuliah) => NASIONAL[tgl] ?? (k.libur?.some(l => l.dari <= tgl && tgl <= l.sampai) ? 'Libur kampus' : '')
// '' = bukan libur. Sabtu ikut libur kalau Senin sampai Jumatnya libur semua.
export const libur = (d: Date, k: Kuliah) => tanggalLibur(iso(d), k) || (seminggu(senin(d), k) ? 'Libur seminggu' : '')

// Senin dari pertemuan 1 sampai 16. Minggu yang liburnya penuh dilewati, jadi nomor pertemuannya mundur seminggu.
let ingat = { kunci: '', isi: [] as Date[] }
function pekan(k: Kuliah) {
  const kunci = JSON.stringify([k.mulai, k.libur])
  if (ingat.kunci !== kunci) {
    const isi: Date[] = []
    for (let s = senin(waktu(k.mulai!)), i = 0; isi.length < UAS; s = tambah(s, 7), i++) if (i > 60 || !seminggu(s, k)) isi.push(s) // 60: jaga-jaga liburnya keisi bertahun-tahun
    ingat = { kunci, isi }
  }
  return ingat.isi
}
// di bawah 1 = belum mulai, 17 = udah selesai
export const minggu = (k: Kuliah, kini: Date) => {
  const s = senin(kini), p = pekan(k)
  return s > p[UAS - 1] ? UAS + 1 : p.filter(x => x <= s).length
}
export const jadwalKe = (k: Kuliah, hari: number, jam: string, n: number) => waktu(iso(tambah(pekan(k)[n - 1], hari - 1)), jam)
// Pertemuan 16 udah lewat. Kampus yang tanggal selesainya ketahuan ditunggu sampai tanggal itu.
export const kelar = (k: Kuliah, d: Date) => {
  const akhir = UNEJ.find(u => u.mulai === k.mulai)?.selesai
  return !!k.mulai && minggu(k, d) > UAS && !(akhir && iso(d) <= akhir)
}
// Sebelum minggu pertama, atau udah kelar dan belum masuk lagi
export const liburSemester = (k: Kuliah, d: Date) => !!k.mulai && (minggu(k, d) < 1 || kelar(k, d) && !(k.berikut && iso(d) >= k.berikut))
// Semester UNEJ yang lagi jalan atau yang berikutnya. Yang udah lewat nggak ditawarin.
export const tawaran = (kini: Date) => UNEJ.find(u => u.selesai >= iso(kini))
// Kapan kuliah lagi: yang diisi sendiri, atau kalender UNEJ kalau semesternya ikut UNEJ. null = belum ketahuan.
export const masukLagi = (k: Kuliah, d: Date) => !k.mulai ? null : iso(d) < k.mulai ? k.mulai : k.berikut ? k.berikut : UNEJ.some(u => u.mulai === k.mulai) ? UNEJ.find(u => u.mulai > k.mulai! && u.selesai >= iso(d))?.mulai ?? null : null
// Dulu tanggal masuk yang kosong diisi Senin minggu itu, jadi yang jatuh di libur semester ditanyain lagi
export const masukPasLibur = (mulai: string) => mulai > UNEJ[0].selesai && mulai < UNEJ[1].mulai

export const titik = (jam: string) => jam.replace(':', '.')
export const lengkap = (d: Date) => d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })
export const pendek = (d: Date) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })
export const sebut = (n: number) => n < 0 ? `Telat ${-n} hari` : n === 0 ? 'Hari ini' : n === 1 ? 'Besok' : `${n} hari lagi`
// "7.30", "7:30", "0730", "7" jadi "07:30" atau "07:00", null kalau bukan jam
export function bacaJam(teks: string) {
  const [, j, m = '00'] = teks.trim().match(/^(\d{1,2})(?:[.:, ]?(\d{2}))?$/) ?? []
  return j && +j < 24 && +m < 60 ? `${j.padStart(2, '0')}:${m}` : null
}
