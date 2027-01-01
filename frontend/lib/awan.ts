// Sambungan ke Supabase: login Google, dan baca tulis baris. Aturan nyamainnya di lib/sinkron.ts.
// Kunci yang dipakai di sini memang boleh kelihatan. Yang jaga datanya aturan di tabelnya (database/001_tabel.sql).
import { createClient, type User } from '@supabase/supabase-js'
import { aturAkun, KODE } from './akun.ts'
import { kolom, type Isi, type Tabel } from './baris.ts'
import { buang, kosongkan } from './berkas.ts'
import { baca, dengar, penuh, semuaId, simpan } from './data.ts'
import { kosongin, lupain, pastikan, titipin } from './titip.ts'
import { dasar, kotor, simpanDasar, sinkron, type Gudang } from './sinkron.ts'

const klien = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { detectSessionInUrl: false } })

const cek = <T>({ data, error }: { data: T; error: { message: string } | null }) => { if (error) throw new Error(error.message); return data as NonNullable<T> }
const HALAMAN = 1000 // Supabase ngasih paling banyak 1000 baris sekali minta
const potong = <T>(x: T[], n: number) => Array.from({ length: Math.ceil(x.length / n) }, (_, i) => x.slice(i * n, i * n + n))
const gudang = (uid: string): Gudang => ({
  async versi() { const d = cek(await klien.from('pengguna').select('setelan').eq('id', uid).maybeSingle()) as { setelan: Isi } | null; return d ? String(d.setelan.versi ?? '') : null },
  async tarik(t: Tabel) {
    const hasil: Isi[] = [], besar = t === 'materi' || t === 'obrolan' ? 100 : HALAMAN
    for (let i = 0; ; i += besar) {
      const q = klien.from(t).select(kolom(t)).eq(t === 'pengguna' ? 'id' : 'pengguna', uid).order(t === 'pengguna' ? 'id' : t === 'materi' ? 'matkul' : 'id')
      const x = cek(await (t === 'materi' ? q.order('ke') : q).range(i, i + besar - 1)) as unknown as Isi[]
      hasil.push(...x)
      if (x.length < besar) return hasil
    }
  },
  async baru(isi) { return !!cek(await klien.from('pengguna').upsert({ ...isi, id: uid }, { onConflict: 'id', ignoreDuplicates: true }).select('id')).length },
  async klaim(isi, lama) { const q = klien.from('pengguna').update(isi).eq('id', uid); return !!cek(await (lama ? q.eq('setelan->>versi', lama) : q.is('setelan->>versi', null)).select('id')).length },
  async tulis(t, isi) {
    // pertemuan sama obrolan isinya panjang, jadi dikirim sedikit-sedikit
    for (const p of potong(isi, t === 'materi' || t === 'obrolan' ? 10 : 300)) cek(await klien.from(t).upsert(p.map(x => ({ ...x, pengguna: uid })), { onConflict: t === 'materi' ? 'pengguna,matkul,ke' : 'pengguna,id' }))
  },
  async hapus(t, isi) {
    if (t === 'materi') for (const matkul of new Set(isi.map(x => x.matkul as string))) cek(await klien.from(t).delete().eq('pengguna', uid).eq('matkul', matkul).in('ke', isi.filter(x => x.matkul === matkul).map(x => x.ke)))
    else for (const p of potong(isi, 100)) cek(await klien.from(t).delete().eq('pengguna', uid).in('id', p.map(x => x.id)))
  },
})

const namaDari = (u: User) => { const m = u.user_metadata, n = String(m?.given_name || m?.full_name || m?.name || u.email?.split('@')[0] || '').trim(); return n.split(/\s+/)[0].slice(0, 20) || 'Kamu' }
export const tiket = async () => (await klien.auth.getSession()).data.session?.access_token
const pengguna = async () => (await klien.auth.getSession()).data.session?.user
// Satu-satu aja, walau BrainSkim kebuka di banyak tab
const antre = <T>(f: () => Promise<T>): Promise<T> => navigator.locks ? navigator.locks.request('brainskim-awan', f) as Promise<T> : f()

async function bersih() { lupain(); await kosongkan().catch(() => {}); simpanDasar(null); simpan(null); await klien.auth.signOut({ scope: 'local' }).catch(() => {}); aturAkun({ email: null, status: 'tamu' }) }

export async function samain() {
  return antre(async () => {
    const u = await pengguna()
    if (!u) { if (dasar()) aturAkun({ status: 'keluar' }); return }
    aturAkun({ email: u.email ?? 'Akun Google', status: 'nyimpen' })
    const h = await sinkron(gudang(u.id), u.id, u.email ?? 'Akun Google', namaDari(u))
    if (h.jadi === 'terhapus') { await bersih(); return h }
    if (h.jadi === 'milikLain') { await klien.auth.signOut({ scope: 'local' }); aturAkun({ email: dasar()?.email ?? null, status: 'keluar' }); return h }
    if (h.hilang.length) await buang(h.hilang).catch(() => {})
    aturAkun({ email: u.email ?? 'Akun Google', status: 'aman' })
    return h
  })
}

let jam: ReturnType<typeof setTimeout> | undefined, gagal = 0, terakhir = 0, hidup = false
function jadwal(ms: number) {
  clearTimeout(jam)
  jam = setTimeout(async () => {
    try { terakhir = Date.now(); await samain(); gagal = 0; if (dasar() && await pengguna()) { if (kotor()) jadwal(1500); else void titipin() } } catch (e) {
      aturAkun({ status: 'gagal', pesan: penuh(e) ? 'Tempat di browser ini penuh.' : navigator.onLine ? 'Lagi nggak bisa nyambung.' : 'Kamu lagi offline.' })
      jadwal(Math.min(5000 * 2 ** gagal++, 300_000))
    }
  }, ms)
}
export function nyala() {
  if (hidup) return
  hidup = true
  dengar(() => { if (!dasar()) aturAkun({ email: null, status: 'tamu' }); else if (kotor()) jadwal(1500) })
  addEventListener('online', () => jadwal(0))
  document.addEventListener('visibilitychange', () => {
    if (!dasar()) return
    if (document.hidden) { if (kotor()) jadwal(0) } else if (Date.now() - terakhir > 30_000) jadwal(0)
  })
  jadwal(0)
}

let proses: Promise<string | null> | null = null
// null = beres. Selain itu isinya pesan buat orangnya.
export const lanjut = () => proses ??= (async () => {
  try {
    const ditolak = /[?&#]error=/.test(location.search + location.hash), token = new URLSearchParams(location.hash.slice(1)).get('id_token'), nonce = sessionStorage.getItem(KODE)
    if (location.search || location.hash) history.replaceState(history.state, '', location.pathname)
    sessionStorage.removeItem(KODE)
    if (token && (!nonce || (await klien.auth.signInWithIdToken({ provider: 'google', token, nonce })).error)) return 'Nggak jadi masuk. Coba lagi ya.'
    if (ditolak || !await pengguna()) return 'Nggak jadi masuk. Coba lagi ya.'
    const h = await samain()
    if (h?.jadi === 'milikLain') return `Di browser ini masih ada data ${dasar()?.email} yang belum kesimpan. Masuk pakai akun itu dulu.`
    if (h?.jadi === 'terhapus') return 'Data akun ini udah dihapus. Masuk lagi kalau mau mulai dari awal.'
    nyala()
    return null
  } catch (e) { return penuh(e) ? 'Tempat di browser ini penuh, datamu nggak muat.' : 'Nggak bisa nyambung. Cek internetmu, terus coba lagi.' } finally { proses = null }
})()

// File aslinya dibiarin di browser, kecuali orangnya minta dihapus. Kalau iya, dipastiin dulu semuanya udah sampai di akun.
export async function keluar(hapusFile = false) {
  if (await pengguna()) await samain()
  if (kotor()) throw new Error('belum kesimpan')
  const file = hapusFile ? semuaId(baca()) : []
  if (file.length) await pastikan(file)
  await antre(async () => {
    await klien.auth.signOut({ scope: 'local' }).catch(() => {}) // duluan, biar tab lain nggak keburu ngunduh lagi
    lupain(); simpanDasar(null); simpan(null)
    aturAkun({ email: null, status: 'tamu', file: undefined })
  })
  if (file.length) await buang(file)
}
export async function hapus() {
  const u = await pengguna()
  if (!u) throw new Error('belum login')
  await kosongin()
  await antre(async () => { cek(await klien.from('pengguna').delete().eq('id', u.id)); await bersih() })
}
