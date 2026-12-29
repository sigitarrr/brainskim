import type { Metadata } from 'next'
import { Mulai } from '@/components/app/Mulai'
import { Pindah } from '@/components/Pindah'
import { Skim } from '@/components/Skim'

export const metadata: Metadata = { title: 'Masuk' }

const jadwal = [['Basis Data', 'Selasa, 07.30', 'hijau'], ['Pemrograman Web', 'Selasa, 13.00', 'kuning'], ['Manajemen Proyek', 'Rabu, 07.30', 'merah'], ['Analisis Sistem', 'Kamis, 09.30', '']]

// Akun Google baru disambungkan di tahap 2, sementara cukup nama panggilan.
export default function Page() {
  return (
    <div className="halaman kotak-kotak">
      <main className="masuk">
        <div className="kartu kuning" data-k>
          <h1>Masuk ke BrainSkim</h1>
          <p>Nggak perlu bikin password. Cukup kasih tahu mau dipanggil siapa.</p>
          <Skim pose="tidur" />
          <Mulai />
          <div className="belum"><strong>Akun Google nyusul</strong>Sementara ini datamu disimpan di browser ini aja, belum kebuka di perangkat lain. <Pindah href="/privasi">Baca soal privasi</Pindah></div>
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
