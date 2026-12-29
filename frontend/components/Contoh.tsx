'use client'
import { useState, type ReactNode } from 'react'
import { Skim } from './Skim'

// Benda-benda contoh yang dipakai di Beranda dan halaman Fitur
const pertemuan = ['Pengantar', 'ERD', 'Model relasional', 'Dasar SQL', 'Join, 2 file', 'Normalisasi', 'Transaksi', '13 Oktober', '20 Oktober', '27 Oktober', '3 November', '10 November', '17 November', '24 November', '1 Desember', '8 Desember']
const BOLONG = 3

export function Petak() {
  const [isi, setIsi] = useState(false)
  return (
    <div className="petak">
      {pertemuan.map((nama, i) => {
        const ujian = i === 7 ? 'UTS' : i === 15 ? 'UAS' : null
        if (i === BOLONG) return <button key={nama} className={isi ? 'hijau' : 'merah'} aria-pressed={isi} onClick={() => setIsi(!isi)}><b>4</b><small>{isi ? nama : 'Belum masuk!'}</small></button>
        return <div key={nama} className={ujian ? 'hitam' : i < 6 ? 'hijau' : i === 6 ? 'kini' : 'nanti'}>
          <b>{ujian ?? i + 1}</b><small>{nama}</small>{i === 6 && <Skim pose="ngintip" />}
        </div>
      })}
    </div>
  )
}

export function Sobek({ tgl, hari, label }: { tgl: string; hari: string; label: string }) {
  return <><span className="bulan">Oktober</span><strong>{tgl}</strong><small>{hari}</small><em>{label}</em></>
}

export function Amplop({ children }: { children: ReactNode }) {
  return (
    <div className="amplop"><div className="surat">{children}</div>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 50 27 100 0V40H0Z" /></svg>
    </div>
  )
}
