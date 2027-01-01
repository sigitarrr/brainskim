import { jenis, tolak } from '@/lib/jenis'
import { BATAS, periksa, saring, susun } from '@/lib/gemini'
import { gagal, jaga, kirimGemini } from '@/lib/gemini-kirim'
import { adaB2, link } from '@/lib/b2'
import { pakaiJatah } from '@/lib/jatah'
import { bacaMateri } from '@/lib/materi'
import { sahId } from '@/lib/youtube'

export const maxDuration = 300 // nonton video panjang bisa beberapa menit

export async function POST(minta: Request) {
  const ditolak = jaga(minta, BATAS.ukuran)
  if (ditolak) return ditolak

  let form: FormData, pesan
  try { form = await minta.formData(); pesan = periksa(JSON.parse(String(form.get('pesan')))) } catch (e) {
    console.error('kiriman rusak:', minta.headers.get('content-length'), minta.headers.get('user-agent'), (e as Error).message)
    return gagal(422, 'Filenya kepotong waktu dikirim. Cek internetmu, terus coba lagi.') // 422 = browsernya nyoba sekali lagi lewat akun
  }
  if (!pesan) return gagal(400, `Pesannya kosong atau lebih dari ${BATAS.teks} huruf.`)
  // Server gratisnya cuma nerima kiriman 4,5 MB. Yang lebih gede nggak dikirim, tapi diambil server dari simpanan orangnya. Ditulis "id namanya".
  const simpanan = form.getAll('simpanan').map(v => { const [id, ...nama] = String(v).split(' '); return { id, nama: nama.join(' ').slice(0, 300) } })
  const file = form.getAll('file').filter(f => typeof f !== 'string')
  if (file.length + simpanan.length > BATAS.file || file.reduce((a, f) => a + f.size, 0) > BATAS.ukuran) return gagal(413, 'Filenya kebesaran buat dibaca sekaligus.')
  if (!simpanan.every(f => /^[\w-]{1,60}$/.test(f.id))) return gagal(400, 'Filenya nggak kebaca.')
  const salah = [...file, ...simpanan.map(f => ({ name: f.nama, size: 1 }))].map(tolak).find(Boolean)
  if (salah) return gagal(400, salah)

  // tiap video dikirim sebagai "ID judulnya"
  const video = form.getAll('video').map(v => ({ id: String(v).slice(0, 11), nama: String(v).slice(12, 170) }))
  if (video.length > BATAS.video || !video.every(v => sahId(v.id))) return gagal(400, 'Link YouTube-nya nggak kebaca.')

  const materi = form.get('bentuk') === 'materi', macam = [...file.map(f => jenis(f.name)), ...simpanan.map(f => jenis(f.nama)), ...video.map(() => 'yt')]
  return pakaiJatah(minta, async uid => {
    const isi = await Promise.all(file.map(async f => ({ nama: f.name, data: Buffer.from(await f.arrayBuffer()).toString('base64') })))
    if (simpanan.length) {
      if (!uid || !adaB2()) return gagal(400, 'Filenya kebesaran buat dibaca sekaligus.')
      let total = 0
      for (const f of simpanan) {
        const r = await fetch(link('GET', `${uid}/${f.id}`), { cache: 'no-store', signal: minta.signal }).catch(() => null)
        if (!r?.ok) return gagal(502, 'File aslinya belum bisa diambil dari akunmu. Coba lagi sebentar.')
        total += Number(r.headers.get('content-length'))
        if (total > BATAS.ukuran) { void r.body?.cancel(); return gagal(413, 'Filenya kebesaran buat dibaca sekaligus.') }
        isi.push({ nama: f.nama, data: Buffer.from(await r.arrayBuffer()).toString('base64') })
      }
    }
    const badan = susun(pesan, isi, video, materi), ada = badan.input.some(x => x.type === 'video')
    const r = await kirimGemini(badan, minta.signal, ada ? 'Skim nggak bisa nonton videonya. Pastiin videonya publik, bukan privat atau unlisted.' : isi.length ? 'Gemini nggak bisa baca filenya. Coba pilih matkul lain atau tanpa materi.' : 'Gemini nolak pertanyaannya. Coba tulis ulang.', ada)
    if (!r.ok) return r
    return new Response(r.body!.pipeThrough(saring()), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } })
  }, teks => !materi || !!bacaMateri(teks, macam))
}
