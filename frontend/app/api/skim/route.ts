import { tolak } from '@/lib/berkas'
import { BATAS, periksa, saring, susun } from '@/lib/gemini'
import { gagal, jaga, kirimGemini } from '@/lib/gemini-kirim'
import { sahId } from '@/lib/youtube'

export const maxDuration = 300 // nonton video panjang bisa beberapa menit

// shortcut: belum ada batas per orang karena belum ada akun, wajib ditambah sebelum webnya online (tahap 2)
export async function POST(minta: Request) {
  const ditolak = jaga(minta, BATAS.ukuran)
  if (ditolak) return ditolak

  let form: FormData, pesan
  try { form = await minta.formData(); pesan = periksa(JSON.parse(String(form.get('pesan')))) } catch { return gagal(400, 'Pesannya nggak kebaca, coba kirim lagi.') }
  if (!pesan) return gagal(400, `Pesannya kosong atau lebih dari ${BATAS.teks} huruf.`)
  const file = form.getAll('file').filter(f => typeof f !== 'string')
  if (file.length > BATAS.file || file.reduce((a, f) => a + f.size, 0) > BATAS.ukuran) return gagal(413, 'Filenya kebesaran buat dibaca sekaligus.')
  const salah = file.map(tolak).find(Boolean)
  if (salah) return gagal(400, salah)

  // tiap video dikirim sebagai "ID judulnya"
  const video = form.getAll('video').map(v => ({ id: String(v).slice(0, 11), nama: String(v).slice(12, 170) }))
  if (video.length > BATAS.video || !video.every(v => sahId(v.id))) return gagal(400, 'Link YouTube-nya nggak kebaca.')

  const isi = await Promise.all(file.map(async f => ({ nama: f.name, data: Buffer.from(await f.arrayBuffer()).toString('base64') })))
  const badan = susun(pesan, isi, video, form.get('bentuk') === 'materi'), ada = badan.input.some(x => x.type === 'video')
  const r = await kirimGemini(badan, minta.signal, ada ? 'Skim nggak bisa nonton videonya. Pastiin videonya publik, bukan privat atau unlisted.' : isi.length ? 'Gemini nggak bisa baca filenya. Coba pilih matkul lain atau tanpa materi.' : 'Gemini nolak pertanyaannya. Coba tulis ulang.', ada)
  if (!r.ok) return r
  return new Response(r.body!.pipeThrough(saring()), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } })
}
