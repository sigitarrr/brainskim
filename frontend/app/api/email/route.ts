// Dipanggil jadwal harian Vercel (vercel.json) jam 11.00 UTC = 18.00 WIB. Tanpa kata sandinya, nggak ada yang bisa mancing kirim email.
import { createHash, timingSafeEqual } from 'node:crypto'
import { kirimSemua, kurang } from '@/lib/pengirim'

export const maxDuration = 300
const acak = (s: string) => createHash('sha256').update(s).digest()

export async function GET(minta: Request) {
  const sandi = process.env.CRON_SECRET
  if (!sandi || !timingSafeEqual(acak(minta.headers.get('authorization') ?? ''), acak(`Bearer ${sandi}`))) return Response.json({ salah: 'Nggak boleh.' }, { status: 401 })
  if (kurang().length) return Response.json({ salah: `Belum diisi: ${kurang().join(', ')}` }, { status: 503 })
  try {
    const hasil = await kirimSemua()
    console.log('email:', JSON.stringify(hasil))
    return Response.json(hasil, { status: hasil.gagal ? 500 : 200 }) // 500 biar kelihatan merah di catatan Vercel
  } catch (e) { console.error('email:', (e as Error).message); return Response.json({ salah: 'Gagal ngambil data.' }, { status: 502 }) }
}
