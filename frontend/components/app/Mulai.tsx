'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ADA_GOOGLE, balikGoogle, lagiLogin, lanjutMasuk, masukGoogle, useAkun } from '@/lib/akun'
import { baca, simpan } from '@/lib/data'
import { useData } from '@/lib/useData'
import { Pindah } from '../Pindah'
import { Pulihkan } from './Pulihkan'
import { TombolGoogle } from './TombolGoogle'

const PUTUS = 'Nggak bisa nyambung ke Google. Cek internetmu, terus coba lagi.'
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
  const hasil = (janji: Promise<string | null>) => { setSalah(''); setSibuk(true); janji.catch(() => PUTUS).then(p => { if (p) { setSalah(p); setSibuk(false) } else router.push('/dashboard') }) }

  if (sibuk) return <button className="tombol" disabled>Lagi masuk...</button>
  const tombol = ADA_GOOGLE && (akun.status === 'tamu' || akun.status === 'keluar') && <TombolGoogle hasil={hasil} cadangan={<button className={`tombol${data ? ' putih' : ''}`} onClick={google}>Masuk pakai Google</button>} />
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
