import { gagal } from '@/lib/gemini-kirim'
import { linkVideo, sahId } from '@/lib/youtube'

// Ambil judul videonya, sekalian mastiin videonya ada sebelum disimpan
export async function GET(minta: Request) {
  if ((minta.headers.get('sec-fetch-site') ?? 'same-origin') !== 'same-origin') return gagal(403, 'Nggak boleh dari sini.')
  const id = new URL(minta.url).searchParams.get('id') ?? ''
  if (!sahId(id)) return gagal(400, 'Link YouTube-nya nggak kebaca.')
  let r: Response
  try { r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(linkVideo(id))}`, { signal: AbortSignal.timeout(8000) }) }
  catch { return gagal(502, 'Nggak bisa nyambung ke YouTube. Cek internetmu, terus coba lagi.') }
  if (r.status === 403) return gagal(422, 'Videonya privat, jadi Skim nggak bisa nonton. Coba video lain.')
  if (r.status === 401) return Response.json({ judul: 'Video YouTube', kanal: '' }) // yang punya nutup info videonya
  if (!r.ok) return gagal(404, 'Videonya nggak ketemu. Cek lagi link-nya.')
  const x = await r.json().catch(() => null)
  return Response.json({ judul: String(x?.title || 'Video YouTube').slice(0, 150), kanal: String(x?.author_name ?? '').slice(0, 80) })
}
