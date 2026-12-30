'use client'
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { lepas, tempel, tenang } from '@/lib/lempar'
import type { Pose } from '@/lib/maskot'
import { Amplop, Petak, Sobek } from './Contoh'
import { Mindmap } from './Mindmap'
import { Skim } from './Skim'

const swot = [
  { nama: 'Kekuatan', arti: 'kelebihan dari dalam', kutip: 'Kekuatan adalah kelebihan dari dalam usaha yang bikin kita unggul.', hal: 4, menit: '01.10', di: 10 },
  { nama: 'Kelemahan', arti: 'kekurangan dari dalam', kutip: 'Kelemahan adalah kekurangan dari dalam usaha, misalnya modal sedikit.', hal: 5, menit: '04.20', di: 36 },
  { nama: 'Peluang', arti: 'kesempatan dari luar', kutip: 'Peluang adalah kesempatan dari luar usaha yang bisa kita manfaatkan.', hal: 6, menit: '07.45', di: 65 },
  { nama: 'Ancaman', arti: 'masalah dari luar', kutip: 'Ancaman adalah masalah dari luar usaha yang bisa bikin rugi.', hal: 7, menit: '10.05', di: 85 },
]

function Catatan({ judul, label, kini, pilih }: { judul: string; label: (i: number) => string; kini: number; pilih: (i: number) => void }) {
  return (
    <div className="catatan" data-isi><h2 className="cap">{judul}</h2>
      {swot.map((s, i) => <button key={s.nama} aria-pressed={i === kini} onClick={() => pilih(i)}><span><strong>{s.nama}</strong> {s.arti}</span><b>{label(i)}</b></button>)}
    </div>
  )
}

function Rangkuman() {
  const [i, setI] = useState(3)
  const s = swot[i]
  return (
    <div className="dua">
      <Catatan judul="Rangkuman" label={n => `hal. ${swot[n].hal}`} kini={i} pilih={setI} />
      <div className="dok" data-isi>
        <div key={i} className="hlm" aria-live="polite"><b>Halaman {s.hal}</b><h3>{s.nama}</h3><i /><i /><p><mark>{s.kutip}</mark></p><i /><i /><i /></div>
        <Skim pose="nandain" />
      </div>
    </div>
  )
}

function Video() {
  const [i, setI] = useState(1)
  const s = swot[i]
  return (
    <div className="dua">
      <div className="tv" data-isi>
        <div className="layar-tv" aria-live="polite"><Skim pose="baca" /><p key={i}>{s.kutip}</p></div>
        <div className="putar" style={{ '--di': s.di + '%' } as CSSProperties}><i className="main" /><span className="rel"><i />{swot.map((x, n) => <button key={x.nama} style={{ left: x.di + '%' }} aria-label={`Lompat ke ${x.menit}`} aria-pressed={n === i} onClick={() => setI(n)} />)}</span><b>{s.menit}</b></div>
      </div>
      <Catatan judul="Poin videonya" label={n => swot[n].menit} kini={i} pilih={setI} />
    </div>
  )
}

const email = [
  { tgl: '4', hari: 'Minggu', label: 'Rekap', dari: 'Email dari BrainSkim, 18.00', judul: 'Minggu ini ada 1 deadline', isi: 'Laporan praktikum, Basis Data, hari Jumat. Materi Statistika juga belum masuk.', pose: 'nandain' as Pose },
  { tgl: '8', hari: 'Kamis', label: 'H-1', dari: 'Email dari BrainSkim, 18.00', judul: 'Besok!', isi: 'Laporan praktikum, Basis Data, jam 23.59.', pose: 'jam' as Pose },
  { tgl: '9', hari: 'Jumat', label: 'Beres', dari: 'Nggak ada email', judul: 'Udah dikumpulin.', isi: 'Kalau nggak ada yang penting, Skim nggak ngirim apa-apa.', pose: 'senang' as Pose },
]
function Pengingat() {
  const [i, setI] = useState(1)
  const e = email[i]
  return (
    <div className="ingetin">
      <div className="hari">{email.map((x, n) => <button key={x.tgl} className="sobek" data-isi aria-pressed={n === i} onClick={() => setI(n)}><Sobek tgl={x.tgl} hari={x.hari} label={x.label} /></button>)}</div>
      <div className="kirim" data-isi aria-live="polite"><Skim pose={e.pose} /><Amplop><div key={i} className="naik"><small>{e.dari}</small><h3>{e.judul}</h3>{e.isi}</div></Amplop></div>
    </div>
  )
}

const jadwal = [['Basis Data', 'Selasa', '07.30'], ['Pemrograman Web', 'Selasa', '13.00'], ['Manajemen Proyek', 'Rabu', '07.30'], ['Analisis Sistem', 'Kamis', '09.30']]
function Scan() {
  const [tahap, setTahap] = useState<'foto' | 'baca' | 'jadi'>('foto')
  return (
    <div className="dua">
      <div className="jepret" data-isi>
        <table><tbody>{jadwal.map(([m, h, j], i) => <tr key={m}><td>{m}</td><td>{h}</td><td className={i === 3 ? 'buram' : ''}>{j}</td></tr>)}</tbody></table>
        {tahap === 'baca' && <span className="laser" onAnimationEnd={() => setTahap('jadi')} />}
        <button className="tombol" disabled={tahap === 'baca'} onClick={() => setTahap(tenang() ? 'jadi' : 'baca')}>{tahap === 'foto' ? 'Scan jadwal ini' : tahap === 'baca' ? 'Skim lagi baca...' : 'Scan lagi'}</button>
      </div>
      <div className="hasil" data-isi aria-live="polite"><h2 className="cap">Yang kebaca</h2>
        {jadwal.map(([m, h, j], i) => tahap === 'jadi'
          ? <div key={m} className={`isi${i === 3 ? ' ragu' : ''}`} style={{ animationDelay: i * .12 + 's' }}><span><strong>{m}</strong> {h}, {j}</span>{i === 3 && <b>Cek dulu</b>}</div>
          : <div key={m} className="kosong" />)}
        <Skim pose={tahap === 'foto' ? 'diam' : tahap === 'baca' ? 'baca' : 'senang'} />
      </div>
    </div>
  )
}

const kartu = [['Apa itu SWOT?', 'Cara menilai usaha dari kekuatan, kelemahan, peluang, dan ancaman.'], ['Kelemahan datangnya dari mana?', 'Dari dalam usaha sendiri, jadi masih bisa dibenahi.'], ['Harga bahan naik termasuk apa?', 'Ancaman, soalnya datang dari luar.']]
function Flashcard() {
  const [antre, setAntre] = useState([0, 1, 2])
  const [balik, setBalik] = useState(false)
  const [ke, setKe] = useState(0)
  const hafal = kartu.length - antre.length
  const lanjut = (sudah: boolean) => { setAntre(sudah ? antre.slice(1) : [...antre.slice(1), antre[0]]); setBalik(false); setKe(ke + 1) }
  if (!antre.length) return (
    <div className="tengah"><Skim pose="senang" className="besar lompat" /><h2>Hafal semua!</h2><button className="tombol" onClick={() => setAntre([0, 1, 2])}>Ulang dari awal</button></div>
  )
  const [tanya, jawab] = kartu[antre[0]]
  return (
    <div className="tengah">
      <div className="tumpuk" data-isi style={{ '--sisa': antre.length } as CSSProperties}>
        <button key={ke} className={`flip${balik ? ' balik' : ''}`} onClick={() => setBalik(!balik)}>
          <span className="muka" aria-hidden={balik}><strong>{tanya}</strong><small>Pencet buat balik</small></span>
          <span className="muka blk" aria-hidden={!balik}><strong>{jawab}</strong></span>
        </button>
      </div>
      <div className="pilih"><button className="tombol putih" onClick={() => lanjut(false)}>Ulangin</button><b>{hafal} dari 3 hafal</b><button className="tombol" onClick={() => lanjut(true)}>Udah hafal</button></div>
    </div>
  )
}

function Latihan() {
  const [pilih, setPilih] = useState<string | null>(null)
  const benar = pilih === 'Ancaman'
  return (
    <div className="ujian">
      <div className="soal" data-isi><h2>Ada kantin baru buka persis di sebelah kantinmu. Dalam SWOT, ini termasuk apa?</h2>
        {swot.map(({ nama }, i) => <button key={nama} className={pilih === nama ? (benar ? 'hijau' : 'merah') : ''} aria-pressed={pilih === nama} onClick={() => setPilih(nama)}><b>{'ABCD'[i]}</b>{nama}</button>)}
      </div>
      <div className="juri" data-isi><p key={pilih} className="balon" aria-live="polite">{pilih === null ? 'Pilih satu, santai aja.' : benar ? 'Benar! Datangnya dari luar dan bisa ngurangin pembelimu.' : `Belum. Kantin baru itu dari luar, dan bikin rugi. ${pilih === 'Peluang' ? 'Peluang bikin untung.' : `${pilih} datang dari dalam.`}`}</p>
        <Skim key={pilih + 's'} pose={pilih === null ? 'diam' : benar ? 'senang' : 'panik'} className={`besar${benar ? ' lompat' : ''}`} /></div>
    </div>
  )
}

const obrolan = [
  ['Bedanya kelemahan sama ancaman apa?', 'Kelemahan datangnya dari dalam, misalnya modal kantinmu sedikit. Ancaman dari luar, misalnya ada kantin baru di sebelah.', 'halaman 5 dan 7'],
  ['Kasih contoh peluang', 'Tahun ini mahasiswa barunya nambah. Pembelinya bisa ikut nambah, padahal kantinmu nggak ngapa-ngapain.', 'halaman 6'],
  ['Jelasin SWOT pakai bahasa bayi', 'Yang bagus dari kamu, yang kurang dari kamu, yang enak dari luar, sama yang serem dari luar.', 'halaman 3'],
]
function Tanya() {
  const [i, setI] = useState(0)
  const [q, a, dari] = obrolan[i]
  return (
    <div className="ngobrol">
      <Skim pose="nandain" className="besar" />
      <div className="chat" data-isi>
        <div key={i} className="gelembung" aria-live="polite"><p className="q">{q}</p><div className="jawab"><span className="ketik" aria-hidden="true"><i /><i /><i /></span><p className="a">{a} <b>Dari {dari}</b></p></div></div>
        <div className="contoh">{obrolan.map(([x], n) => <button key={x} className="pencet" aria-pressed={n === i} onClick={() => setI(n)}>{x}</button>)}</div>
      </div>
    </div>
  )
}

const fitur: { nama: string; warna: string; segera?: boolean; judul: string; teks: string; isi: ReactNode }[] = [
  { nama: 'Folder', warna: 'hijau', judul: 'Tiap pertemuan punya tempatnya.', teks: 'Isi jadwal sekali, 16 pertemuan langsung jadi. Yang merah bolong, coba pencet.', isi: <div className="map" data-isi><span className="kuping">Basis Data</span><Petak /></div> },
  { nama: 'Rangkuman', warna: 'kuning', judul: 'Rangkuman yang bisa dicek.', teks: 'Pencet satu poin, Skim tunjukin kalimat aslinya di file dosen.', isi: <Rangkuman /> },
  { nama: 'Pengingat', warna: 'merah', segera: true, judul: 'Diingetin sebelum telat.', teks: 'Lewat email, cuma kalau perlu. Pencet tanggalnya buat lihat isinya.', isi: <Pengingat /> },
  { nama: 'Scan jadwal', warna: 'hijau', judul: 'Foto jadwalnya, nggak usah ngetik.', teks: 'Yang Skim ragu ditandain kuning, kamu cek dulu baru disimpan.', isi: <Scan /> },
  { nama: 'YouTube', warna: 'merah', judul: 'Video panjang jadi poin pendek.', teks: 'Tempel link video publik. Pencet menitnya, videonya lompat ke situ.', isi: <Video /> },
  { nama: 'Flashcard', warna: 'hijau', judul: 'Hafalan yang tinggal dibalik.', teks: 'Kartunya dibikin dari materimu sendiri. Yang belum hafal muncul lagi.', isi: <Flashcard /> },
  { nama: 'Latihan ujian', warna: 'kuning', judul: 'Latihan dulu sebelum ujian.', teks: 'Soalnya dari materimu, dan Skim langsung kasih tahu alasannya.', isi: <Latihan /> },
  { nama: 'Tanya Skim', warna: 'hijau', judul: 'Bingung? Tanya Skim.', teks: 'Jawabannya dari file yang kamu pilih, lengkap dengan halamannya.', isi: <Tanya /> },
  { nama: 'Mindmap', warna: 'putih', judul: 'Satu materi, satu gambar.', teks: 'Biar kelihatan mana yang nyambung ke mana. Pencet cabangnya buat contoh.', isi: <Mindmap /> },
]

export function Fitur() {
  const [pilih, setPilih] = useState(1)
  const [tampil, setTampil] = useState(1)
  const panel = useRef<HTMLElement>(null)
  const tuju = useRef(1), kini = useRef(1), sibuk = useRef(false)

  async function ganti(n: number, tombol: HTMLElement) {
    setPilih(n)
    tombol.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
    tuju.current = n
    if (sibuk.current) return
    sibuk.current = true
    while (tuju.current !== kini.current && panel.current) {
      const ke = tuju.current
      if (!tenang()) await lepas([panel.current], ke > kini.current)
      kini.current = ke
      flushSync(() => setTampil(ke))
      if (!tenang() && panel.current) await tempel([panel.current], panel.current.querySelectorAll('[data-isi]'))
    }
    sibuk.current = false
  }

  const f = fitur[tampil]
  return (
    <div className="fitur">
      <div className="daftar" data-k>
        {fitur.map((x, n) => <button key={x.nama} aria-pressed={n === pilih} onClick={e => ganti(n, e.currentTarget)}>{x.nama}{x.segera && <span className="segera">Segera</span>}</button>)}
      </div>
      <section className={`kartu ${f.warna} panel`} key={f.nama} ref={panel} data-k><h1>{f.judul}</h1><p>{f.teks}</p>{f.isi}</section>
    </div>
  )
}
