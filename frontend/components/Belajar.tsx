'use client'
import { useState } from 'react'
import { Mindmap } from './Mindmap'
import { Pindah } from './Pindah'
import { Skim } from './Skim'

// Layar 3 Beranda: satu file di tengah, lima hasilnya nyebar di sekitarnya
export function Belajar() {
  const [balik, setBalik] = useState(false)
  const [pilih, setPilih] = useState<string | null>(null)
  return (
    <div className="kartu hijau" id="belajar" data-k>
      <h2>Satu file, lima <br className="hp-saja" />cara belajar.</h2>
      <Pindah href="/fitur" className="tombol putih lap-saja">Lihat semua fitur</Pindah>

      <svg className="panah lap-saja" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M48 38Q38 22 32 30M48 46Q34 48 28 62M52 38Q62 22 69 30M52 46Q66 48 72 61M50 50V61" />
      </svg>

      <div id="berkas" data-isi>
        <div className="lembar"><b>PDF</b><strong>Analisis SWOT</strong><i /><i className="stabilo" /><i /><i className="stabilo" /><i /><i /></div>
        <Skim pose="nandain" />
      </div>

      <div id="rang" data-isi><h3>Rangkuman</h3>
        <p><mark>Kelemahan</mark> <span className="lap-saja">datang </span>dari dalam<span className="lap-saja"> usaha</span>. <u>hal. 5</u></p>
        <p><mark>Ancaman</mark> <span className="lap-saja">datang </span>dari luar. <u>hal. 7</u></p>
      </div>

      <div id="flash" data-isi><h3>Flashcard</h3>
        <button className={balik ? 'balik' : ''} onClick={() => setBalik(!balik)}>
          <strong>{balik ? 'Cara menilai usaha dari 4 sisi' : 'Apa itu SWOT?'}</strong><small>{balik ? 'Balik lagi' : 'Pencet buat jawabannya'}</small>
        </button>
      </div>

      <div id="tanya" data-isi><h3>Tanya Skim</h3>
        <p className="q">Modal kantinku dikit, itu ancaman?</p>
        <p className="a">Bukan, itu kelemahan. Asalnya dari dalam.</p>
      </div>

      <div id="mind" data-isi><h3>Mindmap</h3><Mindmap /></div>

      <div id="latih" data-isi><h3>Latihan ujian</h3>
        <p aria-live="polite">{pilih === null ? 'Kantin baru buka di sebelah. Termasuk apa?' : pilih === 'Ancaman' ? 'Benar! Datangnya dari luar.' : 'Belum tepat. Coba yang satunya.'}</p>
        <div>{['Peluang', 'Ancaman'].map(o => <button key={o} className={pilih === o ? (o === 'Ancaman' ? 'hijau' : 'merah') : ''} aria-pressed={pilih === o} onClick={() => setPilih(o)}><i />{o}</button>)}</div>
      </div>
    </div>
  )
}
