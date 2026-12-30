// Cadangan jadi satu file: tanda, panjang keterangan, keterangan (JSON), terus isi semua file disambung.
// Potongannya dibaca pakai slice, jadi cadangan 500 MB nggak perlu masuk memori sekaligus.
import { baca, CONTOH, simpan, type Arsip, type Data, type Matkul } from './data.ts'
import { ambil, buang, macam, taruh } from './berkas.ts'
import { rapihMateri, type Materi } from './materi.ts'
import { sahId } from './youtube.ts'

const TANDA = 'BRAINSKIM1\n', KEPALA = TANDA.length + 12
export type File1 = [id: string, isi: Blob]

export function bungkus(data: Data, file: File1[]) {
  const teks = new Blob([JSON.stringify({ data, file: file.map(([id, f]) => ({ id, ukuran: f.size })) })])
  return new Blob([TANDA, String(teks.size).padStart(12, '0'), teks, ...file.map(([, f]) => f)], { type: 'application/octet-stream' })
}
const SALAH = 'Ini bukan file cadangan BrainSkim, atau filenya rusak.'
export async function bongkar(b: Blob): Promise<{ data: Data; file: File1[] }> {
  const kepala = await b.slice(0, KEPALA).text(), panjang = Number(kepala.slice(TANDA.length))
  if (!kepala.startsWith(TANDA) || !panjang || panjang > 50e6) throw new Error(SALAH)
  let x
  try { x = JSON.parse(await b.slice(KEPALA, KEPALA + panjang).text()) } catch { throw new Error(SALAH) }
  const data = sahData(x?.data)
  if (!data || !Array.isArray(x.file)) throw new Error(SALAH)
  let di = KEPALA + panjang
  const file: File1[] = []
  for (const f of x.file) {
    if (typeof f?.id !== 'string' || !Number.isSafeInteger(f.ukuran) || f.ukuran < 0) throw new Error(SALAH)
    file.push([f.id, b.slice(di, di += f.ukuran)])
  }
  if (di !== b.size) throw new Error('File cadangannya kepotong. Coba ambil dari salinan yang lain.')
  return { data, file }
}

/* eslint-disable @typescript-eslint/no-explicit-any -- isinya dari file luar, dicek satu-satu di sini */
const jam = (x: unknown): x is string => typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x)
const tgl = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && !isNaN(+new Date(x))
const kapan = (x: unknown): x is string => typeof x === 'string' && !isNaN(+new Date(x))
const kata = (x: unknown): x is string => typeof x === 'string' && !!x.trim()
const larik = (x: unknown): any[] => Array.isArray(x) ? x.filter(y => y && typeof y === 'object') : []
const nomor = (x: unknown) => Number.isInteger(x) && (x as number) >= 1 && (x as number) <= 14 ? x as number : undefined

function sahSemester(x: any) {
  const matkul: Matkul[] = larik(x.matkul).filter(m => kata(m.id) && kata(m.nama) && jam(m.jam) && (m.hari === null || Number.isInteger(m.hari) && m.hari >= 1 && m.hari <= 7)).map(m => ({
    id: m.id, nama: m.nama, hari: m.hari, jam: m.jam, ...(jam(m.sampai) && { sampai: m.sampai }),
    ...(m.acara && typeof m.acara === 'object' && { acara: Object.fromEntries(Object.entries(m.acara).filter(([n, a]) => +n >= 1 && +n <= 16 && ['', 'Kuis', 'UTS', 'UAS'].includes(a as string))) as Matkul['acara'] }) }))
  const ada = new Set(matkul.map(m => m.id))
  const berkas = larik(x.berkas).filter(b => kata(b.id) && kata(b.nama) && ada.has(b.matkul) && Number.isInteger(b.ke) && b.ke >= 0 && b.ke <= 16 && kapan(b.masuk) && b.ukuran >= 0 && (b.yt === undefined || sahId(String(b.yt))))
    .map(b => ({ id: b.id, nama: b.nama, ukuran: Number(b.ukuran), matkul: b.matkul, ke: b.ke, masuk: b.masuk, ...(b.yt && { yt: b.yt }) }))
  const materi: Record<string, Materi> = {}
  for (const [k, m] of Object.entries<any>(x.materi && typeof x.materi === 'object' ? x.materi : {})) {
    if (!ada.has(k.split(':')[0]) || !m || !Array.isArray(m.file) || !m.file.every(kata) || !Array.isArray(m.pilih) || !m.pilih.every(kata) || !kapan(m.kapan)) continue
    const isi = rapihMateri(m, m.file.map((id: string) => { const b = berkas.find(y => y.id === id); return b ? macam(b) : 'pdf' }))
    if (isi) materi[k] = { ...isi, kapan: m.kapan, file: m.file, pilih: m.pilih, lewat: Number(m.lewat) || 0, ...(m.usang && { usang: true }) }
  }
  return {
    semester: nomor(x.semester), mulai: tgl(x.mulai) ? x.mulai as string : null, libur: larik(x.libur).filter(l => tgl(l.dari) && tgl(l.sampai) && l.dari <= l.sampai).map(l => ({ dari: l.dari, sampai: l.sampai })), matkul, berkas, materi, ...(tgl(x.berikut) && { berikut: x.berikut as string }),
    tugas: larik(x.tugas).filter(t => kata(t.id) && kata(t.nama) && tgl(t.tgl) && jam(t.jam)).map(t => ({ id: t.id, nama: t.nama, matkul: ada.has(t.matkul) ? t.matkul : null, tgl: t.tgl, jam: t.jam, kelompok: !!t.kelompok, selesai: kapan(t.selesai) ? t.selesai : null })),
    tanpa: (Array.isArray(x.tanpa) ? x.tanpa : []).filter(kata),
    obrolan: larik(x.obrolan).filter(o => kata(o.id) && typeof o.judul === 'string' && (o.matkul === null || kata(o.matkul)) && kapan(o.kapan) && larik(o.pesan).length && o.pesan.every((p: any) => p && ['aku', 'skim'].includes(p.dari) && typeof p.teks === 'string'))
      .map(o => ({ id: o.id, judul: o.judul, matkul: o.matkul, kapan: o.kapan, pesan: o.pesan.map((p: any) => ({ dari: p.dari, teks: p.teks, ...(Array.isArray(p.file) && { file: p.file.filter(kata), lewat: Number(p.lewat) || 0 }) })) })),
    ...(kata(x.dibuka) && { dibuka: x.dibuka }),
  }
}
export function sahData(x: any): Data | null {
  if (!x || typeof x !== 'object' || !kata(x.nama) || !Array.isArray(x.matkul) || !Array.isArray(x.tugas) || !Array.isArray(x.berkas)) return null
  return { nama: x.nama.trim().slice(0, 20), ...(kata(x.kampus) && { kampus: x.kampus.slice(0, 60) }), ...(x.kecil === true && { kecil: true }), ...sahSemester(x),
    arsip: larik(x.arsip).filter(a => kata(a.id)).map((a): Arsip => ({ id: a.id, ...sahSemester(a) })) }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

const semuaId = (d: Data | null | undefined) => d ? [d, ...d.arsip ?? []].flatMap(s => s.berkas.filter(b => b.id !== CONTOH && !b.yt).map(b => b.id)) : []

// balikin jumlah file yang isinya udah nggak ada di browser, biar bisa dikabarin
export async function unduhCadangan(kini: Date) {
  const d = baca()!, id = [...new Set(semuaId(d))], file: File1[] = []
  for (const x of id) { const f = await ambil(x); if (f) file.push([x, f]) }
  const url = URL.createObjectURL(bungkus(d, file)), t = kini
  Object.assign(document.createElement('a'), { href: url, download: `cadangan-${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}.brainskim` }).click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return id.length - file.length
}
// File baru masuk dulu, baru datanya diganti. Kalau gagal di tengah, yang lama masih utuh.
export async function pasangCadangan({ data, file }: { data: Data; file: File1[] }) {
  const lama = semuaId(baca()), perlu = new Set(semuaId(data))
  await taruh(file.filter(([id]) => perlu.has(id)))
  simpan(data)
  await buang(lama.filter(id => !perlu.has(id))).catch(() => {})
}
