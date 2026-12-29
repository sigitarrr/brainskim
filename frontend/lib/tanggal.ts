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
export const minggu = (mulai: string, kini: Date) => Math.floor(beda(kini, senin(waktu(mulai))) / 7) + 1
export const jadwalKe = (mulai: string, hari: number, jam: string, n: number) => {
  const d = tambah(senin(waktu(mulai)), (n - 1) * 7 + hari - 1)
  return waktu(iso(d), jam)
}

export const titik = (jam: string) => jam.replace(':', '.')
export const lengkap = (d: Date) => d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })
export const pendek = (d: Date) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })
export const sebut = (n: number) => n < 0 ? `Telat ${-n} hari` : n === 0 ? 'Hari ini' : n === 1 ? 'Besok' : `${n} hari lagi`
// "7.30", "7:30", "0730", "7" jadi "07:30" atau "07:00", null kalau bukan jam
export function bacaJam(teks: string) {
  const [, j, m = '00'] = teks.trim().match(/^(\d{1,2})(?:[.:, ]?(\d{2}))?$/) ?? []
  return j && +j < 24 && +m < 60 ? `${j.padStart(2, '0')}:${m}` : null
}
