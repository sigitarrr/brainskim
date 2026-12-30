// Obrolan sama Skim. Jawaban yang lagi jalan disimpan di sini, jadi tetap lanjut walau pindah menu.
import { useSyncExternalStore } from 'react'
import { ambil, macam } from './berkas.ts'
import { baca, CONTOH, idBaru, ubah, type Berkas, type Data, type Obrolan, type Ucapan } from './data.ts'
import { BATAS } from './gemini.ts'
import { bacaMateri, type Materi } from './materi.ts'

type Keadaan = { aktif: string | null; sumber: string | null; jalan: { id: string; teks: string } | null; galat: { id: string; teks: string } | null }
const awal: Keadaan = { aktif: null, sumber: null, jalan: null, galat: null }
let kini = awal, henti: AbortController | null = null
const pendengar = new Set<() => void>()
const atur = (x: Partial<Keadaan>) => { kini = { ...kini, ...x }; pendengar.forEach(f => f()) }
export const useObrol = () => useSyncExternalStore(f => { pendengar.add(f); return () => { pendengar.delete(f) } }, () => kini, () => awal)

const cari = (id: string | null) => baca()?.obrolan?.find(o => o.id === id)
const ganti = (id: string, f: (o: Obrolan) => Obrolan) => ubah(d => ({ obrolan: d.obrolan?.map(o => o.id === id ? f(o) : o) }))

// sumber: null = tanpa materi, 'semua' = semua file, id matkul, atau "idMatkul:pertemuan"
export const berkasSumber = (d: Data, sumber: string | null) => sumber === null ? [] : d.berkas.filter(b => b.id !== CONTOH && (sumber === 'semua' || b.matkul === sumber || `${b.matkul}:${b.ke}` === sumber))
// file terbaru duluan, sampai batas yang muat sekali kirim
export function muat(berkas: Berkas[]) {
  let total = 0, video = 0
  return berkas.toSorted((a, b) => b.masuk.localeCompare(a.masuk)).filter(b => b.yt ? ++video <= BATAS.video : total + b.ukuran <= BATAS.ukuran && !!(total += b.ukuran)).slice(0, BATAS.file)
}

export const bukaObrolan = (id: string | null) => atur({ aktif: id, sumber: id ? kini.sumber : null })
export const pilihSumber = (sumber: string | null) => { if (cari(kini.aktif)) ganti(kini.aktif!, o => ({ ...o, matkul: sumber })); atur({ sumber }) }
const daftarId = (x: string[]) => x.toSorted().join()
// filenya nambah, dihapus, atau catatannya diganti sesudah bahan belajarnya jadi
export const usang = (d: Data, sumber: string, m: Materi) => !!m.usang || daftarId(m.pilih) !== daftarId(muat(berkasSumber(d, sumber)).map(b => b.id))
// Bikin bahan belajar satu pertemuan. false kalau Skim lagi ngerjain yang lain.
export function ringkas(sumber: string, judul: string, ulang = false) {
  if (kini.jalan?.id === sumber || (baca()!.materi?.[sumber] && !ulang)) return true
  if (kini.jalan) return false
  susunMateri(sumber, judul)
  return true
}
async function susunMateri(sumber: string, judul: string) {
  const pilih = muat(berkasSumber(baca()!, sumber)).map(b => b.id)
  const minta = () => alirkan(sumber, [{ dari: 'aku', teks: `Bikin bahan belajar dari materi ${judul}.` }], sumber, true)
  // teksnya ada tapi nggak utuh = Gemini putus di tengah. Dicoba lagi sendiri, server otomatis pindah model.
  const baca1 = async () => { const h = await minta(); return { ...h, isi: h.galat || !h.teks ? null : bacaMateri(h.teks, h.file.map(macam)) } }
  let hasil = await baca1()
  for (let i = 0; i < 2 && !hasil.isi && hasil.teks; i++) hasil = await baca1()
  const { teks, file, galat, punya, isi } = hasil
  let salah = galat || (teks ? '' : 'Dihentikan sebelum jadi.')
  if (!salah) {
    if (!isi) salah = 'Jawaban Skim kepotong. Coba sekali lagi.'
    else try {
      ubah(d => ({ materi: { ...Object.fromEntries(Object.entries(d.materi ?? {}).filter(([k]) => d.matkul.some(m => m.id === k.split(':')[0]))), ...(d.matkul.some(m => m.id === sumber.split(':')[0]) && { [sumber]: { ...isi, kapan: new Date().toISOString(), file: file.map(b => b.id), pilih, lewat: punya - file.length } }) } }))
    } catch { salah = 'Nggak kesimpan, tempat di browser ini penuh. Hapus obrolan lama dulu di Riwayat.' }
  }
  atur({ jalan: null, galat: salah ? { id: sumber, teks: salah } : null })
}
// Tab Tanya Skim di halaman materi: lanjutin obrolan terakhir pertemuan itu, atau siapin yang baru
export function bukaTanya(sumber: string) { const o = baca()?.obrolan?.findLast(x => x.matkul === sumber); atur({ aktif: o?.id ?? null, sumber }) }
export const tutupTanya = () => { if (!cari(kini.aktif)) atur({ sumber: null }) }
export const stop = () => henti?.abort()

// sumber diisi = mulai obrolan baru, dipakai tombol dari halaman lain
export function tanya(teks: string, sumber?: string | null) {
  teks = teks.trim().slice(0, BATAS.teks)
  if (!teks || kini.jalan || !baca()) return false
  const lama = sumber === undefined ? cari(kini.aktif) : undefined
  const id = lama?.id ?? idBaru(), kapan = new Date().toISOString(), ucapan: Ucapan = { dari: 'aku', teks }
  try {
    if (lama) ganti(id, o => ({ ...o, kapan, pesan: [...o.pesan, ucapan] }))
    else ubah(d => ({ obrolan: [...d.obrolan ?? [], { id, judul: teks.slice(0, 60), matkul: sumber === undefined ? kini.sumber : sumber, kapan, pesan: [ucapan] }] }))
  } catch { atur({ galat: { id, teks: 'Tempat simpan obrolan di browser ini penuh. Hapus obrolan lama dulu di Riwayat.' } }); return false }
  atur({ aktif: id })
  jawab(id)
  return true
}

export async function jawab(id: string) {
  const o = cari(id)
  if (!o || kini.jalan) return
  const r = await alirkan(id, o.pesan.slice(-BATAS.riwayat).map(({ dari, teks }) => ({ dari, teks })), o.matkul)
  let { galat } = r
  if (r.teks.trim()) {
    try { ganti(id, x => ({ ...x, pesan: [...x.pesan, { dari: 'skim', teks: r.teks, ...(r.file.length && { file: r.file.map(b => b.nama), lewat: r.punya - r.file.length }) }] })) }
    catch { galat = 'Jawabannya nggak kesimpan, tempat di browser ini penuh. Hapus obrolan lama dulu di Riwayat.' }
  } else if (!galat) galat = 'Dihentikan sebelum Skim sempat jawab.'
  atur({ jalan: null, galat: galat ? { id, teks: galat } : null })
}

// Kirim ke Skim dan tampung jawabannya sambil jalan. Dipakai obrolan dan bahan belajar.
// Kalau dihentiin: galatnya kosong, dan buat bahan belajar teksnya juga dikosongin karena setengah jadi nggak kepakai.
async function alirkan(id: string, pesan: Ucapan[], sumber: string | null, materi = false) {
  henti = new AbortController()
  atur({ jalan: { id, teks: '' }, galat: null })
  let teks = '', galat = ''
  const file: Berkas[] = [], punya = berkasSumber(baca()!, sumber)
  try {
    const form = new FormData()
    form.set('pesan', JSON.stringify(pesan))
    if (materi) form.set('bentuk', 'materi')
    // file dulu baru video, urutannya sama kayak yang disusun server
    for (const b of muat(punya).toSorted((a, b) => +!!a.yt - +!!b.yt)) {
      if (b.yt) { form.append('video', `${b.yt} ${b.nama}`); file.push(b); continue }
      const isi = await ambil(b.id).catch(() => undefined)
      if (isi) { form.append('file', isi, b.nama); file.push(b) }
    }
    if (punya.length && !file.length) throw new Error(materi ? 'File aslinya nggak ada di perangkat ini. Buka di perangkat tempat kamu upload, atau upload ulang.' : 'File aslinya nggak ada di perangkat ini. Upload ulang, atau pilih Tanpa materi.')
    const r = await fetch('/api/skim', { method: 'POST', body: form, signal: henti.signal })
    if (!r.ok) throw new Error((await r.json().catch(() => null))?.pesan ?? 'Skim lagi bermasalah. Coba lagi.')
    const aliran = r.body!.getReader(), dekode = new TextDecoder()
    for (;;) {
      const { done, value } = await aliran.read().catch(e => { throw henti!.signal.aborted ? e : new Error('Jawabannya keputus di tengah jalan.') })
      if (done) break
      teks += dekode.decode(value, { stream: true })
      atur({ jalan: { id, teks } })
    }
  } catch (e) {
    if (henti.signal.aborted) { if (materi) teks = '' }
    else galat = e instanceof TypeError ? 'Nggak bisa nyambung. Cek internetmu, terus coba lagi.' : (e as Error).message
  }
  return { teks, galat, file, punya: punya.length }
}
