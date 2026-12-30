import { saring } from '@/lib/gemini'
import { gagal, jaga, kirimGemini } from '@/lib/gemini-kirim'
import { pakaiJatah } from '@/lib/jatah'
import { bacaJadwal, BATAS_FOTO, FOTO, susunFoto } from '@/lib/jadwal'

export const maxDuration = 60

export async function POST(minta: Request) {
  const tolak = jaga(minta, BATAS_FOTO)
  if (tolak) return tolak
  let foto: FormDataEntryValue | null
  try { foto = (await minta.formData()).get('foto') } catch { return gagal(400, 'Fotonya nggak kekirim, coba lagi.') }
  if (!foto || typeof foto === 'string' || !foto.size) return gagal(400, 'Fotonya kosong, coba pilih lagi.')
  if (!FOTO.includes(foto.type)) return gagal(400, 'Pakai foto JPG, PNG, WEBP, atau file PDF.')
  if (foto.size > BATAS_FOTO) return gagal(413, 'Filenya lebih dari 4 MB. Coba yang lebih kecil.')
  const isi = foto, jenis = foto.type

  return pakaiJatah(minta, async () => {
    const r = await kirimGemini(susunFoto(Buffer.from(await isi.arrayBuffer()).toString('base64'), jenis), AbortSignal.any([minta.signal, AbortSignal.timeout(55_000)]), 'Gemini nggak bisa baca fotonya. Coba foto lain yang lebih jelas.')
    if (!r.ok) return r
    let hasil
    try { hasil = bacaJadwal(await new Response(r.body!.pipeThrough(saring())).text()) } catch { hasil = null }
    if (!hasil) return gagal(502, 'Jawaban Skim kepotong. Coba sekali lagi.')
    if (!hasil.matkul.length) return gagal(422, 'Skim nggak nemu jadwal di situ. Coba foto yang lebih terang dan lurus.')
    return Response.json(hasil, { headers: { 'cache-control': 'no-store' } })
  })
}
