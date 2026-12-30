import type { Metadata } from 'next'
import { Mulai } from '@/components/app/Mulai'
import { Pindah } from '@/components/Pindah'
import { Skim } from '@/components/Skim'

export const metadata: Metadata = { title: 'Masuk' }

const jadwal = [['Basis Data', 'Selasa, 07.30', 'hijau'], ['Pemrograman Web', 'Selasa, 13.00', 'kuning'], ['Manajemen Proyek', 'Rabu, 07.30', 'merah'], ['Analisis Sistem', 'Kamis, 09.30', '']]

export default function Page() {
  return (
    <div className="halaman kotak-kotak">
      <main className="masuk">
        <div className="kartu kuning" data-k>
          <h1>Masuk ke BrainSkim</h1>
          <p>Nggak perlu bikin password. Jadwal dan rangkumanmu kebuka di HP sama laptop.</p>
          <Skim pose="tidur" />
          <Mulai />
          <p className="b-cadang">Yang diambil dari Google cuma nama dan email. <Pindah href="/privasi">Baca soal privasi</Pindah></p>
        </div>
        <div className="kartu" data-k>
          <h2>Habis masuk, isi jadwalmu.</h2>
          <p>Cukup sekali di awal semester. Folder tiap matkul langsung jadi.</p>
          <ul>{jadwal.map(([m, j, w]) => <li key={m} className={w}><strong>{m}</strong>{j}</li>)}</ul>
        </div>
      </main>
    </div>
  )
}
