import { adaB2, daftar, hapus, link } from '@/lib/b2'
import { JATAH, MAKS } from '@/lib/jenis'
import { gagal } from '@/lib/gemini-kirim'

const PENUH = 9.5e9 // jatah gratis B2 10 GB buat semua orang, disisain dikit
let total = { jumlah: 0, kapan: 0 }
const jumlah = (x: Record<string, number>) => Object.values(x).reduce((a, b) => a + b, 0)

// Yang minta siapa? Ditanyain ke Supabase, bukan percaya kata browsernya.
async function siapa(minta: Request) {
  const tiket = minta.headers.get('authorization')
  if (!tiket) return null
  const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/user`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, authorization: tiket }, cache: 'no-store' })
  const id = r.ok ? (await r.json()).id : null
  return typeof id === 'string' && /^[\w-]{10,60}$/.test(id) ? id : null
}

export async function POST(minta: Request) {
  if ((minta.headers.get('sec-fetch-site') ?? 'same-origin') !== 'same-origin') return gagal(403, 'Nggak boleh dari sini.')
  if (!adaB2()) return gagal(503, 'Tempat filenya belum disambungin.')
  try {
    const uid = await siapa(minta)
    if (!uid) return gagal(401, 'Masuk lagi dulu ya.')
    const x = await minta.json().catch(() => null), punya = `${uid}/`
    const sah = (id: unknown): id is string => typeof id === 'string' && /^[\w-]{1,60}$/.test(id)
    if (x?.aksi === 'daftar') return Response.json({ file: Object.fromEntries(Object.entries(await daftar(punya)).map(([k, v]) => [k.slice(punya.length), v])) })
    if (x?.aksi === 'ambil' && sah(x.id)) return Response.json({ url: link('GET', punya + x.id) })
    if (x?.aksi === 'hapus' && Array.isArray(x.id) && x.id.length <= 1000 && x.id.every(sah)) { await hapus(x.id.map((id: string) => punya + id)); return Response.json({}) }
    if (x?.aksi === 'kosongin') { await hapus(Object.keys(await daftar(punya))); return Response.json({}) }
    if (x?.aksi === 'taruh' && sah(x.id) && Number.isInteger(x.ukuran) && x.ukuran > 0 && x.ukuran <= MAKS) {
      // shortcut: dihitung dari yang udah masuk, jadi beberapa kiriman barengan bisa lewat dikit. Pindah ke catatan di database kalau udah rame.
      const ada = await daftar(punya)
      delete ada[punya + x.id]
      if (jumlah(ada) + x.ukuran > JATAH) return gagal(413, 'Tempatmu udah penuh.')
      if (Date.now() - total.kapan > 60_000) total = { jumlah: jumlah(await daftar('')), kapan: Date.now() }
      if (total.jumlah + x.ukuran > PENUH) return gagal(507, 'Tempat BrainSkim lagi penuh.')
      total.jumlah += x.ukuran
      return Response.json({ url: link('PUT', punya + x.id, { ukuran: x.ukuran }) })
    }
    return gagal(400, 'Permintaannya nggak kebaca.')
  } catch (e) { console.error('berkas:', (e as Error).message); return gagal(502, 'Tempat filenya lagi nggak bisa dihubungi.') }
}
