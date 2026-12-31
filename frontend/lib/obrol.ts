// Obrolan sama Skim. Jawaban yang lagi jalan disimpan di sini, jadi tetap lanjut walau pindah menu.
import { useSyncExternalStore } from 'react'
import { kepala } from './akun.ts'
import { laju, potong } from './alir.ts'
import { ambil, macam, utuh } from './berkas.ts'
import { baca, CONTOH, idBaru, materiKe, ubah, type Berkas, type Data, type Obrolan, type Ucapan } from './data.ts'
import { BATAS } from './gemini.ts'
import { dasar } from './sinkron.ts'
import { tenang } from './lempar.ts'
import { bacaMateri, type Materi } from './materi.ts'

type Keadaan = { aktif: string | null; sumber: string | null; jalan: { id: string; teks: string } | null; galat: { id: string; teks: string } | null }
const awal: Keadaan = { aktif: null, sumber: null, jalan: null, galat: null }
let kini = awal, henti: AbortController | null = null
const pendengar = new Set<() => void>()
const atur = (x: Partial<Keadaan>) => { kini = { ...kini, ...x }; pendengar.forEach(f => f()) }
export const useObrol = () => useSyncExternalStore(f => { pendengar.add(f); return () => { pendengar.delete(f) } }, () => kini, () => awal)

// Jawaban yang lagi keluar disimpan terpisah, jadi yang digambar ulang tiap saat cuma kotak jawabannya, bukan satu halaman
let tampil = ''
const penonton = new Set<() => void>()
export const useAlir = () => useSyncExternalStore(f => { penonton.add(f); return () => { penonton.delete(f) } }, () => tampil, () => '')
// Tab yang nggak kelihatan nggak dikasih giliran gambar, jadi ada cadangan waktunya
const giliran = () => new Promise<void>(ok => { const t = setTimeout(ok, 250); requestAnimationFrame(() => { clearTimeout(t); ok() }) })
// Ngeluarin teks yang udah datang pelan-pelan. Balikin berapa huruf yang udah kelihatan.
async function keluarkan(id: string, isi: () => string, selesai: () => boolean, tanda: AbortSignal) {
  let n = 0, v = 0, lalu = performance.now()
  tampil = ''
  for (;;) {
    await giliran()
    if (tanda.aborted) return Math.floor(n)
    const teks = isi(), habis = selesai(), t = performance.now(), ms = Math.min(t - lalu, 100)
    lalu = t
    if (tenang() || document.hidden) n = teks.length
    else if (n < teks.length) { v = laju(v, teks.length - n, ms, habis); n = Math.min(teks.length, n + v * ms / 1000) }
    const baru = potong(teks, Math.floor(n))
    if (baru && baru !== tampil) {
      tampil = baru
      penonton.forEach(f => f())
      if (!kini.jalan?.teks) atur({ jalan: { id, teks: baru } })
    }
    if (habis && n >= teks.length) return n
  }
}

const LANGSUNG = 4e6 // server gratisnya nolak kiriman di atas 4,5 MB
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
export const usang = (d: Data, sumber: string, m: Materi) => !!m.usang || daftarId(m.pilih) !== daftarId(bakalDibaca(d, sumber, m.lewati).map(b => b.id))
// Yang dibaca Skim buat satu pertemuan: semua file kecuali yang nggak dicentang, urut dari yang paling dulu diupload
export function bakalDibaca(d: Data, sumber: string, lewati: string[] = []) {
  const semua = berkasSumber(d, sumber), sisa = semua.filter(b => !lewati.includes(b.id))
  return muat(sisa.length ? sisa : semua).toSorted((a, b) => a.masuk.localeCompare(b.masuk) || a.nama.localeCompare(b.nama, 'id', { numeric: true }))
}
// Kenapa bahan belajarnya perlu dibikin ulang, kosong kalau masih cocok
export function alasanUsang(d: Data, sumber: string, m: Materi) {
  const ada = new Set(berkasSumber(d, sumber).map(b => b.id)), baru = bakalDibaca(d, sumber, m.lewati).filter(b => !m.pilih.includes(b.id)).length
  if (baru) return `${baru} file belum ikut diringkas.`
  if (m.pilih.some(id => !ada.has(id))) return 'Ada file yang udah dihapus.'
  if (m.usang) return 'Catatannya udah kamu ubah.'
  const gagal = m.pilih.filter(id => !m.file.includes(id)).length
  return gagal ? `${gagal} file nggak kebuka waktu ini dibikin.` : usang(d, sumber, m) ? 'Materinya berubah sejak ini dibikin.' : ''
}
// Bikin bahan belajar satu pertemuan. false kalau Skim lagi ngerjain yang lain.
export function ringkas(sumber: string, judul: string, ulang = false, lewati?: string[]) {
  if (kini.jalan?.id === sumber || (materiKe(baca()!, sumber) && !ulang)) return true
  if (kini.jalan) return false
  susunMateri(sumber, judul, lewati ?? materiKe(baca()!, sumber)?.lewati ?? [])
  return true
}
async function susunMateri(sumber: string, judul: string, tanpa: string[]) {
  const isiKini = berkasSumber(baca()!, sumber), dibaca = bakalDibaca(baca()!, sumber, tanpa), pilih = dibaca.map(b => b.id), lewati = tanpa.filter(id => isiKini.some(b => b.id === id))
  const minta = () => alirkan(sumber, [{ dari: 'aku', teks: `Bikin bahan belajar dari materi ${judul}.` }], dibaca, isiKini.length, true)
  // teksnya ada tapi nggak utuh = Gemini putus di tengah. Dicoba lagi sendiri, server otomatis pindah model.
  const baca1 = async () => { const h = await minta(); return { ...h, isi: h.galat || !h.teks ? null : bacaMateri(h.teks, h.file.map(macam)) } }
  let hasil = await baca1()
  for (let i = 0; i < 2 && !hasil.isi && hasil.teks; i++) hasil = await baca1()
  const { teks, file, galat, punya, isi } = hasil
  let salah = galat || (teks ? '' : 'Dihentikan sebelum jadi.')
  if (!salah) {
    if (!isi) salah = 'Jawaban Skim kepotong. Coba sekali lagi.'
    else try {
      ubah(d => ({ materi: { ...Object.fromEntries(Object.entries(d.materi ?? {}).filter(([k]) => d.matkul.some(m => m.id === k.split(':')[0]))), ...(d.matkul.some(m => m.id === sumber.split(':')[0]) && { [sumber]: { ...isi, kapan: new Date().toISOString(), file: file.map(b => b.id), pilih, lewat: punya - file.length, ...(lewati.length && { lewati }) } }) } }))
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
  const punya = berkasSumber(baca()!, o.matkul)
  const r = await alirkan(id, o.pesan.slice(-BATAS.riwayat).map(({ dari, teks }) => ({ dari, teks })), muat(punya), punya.length)
  let { galat } = r
  if (r.teks.trim()) {
    try { ganti(id, x => ({ ...x, pesan: [...x.pesan, { dari: 'skim', teks: r.teks, ...(r.file.length && { file: r.file.map(b => b.nama), lewat: r.punya - r.file.length }) }] })) }
    catch { galat = 'Jawabannya nggak kesimpan, tempat di browser ini penuh. Hapus obrolan lama dulu di Riwayat.' }
  } else if (!galat) galat = 'Dihentikan sebelum Skim sempat jawab.'
  atur({ jalan: null, galat: galat ? { id, teks: galat } : null })
}

// Kirim ke Skim dan tampung jawabannya sambil jalan. Dipakai obrolan dan bahan belajar.
// Kalau dihentiin: galatnya kosong, dan buat bahan belajar teksnya juga dikosongin karena setengah jadi nggak kepakai.
async function alirkan(id: string, pesan: Ucapan[], dibaca: Berkas[], punya: number, materi = false) {
  henti = new AbortController()
  atur({ jalan: { id, teks: '' }, galat: null })
  let teks = '', galat = '', habis = false
  const file: Berkas[] = [], keluar = materi ? null : keluarkan(id, () => teks, () => habis, henti.signal)
  try {
    if (punya && !dibaca.length) throw new Error('Filenya lebih dari 18 MB, kegedean buat dibaca Skim. Bagi dua atau kecilin dulu ya.')
    // file dulu baru video, urutannya sama kayak yang disusun server
    const asli = dibaca.filter(b => !b.yt)
    const kirim = async (lewatAkun: boolean) => {
      const form = new FormData()
      form.set('pesan', JSON.stringify(pesan))
      if (materi) form.set('bentuk', 'materi')
      file.length = 0
      const siap = lewatAkun ? await import('./titip.ts').then(t => t.pastikan(asli.map(b => b.id))).catch(() => { throw new Error('Filenya belum bisa dikirim ke akunmu. Cek internet dan sisa tempatmu di Profil, terus coba lagi.') }) : []
      for (const b of dibaca.toSorted((a, b) => +!!a.yt - +!!b.yt)) {
        if (b.yt) { form.append('video', `${b.yt} ${b.nama}`); file.push(b); continue }
        if (lewatAkun) { if (siap.includes(b.id)) { form.append('simpanan', `${b.id} ${b.nama}`); file.push(b) } continue }
        const isi = await ambil(b.id).then(f => f && utuh(f)).catch(() => undefined)
        if (isi) { form.append('file', isi, b.nama); file.push(b) }
      }
      if (punya && !file.length) throw new Error(materi ? 'File aslinya belum bisa dibuka. Cek internetmu, atau buka di perangkat tempat kamu upload.' : 'File aslinya belum bisa dibuka. Cek internetmu, atau pilih Tanpa materi.')
      return fetch('/api/skim', { method: 'POST', headers: await kepala(), body: form, signal: henti!.signal })
    }
    const besar = !!dasar() && asli.reduce((a, b) => a + b.ukuran, 0) > LANGSUNG
    let r = await kirim(besar)
    if (r.status === 422 && !besar && dasar() && asli.length) r = await kirim(true)
    if (!r.ok) throw new Error((await r.json().catch(() => null))?.pesan ?? 'Skim lagi bermasalah. Coba lagi.')
    const aliran = r.body!.getReader(), dekode = new TextDecoder()
    for (;;) {
      const { done, value } = await aliran.read().catch(e => { throw henti!.signal.aborted ? e : new Error('Jawabannya keputus di tengah jalan.') })
      if (done) break
      teks += dekode.decode(value, { stream: true })
      if (materi) atur({ jalan: { id, teks } })
    }
  } catch (e) {
    if (henti.signal.aborted) { if (materi) teks = '' }
    else galat = e instanceof TypeError ? 'Nggak bisa nyambung. Cek internetmu, terus coba lagi.' : (e as Error).message
  }
  habis = true
  const n = await keluar
  if (keluar && henti.signal.aborted) teks = teks.slice(0, n!) // dihentiin: yang kesimpan sama kayak yang udah kelihatan
  return { teks, galat, file, punya }
}
