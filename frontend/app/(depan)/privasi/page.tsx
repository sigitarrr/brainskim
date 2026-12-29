import type { Metadata } from 'next'
import { TombolMulai } from '@/components/TombolMulai'

export const metadata: Metadata = { title: 'Privasi', description: 'Apa yang disimpan BrainSkim, di mana, dan apa yang dikirim ke Google.' }

const isi = [
  { judul: 'Disimpan di browsermu', warna: 'hijau', teks: ['Nama panggilan, jadwal, tugas, obrolan, dan file materimu cuma ada di browser yang kamu pakai.', 'BrainSkim belum punya akun dan belum nyimpen datamu di server.', 'Kalau data browsernya dihapus, isinya ikut hilang. Simpan cadangan dari Profil.'] },
  { judul: 'Dikirim ke Google', warna: 'putih', teks: ['Baru dikirim kalau kamu minta Skim bikin rangkuman, jawab pertanyaan, atau baca foto jadwal.', 'Yang dikirim: materi yang dipilih, obrolanmu, dan foto jadwalnya.', 'BrainSkim pakai layanan gratis Google. Isinya bisa dipakai Google buat ngembangin layanannya, jadi jangan kirim data pribadi atau rahasia.'] },
  { judul: 'Video YouTube', warna: 'putih', teks: ['Link yang kamu tempel dicek ke YouTube buat ngambil judul dan gambarnya.', 'Yang bisa diringkas cuma video publik.'] },
  { judul: 'Hapus kapan aja', warna: 'merah', teks: ['Buka Profil, terus pencet Hapus semua data. Jadwal, file, dan obrolan di browser ini langsung hilang.', 'Yang udah terlanjur dikirim ke Google ikut aturan Google.', 'Fitur Skim AI buat umur 18 tahun ke atas.'] },
]

export default function Page() {
  return (
    <div className="halaman kotak-kotak">
      <main className="b-privasi">
        <div className="kartu kuning" data-k><h1>Datamu ada di mana?</h1><TombolMulai /></div>
        {isi.map(x => <section key={x.judul} className={`kartu ${x.warna}`} data-k><h2>{x.judul}</h2><ul>{x.teks.map(t => <li key={t}>{t}</li>)}</ul></section>)}
      </main>
    </div>
  )
}
