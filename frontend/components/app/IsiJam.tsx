'use client'
import { useState } from 'react'
import { bacaJam, titik } from '@/lib/tanggal'

// Isian jam 24 jam, ditulis 07.30. Bawaan browser ikut bahasa laptopnya, jadi AM/PM dan suka nabrak ikonnya.
// sesudah: jam mulai, dipakai isian jam selesai
export function IsiJam({ jam, ganti, mati, label = 'Jam', sesudah }: { jam: string; ganti: (jam: string) => void; mati?: boolean; label?: string; sesudah?: string }) {
  const [teks, setTeks] = useState(titik(jam)), kini = bacaJam(teks)
  const salah = !kini ? 'Tulis jamnya kayak 07.30 atau 23.59' : !mati && sesudah && kini <= sesudah ? 'Jam selesainya harus lebih dari jam mulai' : ''
  return <label>{label}<input {...(sesudah ? { 'data-sampai': '' } : { 'data-jam': '' })} value={teks} inputMode="decimal" autoComplete="off" maxLength={5} placeholder="07.30" required disabled={mati}
    ref={e => e?.setCustomValidity(salah)} onFocus={e => e.target.select()}
    onChange={e => { setTeks(e.target.value); const j = bacaJam(e.target.value); if (j) ganti(j) }} onBlur={() => { if (kini) setTeks(titik(kini)) }} /></label>
}
