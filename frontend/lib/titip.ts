// Nitipin file asli ke akun (Backblaze B2 lewat /api/berkas), biar kebuka juga di perangkat lain.
// Isi file dengan id yang sama nggak pernah berubah, jadi cukup dicek id-nya udah ada atau belum.
import { aturAkun } from './akun.ts'
import { samain, tiket } from './awan.ts'
import { ambilSini, taruh, utuh } from './berkas.ts'
import { baca, semuaId } from './data.ts'
import { dasar } from './sinkron.ts'

class Gagal extends Error { status: number; constructor(status: number) { super('titip ' + status); this.status = status } }
async function minta(isi: object) {
  const t = await tiket()
  if (!t) throw new Gagal(401)
  const r = await fetch('/api/berkas', { method: 'POST', headers: { authorization: `Bearer ${t}`, 'content-type': 'application/json' }, body: JSON.stringify(isi) })
  if (!r.ok) throw new Gagal(r.status)
  return r.json()
}
export const kosongin = () => minta({ aksi: 'kosongin' }).catch(e => { if (e.status !== 503) throw e })
export async function unduh(id: string): Promise<Blob | undefined> {
  const { url } = await minta({ aksi: 'ambil', id }), r = await fetch(url)
  if (r.status === 404) return undefined
  if (!r.ok) throw new Gagal(r.status)
  const f = await r.blob()
  await taruh([[id, f]]).catch(() => {}) // disimpan biar berikutnya langsung kebuka
  return f
}

async function naikin(id: string, f: Blob) {
  const { url } = await minta({ aksi: 'taruh', id, ukuran: f.size }), r = await fetch(url, { method: 'PUT', body: await utuh(f) })
  if (!r.ok) throw new Gagal(r.status)
}
// File yang mau dibaca Skim lewat akun harus udah ada di sana. Balikin id yang siap. Kuncinya sama kayak titipin, jadi nunggu kiriman yang lagi jalan.
export async function pastikan(id: string[]) {
  const kerja = async () => {
    const { file } = await minta({ aksi: 'daftar' }) as { file: Record<string, number> }, siap: string[] = []
    if (id.some(x => !(x in file))) await samain() // keterangannya duluan, biar nggak dikira yatim sama perangkat lain
    for (const x of id) {
      const f = x in file ? null : await ambilSini(x)
      if (f) await naikin(x, f)
      if (f || x in file) siap.push(x)
    }
    return siap
  }
  return navigator.locks ? await navigator.locks.request('brainskim-titip', kerja) : kerja()
}

let beres = '', jalan = false, jam: ReturnType<typeof setTimeout> | undefined, gagal = 0
const keadaan = () => `${dasar()?.uid} ${semuaId(baca()).sort()}`
export async function titipin() {
  if (jalan || !dasar() || keadaan() === beres) return
  jalan = true
  clearTimeout(jam)
  let sisa = 0
  const kerja = async () => {
    // Urutannya penting: lihat isi gudang dulu, baru samain data. Keterangan file selalu sampai duluan sebelum filenya,
    // jadi file yang nggak ada keterangannya di sini memang udah dihapus orangnya.
    const { file } = await minta({ aksi: 'daftar' }) as { file: Record<string, number> }
    if ((await samain())?.jadi !== 'sama') return
    const kini = keadaan(), id = new Set(semuaId(baca())), yatim = Object.keys(file).filter(x => !id.has(x))
    if (yatim.length) await minta({ aksi: 'hapus', id: yatim.slice(0, 1000) })
    const belum: [string, Blob][] = []
    for (const x of id) if (!(x in file)) { const f = await ambilSini(x); if (f) belum.push([x, f]) }
    sisa = belum.length
    for (const [x, f] of belum) {
      aturAkun({ file: 'naik', sisa })
      await naikin(x, f)
      sisa--
    }
    beres = kini; gagal = 0
    aturAkun({ file: 'aman', sisa: 0 })
  }
  try { await (navigator.locks ? navigator.locks.request('brainskim-titip', kerja) : kerja()) } catch (e) {
    const s = (e as Gagal).status
    aturAkun({ file: s === 503 ? undefined : s === 413 || s === 507 ? 'penuh' : 'gagal', sisa })
    jam = setTimeout(titipin, Math.min(15_000 * 2 ** gagal++, 600_000))
  } finally { jalan = false }
  if (beres && keadaan() !== beres && !gagal) titipin() // ada yang ditambah waktu lagi ngirim
}
export const lupain = () => { beres = ''; clearTimeout(jam) }
