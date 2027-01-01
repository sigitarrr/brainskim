import type { Metadata } from 'next'
import { TombolMulai } from '@/components/TombolMulai'

export const metadata: Metadata = { title: 'Privasi', description: 'Apa yang disimpan BrainSkim, di mana, dan apa yang dikirim ke Google.' }

const isi = [
  { judul: 'Disimpan di akunmu', warna: 'hijau', teks: ['Yang disimpan di database BrainSkim: nama, email, jadwal, tugas, rangkuman, dan obrolan sama Skim.', 'Pengguna lain nggak bisa buka datamu. Pengelola BrainSkim bisa masuk ke database dan tempat file buat ngurus layanannya.', 'File asli yang kamu upload disimpan di Backblaze, tempat penyimpanan yang dipakai BrainSkim. Tempatnya tertutup, cuma akunmu yang bisa buka lewat BrainSkim.'] },
  { judul: 'Dikirim ke Google', warna: 'putih', teks: ['Baru dikirim kalau kamu minta Skim bikin rangkuman, jawab pertanyaan, atau baca foto jadwal.', 'Yang dikirim: materi yang dipilih, obrolanmu, dan foto jadwalnya.', 'BrainSkim pakai layanan gratis Google. Isinya bisa dipakai Google buat ngembangin layanannya, jadi jangan kirim data pribadi atau rahasia.'] },
  { judul: 'Email pengingat', warna: 'kuning', teks: ['Kamu dapet email soal deadline dan materi yang belum masuk. Paling banyak satu sehari, bisa dimatiin dari Profil.', 'Emailnya dikirim lewat Resend. Yang dikirim ke sana: alamat emailmu, nama panggilan, dan isi pengingatnya.'] },
  { judul: 'Video YouTube', warna: 'putih', teks: ['Link yang kamu tempel dicek ke YouTube buat ngambil judul dan gambarnya.', 'Yang bisa diringkas cuma video publik.'] },
  { judul: 'Hapus kapan aja', warna: 'merah', teks: ['Buka Profil, terus pencet Hapus semua data. Jadwal, file, dan obrolan langsung hilang dari browser itu dan dari akunmu. Sisa filenya di Backblaze kehapus sendiri, biasanya sehari dua hari.', <>Alamat emailnya masih kecatat sebagai akun login. Mau dihapus juga, atau ada yang mau ditanyain? Kirim email ke <a href="mailto:mokhamadsigithidayatulloh@gmail.com" style={{ fontWeight: 700, overflowWrap: 'anywhere' }}>mokhamadsigithidayatulloh@gmail.com</a>.</>, 'Yang udah terlanjur dikirim ke Google ikut aturan Google.', 'Fitur Skim AI buat umur 18 tahun ke atas.'] },
]

export default function Page() {
  return (
    <div className="halaman kotak-kotak">
      <main className="b-privasi">
        <div className="kartu kuning" data-k><h1>Datamu ada di mana?</h1><TombolMulai /></div>
        {isi.map(x => <section key={x.judul} className={`kartu ${x.warna}`} data-k><h2>{x.judul}</h2><ul>{x.teks.map((t, i) => <li key={i}>{t}</li>)}</ul></section>)}
      </main>
    </div>
  )
}
