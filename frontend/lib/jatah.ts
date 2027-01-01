// Siapa yang minta, dan masih boleh pakai Skim nggak hari ini. Cuma dipakai di server, hitungannya di database/002_jatah.sql dan 003_batas_balik.sql.
import { gagal } from './gemini-kirim.ts'

export const SEHARI = 40 // satu pertanyaan, satu rangkuman, atau satu foto jadwal = satu

// Ditanyain ke Supabase, bukan percaya kata browsernya.
export async function siapa(minta: Request) {
  const tiket = minta.headers.get('authorization')
  if (!tiket) return null
  const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/user`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, authorization: tiket }, cache: 'no-store' })
  const id = r.ok ? (await r.json()).id : null
  return typeof id === 'string' && /^[\w-]{10,60}$/.test(id) ? id : null
}
const panggil = (fungsi: string, isi: object) => fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/${fungsi}`, { method: 'POST', cache: 'no-store', headers: { apikey: process.env.SUPABASE_KUNCI_RAHASIA!, 'content-type': 'application/json' }, body: JSON.stringify(isi) })

// Jawabannya diterusin apa adanya sambil dilihat. Putus di tengah atau isinya nggak kepakai = jatahnya dibalikin. Dihentiin orangnya tetap kehitung.
function awasi(r: Response, sah: (teks: string) => boolean, balikin: () => Promise<unknown>, signal: AbortSignal) {
  const baca = r.body!.getReader(), huruf = new TextDecoder()
  let teks = ''
  return new Response(new ReadableStream<Uint8Array>({
    async pull(c) {
      let x
      try { x = await baca.read() } catch (e) { if (!signal.aborted) await balikin(); throw e }
      if (!x.done) { teks += huruf.decode(x.value, { stream: true }); return c.enqueue(x.value) }
      if (!sah(teks)) await balikin()
      c.close()
    },
    cancel: sebab => baca.cancel(sebab),
  }), r)
}

// Balikin penolakan, atau kerjaannya dijalanin dan cuma kehitung kalau berhasil. Yang mutusin berhasil atau nggak servernya, bukan browsernya.
export async function pakaiJatah(minta: Request, kerja: (uid: string | null) => Promise<Response>, sah: (teks: string) => boolean = () => true) {
  // Di laptop sendiri tanpa kunci Supabase boleh lepas. Di web yang online nggak pernah.
  if (!process.env.SUPABASE_KUNCI_RAHASIA) return process.env.VERCEL ? gagal(503, 'Skim belum siap dipakai.') : kerja(null)
  let uid: string | null
  try {
    uid = await siapa(minta)
    if (!uid) return gagal(401, 'Skim cuma bisa dipakai kalau udah masuk. Buka Profil, terus Masuk pakai Google.')
    const r = await panggil('pakai_skim', { orang: uid, batas: SEHARI })
    if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`)
    if (await r.json() !== true) return gagal(429, `Jatah Skim hari ini udah habis (${SEHARI} kali). Besok keisi lagi.`)
  } catch (e) { console.error('jatah:', (e as Error).message); return gagal(502, 'Skim lagi nggak bisa ngecek jatahmu. Coba lagi sebentar.') }
  const balikin = () => panggil('balikin_skim', { orang: uid }).catch(() => {})
  try {
    const r = await kerja(uid)
    if (r.ok && r.body) return awasi(r, sah, balikin, minta.signal)
    await balikin()
    return r
  } catch (e) { await balikin(); throw e }
}
