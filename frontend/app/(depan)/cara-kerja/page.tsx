import type { Metadata } from 'next'
import { TombolMulai } from '@/components/TombolMulai'

export const metadata: Metadata = { title: 'Cara kerja' }

const langkah = [
  { judul: 'Dosen kirim file', teks: 'Di grup WhatsApp, kayak biasanya. Nggak ada yang berubah.', gambar: <><small>Grup Pengantar Manajemen</small><div className="berkas"><b className="merah">PDF</b>Analisis SWOT</div></> },
  { judul: 'Kamu upload', teks: 'Simpan filenya, terus pencet Upload materi. Bisa beberapa file sekaligus.', gambar: <><small>Dashboard</small><div className="unggah">Upload materi</div><div className="seret">atau seret file ke sini</div></> },
  { judul: 'Masuk folder', teks: 'Pertemuannya ditebak dari jadwalmu. Kalau salah, tinggal kamu ganti.', gambar: <div className="empat"><b className="hijau">5</b><b className="hijau">6</b><b className="kuning">7</b><b className="hitam">UTS</b></div> },
  { judul: 'Tinggal dibaca', teks: 'Skim bikin rangkuman, flashcard, mindmap, dan soal latihan dari filemu.', gambar: <><strong>Rangkuman jadi</strong><ul><li>Kekuatan<u>hal. 4</u></li><li>Kelemahan<u>hal. 5</u></li><li>Peluang<u>hal. 6</u></li></ul></> },
]

export default function Page() {
  return (
    <div className="halaman kotak-kotak">
      <main className="cara">
        <div className="kartu kuning buka" data-k><h1>Dari grup WA ke pertemuan yang pas.</h1><p>Ikutin satu file dari dosen sampai jadi rangkuman. Bagian kamu cuma langkah kedua.</p></div>
        <ol>{langkah.map((l, i) => <li key={l.judul} className="kartu" data-k><div className="gambar" aria-hidden="true">{l.gambar}</div><h2><span>{i + 1}.</span> {l.judul}</h2><p>{l.teks}</p></li>)}</ol>
        <div className="kartu hijau instal" data-k><h2>Nggak perlu instal apa-apa.</h2><p>Buka lewat browser di Android, iPhone, atau laptop. Materi dari e-learning juga bisa di-upload.</p></div>
        <div className="kartu hitam ajak" data-k><h2>Isi jadwal sekali, sisanya jalan sendiri.</h2><TombolMulai className="tombol emas" /></div>
      </main>
    </div>
  )
}
