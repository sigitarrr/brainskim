// Nyamain data di browser sama yang di akun. Cuma baris yang berubah yang dikirim, jadi HP dan laptop nggak saling nimpa.
import { baca, idBaru, simpan, ubah, type Data } from './data.ts'
import { dariTabel, gabung, kunci, petakan, sidikSemua, susun, TABEL, type Baris, type Isi, type Sidik, type Tabel } from './baris.ts'

// versi: penanda yang ganti tiap ada yang nulis ke akun. Masih sama = nggak ada kabar baru, jadi nggak perlu ngunduh semuanya.
export type Dasar = { uid: string; email: string; versi: string; baris: Sidik }
export type Gudang = {
  versi(): Promise<string | null> // null = akunnya masih kosong
  tarik(t: Tabel): Promise<Isi[]>
  baru(isi: Isi): Promise<boolean> // bikin baris pengguna, false kalau udah ada
  klaim(isi: Isi, lama: string): Promise<boolean> // ganti baris pengguna kalau versinya masih yang lama
  tulis(t: Tabel, isi: Isi[]): Promise<void>
  hapus(t: Tabel, isi: Isi[]): Promise<void>
}
const KUNCI = 'brainskim-awan'
export function dasar(): Dasar | null { try { return JSON.parse(localStorage.getItem(KUNCI) ?? 'null') } catch { return null } }
export const simpanDasar = (d: Dasar | null) => d ? localStorage.setItem(KUNCI, JSON.stringify(d)) : localStorage.removeItem(KUNCI)

const kosong = (d: Data) => !d.mulai && !d.matkul.length && !d.tugas.length && !d.berkas.length && !d.obrolan?.length && !d.arsip?.length
const beda = (a: Sidik, b: Sidik) => Object.keys({ ...a, ...b }).some(k => a[k] !== b[k])
function sini() {
  if (baca() && !baca()!.idSem) ubah(() => ({ idSem: idBaru() }))
  const d = baca() ?? null
  return { d, baris: d ? petakan(d) : new Map() as Baris }
}
// ada perubahan di sini yang belum sampai ke akun
export function kotor() { const b = dasar(), { d, baris } = sini(); return !!d && (!b || beda(sidikSemua(baris), b.baris)) }

const ID = (k: string): Isi => { const [t, id] = [k.slice(0, k.indexOf('|')), k.slice(k.indexOf('|') + 1)]; if (t !== 'materi') return { id }; const i = id.lastIndexOf(':'); return { matkul: id.slice(0, i), ke: Number(id.slice(i + 1)) } }
// Balikin false kalau keduluan perangkat lain
async function kirim(g: Gudang, tuju: Baris, dari: Sidik, versi: string | null): Promise<string | false> {
  const p = tuju.get('pengguna')!.isi, dengan = (v: string) => ({ ...p, setelan: { ...p.setelan as Isi, versi: v } })
  const awal = idBaru(), akhir = idBaru(), s = sidikSemua(tuju)
  if (!(versi === null ? await g.baru(dengan(awal)) : await g.klaim(dengan(awal), versi))) return false
  for (const t of TABEL.slice(1)) { const isi = [...tuju].filter(([k, x]) => x.t === t && dari[k] !== s[k]).map(([, x]) => x.isi); if (isi.length) await g.tulis(t, isi) }
  for (const t of TABEL.slice(1).toReversed()) { const isi = Object.keys(dari).filter(k => k.startsWith(t + '|') && !tuju.has(k)).map(ID); if (isi.length) await g.hapus(t, isi) }
  // versinya diganti sekali lagi, biar yang sempat ngintip pas setengah jalan tahu harus ngambil ulang
  return await g.klaim(dengan(akhir), awal) && akhir
}

export type Hasil = { jadi: 'sama' | 'terhapus' | 'milikLain'; hilang: string[]; diarsip?: boolean }
// nama: dipakai kalau akunnya baru dan di browser ini belum ada apa-apa
export async function sinkron(g: Gudang, uid: string, email: string, nama: string): Promise<Hasil> {
  for (let coba = 0; coba < 6; coba++) {
    let b = dasar()
    if (b && b.uid !== uid) {
      if (kotor()) return { jadi: 'milikLain', hilang: [] }
      simpan(null); simpanDasar(null); b = null
    }
    const { d, baris } = sini()
    if (!d) b = null // isi browsernya hilang. Jangan dikira semuanya sengaja dihapus.
    const s = sidikSemua(baris), versi = await g.versi()
    if (versi === null && b) return { jadi: 'terhapus', hilang: [] }
    if (versi === null) {
      if (!d) { simpan({ nama, mulai: null, matkul: [], tugas: [], berkas: [] }); continue }
      const jadi = await kirim(g, baris, {}, null)
      if (!jadi) continue
      simpanDasar({ uid, email, versi: jadi, baris: s })
      return { jadi: 'sama', hilang: [] }
    }
    if (b && versi === b.versi) {
      if (!beda(s, b.baris)) return { jadi: 'sama', hilang: [] }
      const jadi = await kirim(g, baris, b.baris, versi)
      if (!jadi) continue
      simpanDasar({ uid, email, versi: jadi, baris: s })
      return { jadi: 'sama', hilang: [] }
    }
    const awan: Baris = new Map()
    for (const t of TABEL) for (const x of await g.tarik(t)) { const isi = dariTabel(t, x); awan.set(kunci(t, isi), { t, isi }) }
    if (!awan.has('pengguna')) continue
    const baru = !b && !!d && !kosong(d)
    const hasil = gabung(b || baru ? baris : new Map(), b?.baris ?? null, awan), sh = sidikSemua(hasil), sa = sidikSemua(awan)
    // Nggak ada yang perlu dikirim: tetap dipastiin versinya belum ganti selama ngunduh tadi
    const jadi = beda(sh, sa) ? await kirim(g, hasil, sa, versi) : await g.versi() === versi && versi
    if (!jadi || (baca() ?? null) !== d) continue // ada yang berubah di tengah jalan, ulang dari awal
    const id = (x: Data | null) => x ? [x, ...x.arsip ?? []].flatMap(y => y.berkas.map(f => f.id)) : []
    let hilang: string[] = []
    if (!d || beda(sh, s)) { const jadiData = susun(hasil, d), ada = new Set(id(jadiData)); hilang = id(d).filter(x => !ada.has(x)); simpan(jadiData) }
    simpanDasar({ uid, email, versi: jadi, baris: sh })
    return { jadi: 'sama', hilang, diarsip: baru }
  }
  throw new Error('Lagi rebutan sama perangkat lain. Dicoba lagi sebentar.')
}
