'use client'
import { useRouter } from 'next/navigation'
import { useState, type CSSProperties } from 'react'
import { macam, ukuran } from '@/lib/berkas'
import { batas, belum, CONTOH, acaraKe, bukaLama, kelasHari, namaSemester, status, terakhir, ubah, warnaAntre, type Data, type Matkul, type Tugas } from '@/lib/data'
import { bagiLogo } from '@/lib/logo'
import { tanya } from '@/lib/obrol'
import { beda, HARI, hariKe, iso, jadwalKe, kelar, lengkap, libur, minggu, pendek, sebut, titik, UAS, waktu } from '@/lib/tanggal'
import { Pindah } from '../Pindah'
import { Skim } from '../Skim'
import { Gambar } from './Gambar'
import { Contoh, Ikon } from './Ikon'
import { Kepala } from './Rangka'
import { useRuang } from './ruang'
import { useSemester } from './semester'
import { IntipPindah, SkimPencet } from './SkimHidup'

export const mingguKe = (d: Data, kini: Date) => {
  if (!d.mulai) return d.matkul.length ? 'Tanggal masuk belum diisi' : 'Belum ada jadwal'
  const m = minggu(d, kini)
  return m < 1 ? `Masuk ${pendek(waktu(d.mulai))}` : m > UAS ? kelar(d, kini) ? d.berikut && iso(kini) >= d.berikut ? 'Waktunya semester baru' : 'Semester udah selesai' : 'Masa UAS' : libur(kini, d) ? 'Lagi libur' : `Minggu ke-${m}`
}
// Folder yang materinya belum masuk tetap polos, yang merah cuma tulisannya. Kalau nggak, akun baru merah semua.
export const warnaFolder = (d: Data, m: Matkul, kini: Date) => { const [w] = kabarMatkul(d, m, kini); return w === 'merah' ? '' : w }
// warna dan keterangan satu matkul minggu ini
export function kabarMatkul(d: Data, m: Matkul, kini: Date): [warna: string, teks: string] {
  if (m.hari === null) return ['', 'Tanpa jadwal']
  const n = terakhir(d, m, kini), jam = titik(m.jam)
  if (n && status(d, m, n, kini) === 'bolong') return ['merah', `Pertemuan ${n} belum masuk!`]
  if (kelasHari(d, kini).some(x => x.id === m.id) && status(d, m, minggu(d, kini), kini) === 'kini') return ['kuning', `Nanti ${jam}`]
  if (n && d.mulai && n === minggu(d, kini)) return ['hijau', { ujian: `${acaraKe(m, n)} minggu ini`, tanpa: libur(jadwalKe(d, m.hari, m.jam, n), d) ? 'Libur' : 'Nggak ada materi' }[status(d, m, n, kini) as string] ?? 'Sudah masuk']
  return ['', `${HARI[m.hari - 1]} ${jam}`]
}
// Kebanyakan folder: yang tampil cuma enam, didahulukan yang materinya belum masuk, terus yang kelasnya paling dekat. Urutannya tetap.
const TAMPIL = 6
function folderTampil(d: Data, kini: Date) {
  if (d.matkul.length <= TAMPIL) return d.matkul
  const nilai = (m: Matkul) => { const [w] = kabarMatkul(d, m, kini); return (w === 'merah' ? 0 : w === 'kuning' ? 10 : 20) + (m.hari === null ? 9 : (m.hari - hariKe(kini) + 7) % 7) }
  const pilih = new Set(d.matkul.toSorted((a, b) => nilai(a) - nilai(b)).slice(0, TAMPIL))
  return d.matkul.filter(m => pilih.has(m))
}
const sisa = (t: Tugas, kini: Date) => {
  const ms = +batas(t) - +kini, j = Math.floor(ms / 36e5)
  return j < 0 ? 'Lewat batas' : j < 1 ? `Sisa ${Math.max(1, Math.floor(ms / 6e4))} menit` : j < 72 ? `Sisa ${j} jam` : `Sisa ${Math.floor(j / 24)} hari`
}

export function Dashboard() {
  const { data, kini, buka, kabar } = useRuang(), { mulaiBaru, lagi } = useSemester()
  const [beres, setBeres] = useState<Tugas | null>(null)
  const [soal, setSoal] = useState(''), router = useRouter()
  if (!data.matkul.length) return <Baru />

  const antre = belum(data), dekat = beres ?? antre[0], logo = bagiLogo(data.matkul), 
    // arsip yang lebih baru = lagi buka semester lama, jadi nggak usah diajak pindah
    tamat = !beres && kelar(data, kini) && !bukaLama(data) && (data.tutupKelar !== data.mulai || !!data.berikut && iso(kini) >= data.berikut),
    berikut = antre.filter(t => tamat || t.id !== dekat?.id).slice(0, 3)
  const tampil = folderTampil(data, kini), lain = data.matkul.length - tampil.length
  const nama = (t: Tugas) => data.matkul.find(m => m.id === t.matkul)?.nama ?? 'Di luar matkul'
  const n = dekat ? beda(batas(dekat), kini) : 0
  const lewat = dekat && batas(dekat) < kini
  const besar = beres ? 'Beres!' : !dekat ? 'Aman!' : lewat ? 'Telat!' : n === 0 ? 'Hari ini!' : n === 1 ? 'Besok!' : `${n} hari`
  // yang terakhir dibaca duluan, kalau belum pernah baca ya yang terakhir masuk
  const akhir = data.berkas.find(b => b.id === data.dibuka) ?? data.berkas.toSorted((a, b) => b.masuk.localeCompare(a.masuk))[0]
  const punya = akhir && data.matkul.find(m => m.id === akhir.matkul)
  // yang tanpa pertemuan nggak punya halaman rangkuman, jadi dibuka foldernya
  const keRangkuman = !akhir ? '' : akhir.id === CONTOH ? '/folder/contoh' : !punya ? '/folder' : akhir.ke ? `/folder/${punya.id}/${akhir.ke}` : `/folder/${punya.id}`
  const bacaLagi = () => ubah(() => ({ dibuka: akhir!.id }))
  const tanyain = (teks: string, sumber: string | null) => { if (tanya(teks, sumber)) router.push('/skim'); else if (teks.trim()) kabar('Skim masih jawab obrolan yang lain. Tunggu bentar ya.') }

  function kumpulkan(t: Tugas) {
    ubah(d => ({ tugas: d.tugas.map(x => x.id === t.id ? { ...x, selesai: new Date().toISOString() } : x) }))
    setBeres(t)
    const balik = setTimeout(() => setBeres(null), 2400)
    kabar(`${t.nama} udah dikumpulin.`, () => {
      clearTimeout(balik)
      setBeres(null)
      ubah(d => ({ tugas: d.tugas.map(x => x.id === t.id ? { ...x, selesai: null } : x) }))
    })
  }
  return <>
    <Kepala atas={mingguKe(data, kini)} judul={lengkap(kini)}>
      <button className="tombol putih" onClick={() => buka({ jenis: 'tugas' })}>Tambah tugas</button>
      <button className="tombol hijau" onClick={() => buka({ jenis: 'upload' })}>Upload materi</button>
    </Kepala>
    <div className="dash">
      <IntipPindah />
      {tamat ? <section className="kartu utama hijau b-tamat" data-k>
        <p className="baris-label">{namaSemester(data)}, {data.matkul.length} matkul, {data.berkas.length} file</p>
        <h2>Kelar!</h2>
        <p className="nama-tugas"><span>Masuk lagi <button className="b-tautan" onClick={() => buka({ jenis: 'lagi' })}>{lagi ? pendek(waktu(lagi)) : 'kapan?'}</button></span> <button className="b-tautan" onClick={() => ubah(() => ({ tutupKelar: data.mulai! }))}>Nanti aja</button></p>
        <div className="jaga"><SkimPencet pose="senang" girang /><button className="tombol" onClick={mulaiBaru}>Semester baru</button></div>
      </section> : <section className={`kartu utama ${beres || !dekat ? 'hijau' : lewat ? 'merah' : 'kuning'}${(dekat?.nama.length ?? 0) < 28 ? ' b-pendek' : ''}`} data-k>
        <p className="baris-label">{dekat ? <>Deadline terdekat <b className="lap-saja putih">{nama(dekat)}</b><b>{beres ? 'Udah dikumpulin' : sisa(dekat, kini)}</b></> : 'Deadline terdekat'}</p>
        <h2 className={besar.length > 7 ? 'panjang' : ''}>{besar}</h2>
        <p className="nama-tugas">{dekat ? <span>{dekat.nama}, <span className="utuh">jam {titik(dekat.jam)}</span></span> : 'Nggak ada tugas yang nunggu.'}</p>
        <div className="jaga"><SkimPencet pose={beres ? 'senang' : dekat ? lewat ? 'panik' : 'jam' : 'senang'} />
          {dekat ? <button className="tombol" disabled={!!beres} onClick={() => kumpulkan(dekat)}>Kumpulkan</button> : <button className="tombol" onClick={() => buka({ jenis: 'tugas' })}>Tambah tugas</button>}</div>
      </section>}
      <section className="kartu berikut" data-k><div className="judul"><h2>Deadline berikutnya</h2><button className="kotak pencet plus hp-saja" aria-label="Tambah tugas" title="Tambah tugas" onClick={() => buka({ jenis: 'tugas' })}><Ikon n="tambah" /></button></div><DaftarTugas tugas={berikut} kosong="Belum ada lagi. Santai dulu." hitung /></section>
      <div className="cepat hp-saja" data-k>
        <button onClick={() => buka({ jenis: 'upload' })}><b className="hijau"><Ikon n="naik" /></b>Upload</button>
        <button onClick={() => buka({ jenis: 'tugas' })}><b className="merah"><Ikon n="catat" /></b>Tugas</button>
        <Pindah href="/jadwal"><b className="kuning"><Ikon n="jam" /></b>Jadwal</Pindah>
        <button onClick={() => tanyain('Kasih aku satu soal latihan, terus cek jawabanku.', akhir ? akhir.matkul : null)}><b><Ikon n="petir" /></b>Latihan</button>
      </div>
      <section className="mingguan">
        <div className="b-judul"><h2 className="cap">Materi minggu ini</h2>{lain > 0 && <Pindah href="/folder" className="tombol putih">Lihat yang lain</Pindah>}<button className="tombol putih" onClick={() => buka({ jenis: 'folder' })}>+ Tambah folder</button></div>
        <ul className={`minggu${data.matkul.length < 5 ? ' b-dikit' : ''}${tampil.some(m => m.nama.length > 17) ? ' b-panjang' : ''}`} style={{ '--n': data.matkul.length } as CSSProperties}>{tampil.map(m => {
          const [warna, teks] = kabarMatkul(data, m, kini), bolong = warna === 'merah'
          return <li key={m.id} data-k><Pindah href={`/folder/${m.id}`} className={`pencet ${warnaFolder(data, m, kini)}`} aria-label={`${m.nama}, ${teks}`}><span><Gambar logo={logo.get(m.id)!} /></span><strong>{m.nama}</strong><small>{bolong ? <mark className="kurang">Belum masuk</mark> : teks}</small></Pindah></li>
        })}{lain > 0 && <li className="hp-saja" data-k><Pindah href="/folder" className="b-lain"><Ikon n="folder" /><strong>Lihat yang lain</strong><small>{lain} folder lagi</small></Pindah></li>}{data.matkul.length < 5 && <li data-k><button className="b-tambah" onClick={() => buka({ jenis: 'folder' })}><Ikon n="tambah" />Tambah folder</button></li>}</ul>
      </section>
      <div className="duanya">
        <section className="kartu lanjut" data-k>
          <span>{akhir ? akhir.id === data.dibuka ? 'Lanjut baca' : 'Terakhir masuk' : 'Belum ada file'}<strong>{akhir ? akhir.nama.replace(/\.\w+$/, '') : 'Upload yang pertama'}</strong><span className="maju">{!akhir ? 'PDF, DOCX, atau PPTX' : akhir.ke ? <><i className="jalan"><i style={{ width: `${akhir.ke / UAS * 100}%` }} /></i>{(punya && acaraKe(punya, akhir.ke)) ?? `Pertemuan ${akhir.ke}`} dari {UAS}</> : 'Tanpa pertemuan'}</span></span>
          {akhir && <Pindah href={keRangkuman} onClick={bacaLagi} className="cuplik" aria-hidden="true" tabIndex={-1}><b>{data.matkul.find(m => m.id === akhir.matkul)?.nama ?? 'Materi'}</b><mark>{macam(akhir).toUpperCase()}, masuk {pendek(new Date(akhir.masuk))}{akhir.id === CONTOH ? ', contoh' : akhir.yt ? ', YouTube' : `, ${ukuran(akhir.ukuran)}`}</mark><i /><i /></Pindah>}
          {akhir ? <Pindah href={keRangkuman} onClick={bacaLagi} className="tombol">Buka file</Pindah> : <button className="tombol" onClick={() => buka({ jenis: 'upload' })}>Pilih file</button>}
        </section>
        <section className="kartu hijau bingung" data-k><h2>Ada yang bikin bingung?</h2>
          <form onSubmit={e => { e.preventDefault(); if (soal.trim()) tanyain(soal, null); else e.currentTarget.querySelector('input')?.focus() }}><input value={soal} onChange={e => setSoal(e.target.value)} maxLength={4000} aria-label="Tanya Skim" placeholder="Tanya Skim apa aja" /><button aria-label="Kirim"><Ikon n="kirim" /></button></form>
          <p>{['Apa itu SWOT?', 'Kasih satu soal'].map(x => <button key={x} onClick={() => tanyain(x, null)}>{x}</button>)}</p></section>
      </div>
    </div>
  </>
}

export type Ujian = { m: Matkul; a: string; w: Date; n?: number; buka?: () => void }
export function DaftarTugas({ tugas, ujian = [], kosong, hitung, gambar }: { tugas: Tugas[]; ujian?: Ujian[]; kosong: string; hitung?: boolean; gambar?: boolean }) {
  const { data, kini, buka } = useRuang(), warna = warnaAntre(data, kini)
  if (!tugas.length && !ujian.length) return <div className="hampa">{gambar && <Skim pose="tidur" />}<p>{kosong}</p></div>
  return (
    <ul className="tugas">{[...tugas, ...ujian].toSorted((a, b) => +('w' in a ? a.w : batas(a)) - +('w' in b ? b.w : batas(b))).map(t => {
      if ('w' in t) {
        const n = beda(t.w, kini), isi = <><b className={t.a !== 'Kuis' ? 'hitam' : n <= 1 ? 'merah' : n <= 3 ? 'kuning' : 'hijau'}>{t.w.getDate()}</b><span><strong>{t.n ? `${t.a} ${t.n} matkul` : `${t.a} ${t.m.nama}`}</strong>{n <= 1 ? `${sebut(n)} ${titik(t.m.jam)}` : `${t.n ? 'Mulai ' : ''}${pendek(t.w)}`}</span></>
        return <li key={t.a + t.m.id + +t.w}>{t.n ? <button onClick={t.buka}>{isi}</button> : <Pindah href={`/folder/${t.m.id}`}>{isi}</Pindah>}</li>
      }
      const n = beda(batas(t), kini), lewat = batas(t) < kini, matkul = data.matkul.find(m => m.id === t.matkul)?.nama ?? 'Di luar matkul'
      // angkanya udah nyebut sisa hari, jadi teksnya cukup nama harinya
      const kapan = lewat || n < 2 ? lewat && n === 0 ? 'telat' : sebut(n).toLowerCase() : HARI[hariKe(batas(t)) - 1]
      return <li key={t.id}><button onClick={() => buka({ jenis: 'tugas', tugas: t })}>
        <b className={warna(t)}>{t.selesai ? '✓' : hitung ? Math.max(n, 0) : batas(t).getDate()}</b>
        <span><strong>{t.nama}</strong>{hitung ? <>{matkul}<span className="lap-saja">, {kapan}</span></> : <>{matkul}{lewat ? `, ${n ? sebut(n).toLowerCase() : 'telat'}` : n <= 1 ? `, ${sebut(n).toLowerCase()} ${titik(t.jam)}` : batas(t).getMonth() !== kini.getMonth() ? `, ${pendek(batas(t))}` : ''}</>}{t.kelompok && ', kelompok'}</span>{hitung && <em className="hp-saja">{kapan}</em>}
      </button></li>
    })}</ul>
  )
}

function Baru() {
  const { data, kini } = useRuang()
  const langkah = [['Isi jadwal', 'Cukup sekali per semester'], ['Upload materi pertama', 'Langsung bisa ditanyain'], ['Catat tugas', 'Biar kelihatan sebelum telat']]
  return <>
    <Kepala atas={data.arsip?.length ? data.mulai ? mingguKe(data, kini) : 'Semester baru' : 'Baru gabung'} judul={lengkap(kini)} />
    <div className="dash baru">
      <IntipPindah />
      <section className="kartu utama kuning" data-k>
        <h2 className="panjang">Halo, {data.nama}!</h2>
        <p className="nama-tugas">Isi jadwal kuliahmu dulu, yuk. Folder dan kalendernya langsung jadi.</p>
        <Pindah href="/jadwal" className="tombol">Isi jadwal</Pindah>
        <div className="jaga"><SkimPencet pose="senang" main /></div>
      </section>
      <section className="kartu berikut" data-k><h2>Tiga langkah aja</h2><ol className="tugas">{langkah.map(([a, b], i) => <li key={a}><b className={i ? '' : 'kuning'}>{i + 1}</b><span><strong>{a}</strong>{b}</span></li>)}</ol></section>
      <section className="habisitu"><h2 className="cap">Habis itu muncul di sini</h2><ul>
        <li data-k><Contoh n="folder" /><h3>Folder <span>tiap matkul</span></h3><p>Pertemuan 1 sampai 16 udah disiapin.</p></li>
        <li data-k><Contoh n="kalender" /><h3>Kalender <span>kuliah</span></h3><p>Kelas dan deadline jadi satu.</p></li>
        <li data-k><Contoh n="email" /><h3>Email <span>pengingat</span></h3><p>Nyusul. Jarang, cuma pas penting.</p></li>
      </ul></section>
    </div>
  </>
}
