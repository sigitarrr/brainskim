// Keadaan akun buat layar. Pustaka Supabase baru diunduh kalau orangnya beneran login (lib/awan.ts).
import { useSyncExternalStore } from 'react'
import { dasar } from './sinkron.ts'

// keluar: datanya milik akun, tapi loginnya udah habis. Tetap bisa dipakai, cuma belum kesimpan ke akun.
export type Akun = { email: string | null; status: 'tamu' | 'nyimpen' | 'aman' | 'gagal' | 'keluar'; pesan?: string; file?: 'naik' | 'aman' | 'gagal' | 'penuh'; sisa?: number }
export const ADA_GOOGLE = !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

const awal: Akun = { email: null, status: 'tamu' }
let kini: Akun | null = null
const pendengar = new Set<() => void>()
const baca = () => { if (!kini) { const d = dasar(); kini = d ? { email: d.email, status: 'nyimpen' } : awal } return kini }
export const aturAkun = (x: Partial<Akun>) => { kini = { ...baca(), pesan: undefined, ...x }; pendengar.forEach(f => f()) }
export const useAkun = () => useSyncExternalStore(f => { pendengar.add(f); return () => { pendengar.delete(f) } }, baca, () => awal)
export const lagiLogin = () => baca().status !== 'tamu'

export const KODE = 'brainskim-kode'
const awan = () => import('./awan.ts')
// Tanda pengenal buat dikirim ke server. Kosong kalau nggak login.
export const kepala = async (): Promise<Record<string, string>> => { const t = dasar() && await awan().then(a => a.tiket()).catch(() => null); return t ? { authorization: `Bearer ${t}` } : {} }
// Google ngirim hasil loginnya langsung ke halaman Masuk, jadi yang ditulis di layarnya alamat BrainSkim, bukan alamat Supabase.
// Nomornya memang boleh kelihatan. Yang boleh makai cuma alamat yang didaftarin di Google Cloud.
const NOMOR = '1014255396173-vqpgoqtj4csarj4n8pv0q4btqs8th3pm.apps.googleusercontent.com'
export async function masukGoogle() {
  // Kode acak ini dicocokin Supabase, biar bukti login curian nggak bisa dipakai
  const kode = crypto.randomUUID(), sidik = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(kode)))
  sessionStorage.setItem(KODE, kode)
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: NOMOR, redirect_uri: `${location.origin}/masuk`, response_type: 'id_token', scope: 'openid email profile',
    nonce: Array.from(sidik, x => x.toString(16).padStart(2, '0')).join(''), prompt: 'select_account', hl: 'id',
  }))
}
// Dipanggil waktu halaman Masuk kebuka: balik dari Google, atau udah login tapi isi browsernya kosong
export const balikGoogle = () => /[?&#](id_token|error)=/.test(location.search + location.hash)
export const lanjutMasuk = () => awan().then(a => a.lanjut())
export const nyalain = () => { if (ADA_GOOGLE && dasar()) awan().then(a => a.nyala()).catch(() => aturAkun({ status: 'gagal', pesan: 'Nggak bisa nyambung.' })) }
export const keluar = (hapusFile = false) => awan().then(a => a.keluar(hapusFile))
export const hapusAkun = () => awan().then(a => a.hapus())
