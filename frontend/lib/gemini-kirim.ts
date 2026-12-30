// Jalan ke Gemini yang dipakai bareng sama /api/skim dan /api/jadwal. Cuma dipakai di server.
import { CADANGAN, MODEL } from './gemini.ts'

export const gagal = (status: number, pesan: string) => Response.json({ pesan }, { status })

// Balikin penolakan kalau permintaannya nggak boleh lanjut
export function jaga(minta: Request, batas: number) {
  // cuma halaman BrainSkim sendiri yang boleh, biar jatah Gemini nggak dipakai web lain
  if ((minta.headers.get('sec-fetch-site') ?? 'same-origin') !== 'same-origin') return gagal(403, 'Nggak boleh dari sini.')
  if (Number(minta.headers.get('content-length')) > batas + 1e6) return gagal(413, 'Filenya kebesaran buat dibaca sekaligus.')
  if (!process.env.GEMINI_API_KEY) return gagal(503, 'Skim belum disambungin ke Gemini. Isi dulu GEMINI_API_KEY di file .env.local, terus nyalain ulang webnya.')
  return null
}

// Gemini kadang bilang oke dulu terus error, jadi ditungguin sampai ada tulisannya. Yang udah kebaca diterusin utuh.
async function tungguHuruf(badan: ReadableStream<Uint8Array>) {
  const baca = badan.getReader(), huruf = new TextDecoder(), simpan: Uint8Array[] = []
  let t = ''
  while (!/"type":\s*"text"/.test(t)) {
    const { done, value } = await baca.read()
    if (done) throw new Error('kosong')
    simpan.push(value)
    t += huruf.decode(value, { stream: true })
    if (/"event_type":\s*"error"/.test(t)) { void baca.cancel(); throw new Error(t.slice(-300)) }
  }
  return new ReadableStream<Uint8Array>({
    async pull(c) {
      const potong = simpan.shift()
      if (potong) return c.enqueue(potong)
      const { done, value } = await baca.read()
      if (done) c.close()
      else c.enqueue(value)
    },
    cancel: sebab => baca.cancel(sebab),
  })
}

let istirahat = 0 // model utama barusan penuh: sampai jam segini langsung pakai cadangan

export async function kirimGemini(isi: object, signal: AbortSignal, ditolak: string, video = false) {
  let r: Response | undefined
  for (const model of Date.now() < istirahat ? [CADANGAN] : [MODEL, CADANGAN]) {
    // batas ini cuma sampai huruf pertama keluar, habis itu jawabannya boleh lama
    const henti = new AbortController(), jam = model === MODEL ? setTimeout(() => henti.abort(), video ? 90_000 : 15_000) : undefined
    try {
      r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions?alt=sse', {
        method: 'POST', cache: 'no-store', signal: AbortSignal.any([signal, henti.signal]),
        headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY!, 'content-type': 'application/json', 'api-revision': '2026-05-20' },
        body: JSON.stringify({ ...isi, model }),
      })
      if (r.ok && r.body) return new Response(await tungguHuruf(r.body))
    } catch (e) {
      if (signal.aborted) break
      console.error('Gemini putus', model, e instanceof Error ? e.message : e)
    } finally { clearTimeout(jam) }
    if (r && !r.ok && r.status !== 429 && r.status < 500) break
    if (model === MODEL) istirahat = Date.now() + 5 * 60_000 // penuh atau jatahnya habis
  }
  if (!r) return gagal(502, 'Nggak bisa nyambung ke Gemini. Cek internetmu, terus coba lagi.')
  if (r.ok) return gagal(502, 'Gemini lagi sibuk. Coba lagi sebentar lagi.')
  const t = (await r.text()).slice(0, 500)
  console.error('Gemini nolak', r.status, t)
  if (r.status === 429) return gagal(429, 'Jatah gratis Gemini lagi habis. Tunggu sebentar terus coba lagi, atau lanjut besok.')
  // 403 waktu ada video artinya videonya yang dikunci, bukan kuncinya yang salah
  if (video && r.status === 403 && !/api.?key/i.test(t)) return gagal(502, ditolak)
  if (r.status === 401 || r.status === 403 || /api.?key/i.test(t)) return gagal(502, 'Kunci Gemini-nya ditolak Google. Cek lagi GEMINI_API_KEY di file .env.local.')
  return gagal(502, r.status === 400 ? ditolak : 'Gemini lagi sibuk. Coba lagi sebentar lagi.')
}
