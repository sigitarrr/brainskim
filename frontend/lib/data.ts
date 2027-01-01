import type { Materi } from './materi.ts'
import { beda, hariKe, iso, jadwalKe, kelar, libur, minggu, UAS, UTS, waktu, type Libur } from './tanggal.ts'

// hari null = folder tanpa jadwal (organisasi, lomba), filenya masuk pertemuan 0
// sampai kosong = dikira 100 menit (2 SKS). acara: pertemuan yang isinya diganti, '' = UTS atau UAS bawaannya dijadiin materi biasa
export type Acara = 'Kuis' | 'UTS' | 'UAS'
export type Matkul = { id: string; nama: string; hari: number | null; jam: string; sampai?: string; acara?: Record<number, Acara | ''> }
export type Tugas = { id: string; nama: string; matkul: string | null; tgl: string; jam: string; kelompok: boolean; selesai: string | null }
export type Berkas = { id: string; nama: string; ukuran: number; matkul: string; ke: number; masuk: string; yt?: string }
export type Ucapan = { dari: 'aku' | 'skim'; teks: string; file?: string[]; lewat?: number }
export type Obrolan = { id: string; judul: string; matkul: string | null; kapan: string; pesan: Ucapan[] }
// tanpa: pertemuan yang dosennya nggak ngasih materi, ditulis "idMatkul:pertemuan"
// materi: bahan belajar yang udah dibikin Skim, kuncinya sama kayak tanpa
// Semester yang lagi nggak dibuka disimpan utuh, jadi bisa dibuka lagi kapan aja
export type Arsip = { id: string } & Pick<Data, 'semester' | 'mulai' | 'libur' | 'berikut' | 'matkul' | 'tugas' | 'berkas' | 'tanpa' | 'materi' | 'obrolan' | 'dibuka'>
export type Data = {
  nama: string; kampus?: string; semester?: number; mulai: string | null; libur?: Libur[]; berikut?: string; matkul: Matkul[]; tugas: Tugas[]; berkas: Berkas[]
  tanpa?: string[]; materi?: Record<string, Materi>; arsip?: Arsip[]; obrolan?: Obrolan[]; dibuka?: string; kecil?: boolean
  tanyaLagi?: string // sebelum tanggal ini jangan nanya soal masuk lagi
  tutupKelar?: string // kartu semester selesai yang udah ditutup, isinya tanggal masuk semester itu
  sambut?: boolean // pop-up perkenalan udah pernah muncul
  idSem?: string // penanda semester yang lagi dibuka, biar tetap dikenal di akun walau pindah ke arsip
  emailMati?: boolean // email pengingat dimatiin dari Profil
  yakinMulai?: string // tanggal masuk yang udah ditanyain dan dibilang bener
}

// Yang dipakai layar selalu data di browser ini. Kalau udah login, lib/sinkron.ts nyamain sama yang di akun.
const KUNCI = 'brainskim'
const pendengar = new Set<() => void>()
let isi: Data | null | undefined

export function baca() {
  if (isi === undefined) {
    const teks = localStorage.getItem(KUNCI)
    try { isi = teks ? JSON.parse(teks) as Data : null } catch {
      localStorage.setItem(KUNCI + '-rusak', teks!) // jangan sampai ketimpa, siapa tahu masih bisa diselamatkan
      isi = null
    }
  }
  return isi
}
const kabari = () => pendengar.forEach(f => f())
const tabLain = (e: StorageEvent) => { if (e.key === KUNCI || e.key === null) { isi = undefined; kabari() } }
export function dengar(f: () => void) {
  if (!pendengar.size) addEventListener('storage', tabLain)
  pendengar.add(f)
  return () => { pendengar.delete(f); if (!pendengar.size) removeEventListener('storage', tabLain) }
}

export function simpan(d: Data | null) {
  if (d) localStorage.setItem(KUNCI, JSON.stringify(d))
  else localStorage.removeItem(KUNCI)
  isi = d
  kabari()
}
// Browser nolak nyimpen karena tempatnya penuh. Firefox lama namanya NS_ERROR_DOM_QUOTA_REACHED.
export const penuh = (e: unknown) => e instanceof DOMException && /quota/i.test(e.name)
export const PENUH = 'Nggak kesimpan, tempat di browser ini penuh. Hapus obrolan lama di Skim AI atau semester lama di Profil dulu.'
export const ubah = (f: (d: Data) => Partial<Data>) => { const d = baca(); if (d) simpan({ ...d, ...f(d) }) }
export const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

export const singkat = (nama: string) => {
  const k = nama.trim().split(/\s+/)
  return (k[1] ? k[0][0] + k[1][0] : k[0].slice(0, 2)).toUpperCase()
}
export const batas = (t: Tugas) => waktu(t.tgl, t.jam)
// merah = mepet atau telat, kuning = 2 sampai 3 hari lagi, hijau = aman (beres atau masih lama)
export const warnaTugas = (t: Tugas, kini: Date) => t.selesai ? 'hijau' : batas(t) < kini || beda(batas(t), kini) <= 1 ? 'merah' : beda(batas(t), kini) <= 3 ? 'kuning' : 'hijau'
// Dipakai bareng Kalender, Dashboard, dan folder: tugas terdekat merah, tanggal sesudahnya kuning, sisanya hijau. Yang mepet tetap merah atau kuning walau urutannya di belakang.
export function warnaAntre(d: Data, kini: Date) {
  const urut = [...new Set(belum(d).map(t => t.tgl))].sort()
  return (t: Tugas) => { const w = warnaTugas(t, kini); return t.selesai || w !== 'hijau' ? w : t.tgl === urut[0] ? 'merah' : t.tgl === urut[1] ? 'kuning' : w }
}
export const belum = (d: Data) => d.tugas.filter(t => !t.selesai).sort((a, b) => +batas(a) - +batas(b))
export const kelasHari = (d: Data, tgl: Date) => {
  if (!d.mulai || libur(tgl, d)) return []
  const m = minggu(d, tgl)
  return m < 1 || m > UAS ? [] : d.matkul.filter(x => x.hari === hariKe(tgl)).sort((a, b) => a.jam.localeCompare(b.jam))
}
export const acaraKe = (m: Matkul, n: number): Acara | null => (m.acara?.[n] ?? (n === UTS ? 'UTS' : n === UAS ? 'UAS' : '')) || null
// UTS dan UAS cuma satu per matkul, jadi yang lama balik jadi materi biasa. Kuis boleh banyak.
export function aturAcara(m: Matkul, n: number, a: Acara | null): Matkul {
  const acara: Matkul['acara'] = { ...m.acara, [n]: a ?? '' }
  if (a && a !== 'Kuis') for (let i = 1; i <= UAS; i++) if (i !== n && acaraKe(m, i) === a) acara[i] = ''
  return { ...m, acara }
}
export function selesai(m: Matkul) {
  if (m.sampai && m.sampai > m.jam) return m.sampai
  const [j, n] = m.jam.split(':').map(Number), x = Math.min(j * 60 + n + 100, 23 * 60 + 59)
  return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`
}
export const usai = (m: Matkul, tgl: Date, kini: Date) => waktu(iso(tgl), selesai(m)) <= kini

export const tandai = (d: Data, id: string, n: number, kosong: boolean) => { const k = `${id}:${n}`, sisa = (d.tanpa ?? []).filter(x => x !== k); return { tanpa: kosong ? [...sisa, k] : sisa } }

// Materi contoh, isinya di lib/contoh.ts. Tombol buat naruhnya udah dihapus, tapi yang terlanjur naruh masih bisa buka dan hapus.
export const CONTOH = 'contoh'

export type Status = 'ujian' | 'ada' | 'tanpa' | 'bolong' | 'kini' | 'nanti'
export function status(d: Data, m: Matkul, n: number, kini: Date): Status {
  if (acaraKe(m, n)) return 'ujian'
  if (d.berkas.some(b => b.matkul === m.id && b.ke === n)) return 'ada'
  if (d.tanpa?.includes(`${m.id}:${n}`)) return 'tanpa'
  if (!d.mulai || m.hari === null) return 'nanti'
  const w = jadwalKe(d, m.hari, m.jam, n)
  if (libur(w, d)) return 'tanpa'
  if (w <= kini) return 'bolong'
  return minggu(d, kini) === n ? 'kini' : 'nanti'
}
// pertemuan terakhir yang kelasnya sudah mulai, 0 kalau belum ada
export function terakhir(d: Data, m: Matkul, kini: Date) {
  if (!d.mulai || m.hari === null) return 0
  for (let n = UAS; n > 0; n--) if (jadwalKe(d, m.hari, m.jam, n) <= kini) return n
  return 0
}
// Folder yang tadinya tanpa jadwal nyimpan filenya di pertemuan 0. Begitu dikasih hari, filenya dipindah biar tetap kelihatan.
export const rapikan = (d: Data, kini: Date): Data => ({ ...d, berkas: d.berkas.map(b => {
  const m = b.ke ? undefined : d.matkul.find(x => x.id === b.matkul)
  return m && m.hari !== null ? { ...b, ke: terakhir(d, m, kini) || 1 } : b
}) })
export const belumMasuk = (d: Data, kini: Date) => d.matkul.flatMap(m => {
  const n = terakhir(d, m, kini)
  return n && status(d, m, n, kini) === 'bolong' ? [{ m, n }] : []
})

const rapat = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
// Kata yang ada di banyak nama matkul, jadi nggak bisa dipakai nebak
const UMUM = new Set('pengantar dasar pendidikan prinsip konsep teori praktikum lanjut sistem informasi teknologi komputer materi tugas kuliah semester pertemuan minggu'.split(' '))
const BUKAN_KODE = new Set(['KE', 'DI', 'IMG', 'PPT', 'UTS', 'UAS', 'WA'])
const pecah = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
// singkatan yang biasa dipakai: Pemrograman Web = PW, Pendidikan Agama Islam = PAI, Algoritma dan Pemrograman 2 = AP2
function kodeMatkul(nama: string) {
  const k = pecah(nama), awal = (x: string[]) => x.map(y => /^\d/.test(y) ? y : y[0]).join('').toUpperCase()
  return k.length < 2 ? [] : [awal(k), awal(k.filter(x => x !== 'dan')), ...(k.some(x => /^\d/.test(x)) ? [] : [singkat(nama)])].filter(x => /^[A-Z]{2}/.test(x) && !BUKAN_KODE.has(x))
}
// Nama lengkap dulu, terus singkatan, terus kata khasnya. Kalau dua matkul sama kuat, mending kosong daripada nyasar.
function matkulDari(d: Data, nama: string) {
  const n = rapat(nama), kata = new Set(pecah(nama)), kode = new Set(nama.toUpperCase().split(/[^A-Z0-9]+/))
  const menang = (nilai: (m: Matkul) => number) => {
    const x = d.matkul.map(m => ({ id: m.id, n: nilai(m) })), atas = Math.max(0, ...x.map(y => y.n)), juara = x.filter(y => y.n === atas)
    return atas && juara.length === 1 ? juara[0].id : ''
  }
  return menang(m => { const r = rapat(m.nama); return r && (r.length < 5 ? kata.has(r) : n.includes(r)) ? r.length : 0 })
    || menang(m => Math.max(0, ...kodeMatkul(m.nama).filter(k => kode.has(k)).map(k => k.length)))
    || menang(m => [...new Set(pecah(m.nama))].filter(k => k.length > 3 && !UMUM.has(k) && kata.has(k)).length)
}
// dari: alasan matkulnya kepilih. nomor: pertemuannya beneran ketulis di nama file.
export type Tempat = { matkul: string; ke: number; dari?: 'nama' | 'kelas' | 'folder'; nomor?: boolean }
// Tebak folder dan pertemuan dari nama file. Nggak ketemu = kelas hari ini, dan kalau itu juga nggak ada, matkulnya kosong biar dipilih sendiri.
// tetap: foldernya udah pasti, tinggal pertemuannya.
export function tebak(d: Data, file: string, kini: Date, tetap?: string): Tempat {
  const nama = file.replace(/\.[a-z]{3,4}$/i, ''), pasti = d.matkul.find(x => x.id === tetap)?.id, dariNama = pasti ? '' : matkulDari(d, nama)
  const id = pasti ?? (dariNama || kelasHari(d, kini).filter(x => waktu(iso(kini), x.jam) <= kini).at(-1)?.id)
  const m = d.matkul.find(x => x.id === id), angka = Number(nama.match(/(?:pertemuan|pert|minggu|week|sesi|(?<![a-z])p)[\s._-]*(?:ke)?[\s._-]*(\d{1,2})(?!\d)/i)?.[1])
  const ujian = nama.toUpperCase().match(/(?<![A-Z])(UTS|UAS)(?![A-Z])/)?.[1]
  const diUjian = m && ujian ? Array.from({ length: UAS }, (_, i) => i + 1).find(n => acaraKe(m, n) === ujian) : undefined
  const nomor = angka >= 1 && angka <= UAS ? angka : diUjian
  if (!m) return { matkul: '', ke: nomor ?? 1, nomor: !!nomor }
  return { matkul: m.id, ke: m.hari === null ? 0 : nomor ?? (terakhir(d, m, kini) || 1), dari: pasti ? 'folder' : dariNama ? 'nama' : 'kelas', nomor: m.hari !== null && !!nomor }
}

// Bahan belajar satu pertemuan. Kalau semua file asalnya udah dihapus, bahannya dianggap nggak ada.
export function materiKe(d: Data, sumber: string) {
  const x = d.materi?.[sumber]
  return x?.file.some(id => d.berkas.some(b => b.id === id)) ? x : undefined
}
// Nama yang cuma beda "revisi", "final", "v2", atau "(1)" dianggap versi lain dari file yang sama
const versi = (nama: string) => pecah(nama.replace(/\.[a-z]{3,4}$/i, '').replace(/\(\d+\)|(?<![a-z])v(?:er|ersi)?[\s._-]?\d+(?![a-z\d])/gi, ' ')).filter(k => !/^(?:revisi|rev|final|fix|fixed|baru|new|update|copy|salinan|terbaru)$/.test(k)).sort().join(' ')
export const mirip = (a: string, b: string) => !!versi(a) && versi(a) === versi(b)
// File lama diganti yang baru. Bahan belajarnya nggak dibuang: tetap kebuka, cuma dibilang ada file yang belum ikut.
export function gantiBerkas(d: Data, baru: Berkas[], tukar: Map<string, string>): Partial<Data> {
  const id = (x: string) => tukar.get(x) ?? x
  const materi = d.materi && Object.fromEntries(Object.entries(d.materi).map(([k, m]) => [k, [...m.file, ...m.lewati ?? []].some(x => tukar.has(x)) ? { ...m, file: m.file.map(id), ...(m.lewati && { lewati: m.lewati.map(id) }) } : m]))
  return { berkas: [...d.berkas.filter(b => !tukar.has(b.id)), ...baru], ...(materi && { materi }), ...(d.dibuka && { dibuka: id(d.dibuka) }) }
}
// File terakhir di pertemuannya dihapus = bahan belajarnya ikut, biar nggak nempel ke file berikutnya
export function hapusBerkas(d: Data, id: string): Partial<Data> {
  const b = d.berkas.find(x => x.id === id), berkas = d.berkas.filter(x => x.id !== id)
  if (!b || berkas.some(x => x.matkul === b.matkul && x.ke === b.ke)) return { berkas }
  const materi = { ...d.materi }
  delete materi[`${b.matkul}:${b.ke}`]
  return { berkas, materi }
}

// file yang isinya beneran disimpan: contoh sama video YouTube nggak punya isi
export const semuaId = (d: Data | null | undefined) => d ? [d, ...d.arsip ?? []].flatMap(s => s.berkas.filter(b => b.id !== CONTOH && !b.yt).map(b => b.id)) : []
export const terpakai = (d: Data) => [d, ...d.arsip ?? []].reduce((a, s) => a + s.berkas.reduce((b, f) => b + f.ukuran, 0), 0)
export const namaSemester = (s: Pick<Data, 'semester' | 'mulai'>) => s.semester ? `Semester ${s.semester}` : s.mulai ? `Mulai ${waktu(s.mulai).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}` : 'Semester ini'
// Tuker semester yang lagi dibuka sama salah satu arsip, atau mulai yang baru kalau id-nya null.
// Obrolan yang nyambung ke matkul ikut semesternya, yang umum tetap kebuka.
export function gantiSemester(d: Data, id: string | null): Data {
  const tuju = d.arsip?.find(a => a.id === id), umum = (o: Obrolan) => o.matkul === null || o.matkul === 'semua'
  const { idSem, semester, mulai, libur, berikut, matkul, tugas, berkas, tanpa, materi, dibuka, obrolan = [], arsip = [], ...tetap } = d
  const lama: Arsip = { id: idSem ?? idBaru(), semester, mulai, libur, berikut, matkul, tugas, berkas, tanpa, materi, dibuka, obrolan: obrolan.filter(o => !umum(o)) }
  const nomor = [semester, ...arsip.map(a => a.semester)].filter(n => n !== undefined)
  const baru = tuju ?? { semester: nomor.length ? Math.min(Math.max(...nomor) + 1, 14) : undefined, mulai: null, libur: undefined, berikut: undefined, matkul: [], tugas: [], berkas: [], tanpa: [], materi: {}, dibuka: undefined, obrolan: [] }
  return { ...tetap, idSem: tuju?.id ?? idBaru(), semester: baru.semester, mulai: baru.mulai, libur: baru.libur, berikut: baru.berikut, matkul: baru.matkul, tugas: baru.tugas, berkas: baru.berkas, tanpa: baru.tanpa, materi: baru.materi, dibuka: baru.dibuka,
    obrolan: [...obrolan.filter(umum), ...baru.obrolan ?? []], arsip: [...arsip.filter(a => a !== tuju), ...(matkul.length || tugas.length || berkas.length ? [lama] : [])] }
}

// lagi buka semester lama dari arsip, padahal yang lebih baru udah ada
export const bukaLama = (d: Data) => !!d.arsip?.some(a => !a.mulai || a.mulai > (d.mulai ?? ''))
// Pop-up habis semester kelar. tanggal: tanya kapan masuk lagi. mulai: tanggalnya udah sampai, ajak isi jadwal baru.
export function tanyaMasuk(d: Data, kini: Date): 'tanggal' | 'mulai' | null {
  if (!d.matkul.length || !kelar(d, kini) || bukaLama(d) || d.tanyaLagi && iso(kini) < d.tanyaLagi) return null
  return !d.berikut ? 'tanggal' : iso(kini) >= d.berikut ? 'mulai' : null
}
