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

const awan = () => import('./awan.ts')
// Tanda pengenal buat dikirim ke server. Kosong kalau nggak login.
export const kepala = async (): Promise<Record<string, string>> => { const t = dasar() && await awan().then(a => a.tiket()).catch(() => null); return t ? { authorization: `Bearer ${t}` } : {} }
export const masukGoogle = () => awan().then(a => a.masuk())
export const masukTiket = (tiket: string, kode: string) => awan().then(a => a.masukTiket(tiket, kode))
// Dipanggil waktu halaman Masuk kebuka: balik dari Google, atau udah login tapi isi browsernya kosong
export const balikGoogle = () => /[?&#](code|error)=/.test(location.search + location.hash)
export const lanjutMasuk = () => awan().then(a => a.lanjut())
export const nyalain = () => { if (ADA_GOOGLE && dasar()) awan().then(a => a.nyala()).catch(() => aturAkun({ status: 'gagal', pesan: 'Nggak bisa nyambung.' })) }
export const keluar = () => awan().then(a => a.keluar())
export const hapusAkun = () => awan().then(a => a.hapus())
