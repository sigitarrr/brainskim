'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { simpan } from '@/lib/data'
import { useData } from '@/lib/useData'
import { Pindah } from '../Pindah'
import { Pulihkan } from './Pulihkan'

export function Mulai() {
  const data = useData(), router = useRouter()
  const [nama, setNama] = useState(''), [kabar, setKabar] = useState('')
  if (data) return <Pindah href="/dashboard" className="tombol">Lanjut sebagai {data.nama}</Pindah>
  return <>
    <form onSubmit={e => { e.preventDefault(); simpan({ nama: nama.trim(), mulai: null, matkul: [], tugas: [], berkas: [] }); router.push('/dashboard') }}>
      <label>Nama panggilanmu<input value={nama} onChange={e => { e.target.setCustomValidity(''); setNama(e.target.value) }} onInvalid={e => e.currentTarget.setCustomValidity('Isi dulu nama panggilanmu ya.')} required pattern=".*\S.*" maxLength={20} autoComplete="given-name" placeholder="Misal: Rara" /></label>
      <button className="tombol">Mulai</button>
    </form>
    <p className="b-cadang">Punya file cadangan? <Pulihkan className="b-tautan" kabar={setKabar} />{kabar && <strong role="alert">{kabar}</strong>}</p>
  </>
}
