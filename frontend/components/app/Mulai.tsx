'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ADA_GOOGLE, balikGoogle, lagiLogin, lanjutMasuk, masukGoogle, useAkun } from '@/lib/akun'
import { baca, simpan } from '@/lib/data'
import { useData } from '@/lib/useData'
import { Pindah } from '../Pindah'
import { Pulihkan } from './Pulihkan'

const PUTUS = 'Nggak bisa nyambung ke Google. Cek internetmu, terus coba lagi.'
const LogoGoogle = () => <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>
export function Mulai() {
  const data = useData(), akun = useAkun(), router = useRouter()
  const [nama, setNama] = useState(''), [kabar, setKabar] = useState(''), [salah, setSalah] = useState(''), [sibuk, setSibuk] = useState(false)
  useEffect(() => {
    if (!ADA_GOOGLE || !balikGoogle() && !(!baca() && lagiLogin())) return
    let batal = false
    Promise.resolve().then(() => { if (!batal) setSibuk(true); return lanjutMasuk() }).catch(() => PUTUS).then(p => { if (batal) return; if (p) { setSalah(p); setSibuk(false) } else router.push('/dashboard') })
    return () => { batal = true }
  }, [router])
  const google = () => { setSalah(''); setSibuk(true); masukGoogle().catch(() => { setSalah(PUTUS); setSibuk(false) }) }

  if (sibuk) return <button className="tombol" disabled>Lagi masuk...</button>
  const tombol = ADA_GOOGLE && (akun.status === 'tamu' || akun.status === 'keluar') && <button className={`tombol b-google${data ? ' putih' : ''}`} onClick={google}><LogoGoogle />Masuk pakai Google</button>
  const pesan = salah && <strong role="alert">{salah}</strong>
  if (data) return <><Pindah href="/dashboard" className="tombol">Lanjut sebagai {data.nama}</Pindah>{tombol}{pesan}</>
  // Nama doang tanpa login cuma buat di laptop sendiri yang kunci Supabase-nya kosong
  if (ADA_GOOGLE) return <>{tombol}{pesan}</>
  return <>
    <form onSubmit={e => { e.preventDefault(); simpan({ nama: nama.trim(), mulai: null, matkul: [], tugas: [], berkas: [] }); router.push('/dashboard') }}>
      <label>Nama panggilanmu<input value={nama} onChange={e => { e.target.setCustomValidity(''); setNama(e.target.value) }} onInvalid={e => e.currentTarget.setCustomValidity('Isi dulu nama panggilanmu ya.')} required pattern=".*\S.*" maxLength={20} autoComplete="given-name" aria-label="Nama panggilanmu" placeholder="Misal: Rara" /></label>
      <button className="tombol">Mulai</button>
    </form>
    <p className="b-cadang">Punya file cadangan? <Pulihkan className="b-tautan" kabar={setKabar} />{kabar && <strong role="alert">{kabar}</strong>}</p>
  </>
}
