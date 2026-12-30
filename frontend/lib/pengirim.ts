// Pengirim email pengingat. Cuma jalan di server: kuncinya bisa baca data semua orang, jadi jangan pernah dipanggil dari browser.
import { createClient } from '@supabase/supabase-js'
import { dariTabel, kunci, susun, type Baris, type Isi, type Tabel } from './baris.ts'
import { dicatat, emailHariIni, sudahDiingetin, susunEmail } from './email.ts'
import { iso } from './tanggal.ts'

const PERLU = ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_KUNCI_RAHASIA', 'RESEND_API_KEY', 'WEB_ALAMAT']
export const kurang = () => PERLU.filter(k => !process.env[k])
const cek = <T>({ data, error }: { data: T; error: { message: string } | null }) => { if (error) throw new Error(error.message); return data as NonNullable<T> }

export async function kirimSemua(kini = new Date()) {
  process.env.TZ = 'Asia/Jakarta' // server Vercel pakai UTC dan TZ-nya nggak bisa disetel dari pengaturan
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_KUNCI_RAHASIA!, { auth: { persistSession: false, autoRefreshToken: false } })
  const alamat = process.env.WEB_ALAMAT!.replace(/\/+$/, ''), hasil = { terkirim: 0, kosong: 0, gagal: 0, jatahHabis: false }

  const surat = new Map<string, string>()
  for (let page = 1; ; page++) {
    const { data: { users }, error } = await db.auth.admin.listUsers({ page, perPage: 1000 })
    if (error) throw new Error(error.message)
    for (const u of users) if (u.email && u.email_confirmed_at) surat.set(u.id, u.email)
    if (users.length < 1000) break
  }
  const orang: Isi[] = []
  for (let i = 0; ; i += 1000) {
    const x = cek(await db.from('pengguna').select('id,nama,kampus,semester_buka,setelan,email_nyala').eq('email_nyala', true).order('id').range(i, i + 999))
    orang.push(...x)
    if (x.length < 1000) break
  }

  // shortcut: satu-satu, muat buat 100 email sehari jatah gratis Resend. Dibagi per rombongan kalau pemakainya udah ratusan.
  for (const p of orang) {
    const uid = p.id as string, ke = surat.get(uid), semester = p.semester_buka as string | null
    if (!ke || !semester) { hasil.kosong++; continue }
    try {
      const baris: Baris = new Map(), isi = (t: Tabel, x: Isi[]) => { for (const y of x) { const z = dariTabel(t, y); baris.set(kunci(t, z), { t, isi: z }) } }
      const [s, m, t] = await Promise.all([
        db.from('semester').select().eq('pengguna', uid).eq('id', semester),
        db.from('matkul').select().eq('pengguna', uid).eq('semester', semester),
        db.from('tugas').select().eq('pengguna', uid).eq('semester', semester).is('selesai', null),
      ].map(async q => cek(await q) as Isi[]))
      const f = m.length ? cek(await db.from('berkas').select('id,matkul,ke,nama,ukuran,masuk,yt').eq('pengguna', uid).in('matkul', m.map(x => x.id))) as Isi[] : []
      isi('pengguna', [p]); isi('semester', s); isi('matkul', m); isi('tugas', t); isi('berkas', f)
      const d = susun(baris, null), email = emailHariIni(d, kini, sudahDiingetin(t.map(x => ({ id: x.id as string, tgl: x.tgl as string, diingetin: x.diingetin as string | null }))))
      if (!email) { hasil.kosong++; continue }
      const { subjek, html, polos } = susunEmail(email, d, kini, alamat)
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        // kunci per orang per hari: kalau jadwalnya kepanggil dua kali, Resend nggak ngirim lagi
        headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json', 'Idempotency-Key': `pengingat-${uid}-${iso(kini)}` },
        body: JSON.stringify({ from: process.env.EMAIL_DARI || 'BrainSkim <onboarding@resend.dev>', to: [ke], subject: subjek, html, text: polos }),
        signal: AbortSignal.timeout(15_000),
      })
      if (!r.ok) {
        const nama = String((await r.json().catch(() => null))?.name ?? '')
        if (r.status === 409) { hasil.kosong++; continue } // hari ini udah dikirim
        if (/quota/.test(nama)) { hasil.jatahHabis = true; hasil.gagal++; break }
        throw new Error(`Resend ${r.status} ${nama}`)
      }
      hasil.terkirim++
      const id = dicatat(email, kini)
      if (id.length) cek(await db.from('tugas').update({ diingetin: kini.toISOString() }).eq('pengguna', uid).in('id', id).select('id'))
    } catch (e) { hasil.gagal++; console.error('email:', uid, (e as Error).message) }
  }
  return hasil
}
