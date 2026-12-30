'use client'
import { useRouter } from 'next/navigation'
import { ukuran } from '@/lib/berkas'
import { batas, belum, CONTOH, status, acaraKe, warnaAntre } from '@/lib/data'
import { tanya } from '@/lib/obrol'
import { beda, HARI, jadwalKe, libur, pendek, sebut, titik, UAS } from '@/lib/tanggal'
import { Pindah } from '../Pindah'
import { Skim } from '../Skim'
import { Ikon } from './Ikon'
import { DaftarFile, useLihat } from './Jendela'
import { Kepala } from './Rangka'
import { useRuang } from './ruang'
import { SkimPencet } from './SkimHidup'
import { Taruh } from './Taruh'

export function IsiFolder({ id }: { id: string }) {
  const { data, kini, buka, kabar } = useRuang(), router = useRouter(), lihat = useLihat(), warna = warnaAntre(data, kini)
  const m = data.matkul.find(x => x.id === id)
  if (!m) return <><Kepala atas="Nggak ketemu" judul="Folder" kembali="/folder" /><section className="kartu sepi" data-k><Skim pose="panik" /><div><h2>Foldernya nggak ada.</h2><p>Mungkin udah dihapus.</p><Pindah href="/folder" className="tombol">Balik ke My Folder</Pindah></div></section></>

  const file = data.berkas.filter(b => b.matkul === id)
  const tugas = [...belum(data).filter(t => t.matkul === id), ...data.tugas.filter(t => t.matkul === id && t.selesai).sort((a, b) => +batas(b) - +batas(a))]
  const { mulai } = data, { hari } = m
  const tgl = (n: number) => mulai && hari ? jadwalKe(data, hari, m.jam, n) : null
  const ujian = Array.from({ length: UAS }, (_, i) => ({ n: i + 1, d: tgl(i + 1), a: acaraKe(m, i + 1) })).find(x => x.a && x.d && beda(x.d, kini) >= 0)
  const bolong = hari === null ? [] : Array.from({ length: (ujian?.n ?? UAS + 1) - 1 }, (_, i) => i + 1).filter(n => status(data, m, n, kini) === 'bolong')
  const terbaru = file.toSorted((a, b) => b.ke - a.ke || b.masuk.localeCompare(a.masuk)).slice(0, 3)
  const latihan = (n: number) => { if (tanya(`Kasih aku satu soal latihan ${acaraKe(m, n)} ${m.nama}, terus cek jawabanku.`, file.length ? id : null)) router.push('/skim'); else kabar('Skim masih jawab obrolan yang lain. Tunggu bentar ya.') }
  const sisa = ujian ? beda(ujian.d!, kini) : 0
  const pose = bolong.length ? 'panik' : file.length ? 'senang' : 'diam'
  const edit = () => buka({ jenis: 'folder', matkul: m })
  return <>
    <Kepala atas={hari === null ? 'Tanpa jadwal' : `${HARI[hari - 1]} ${titik(m.jam)}, ${file.length} file`} judul={m.nama} kembali="/folder" geser={<button className="kotak pencet edit" aria-label={`Edit folder ${m.nama}`} title="Edit folder" onClick={edit}><Ikon n="pensil" /></button>}>
      <button className="tombol putih" onClick={() => buka({ jenis: 'tugas', matkul: id })}>Tambah tugas</button>
      <button className="tombol putih" onClick={() => buka({ jenis: 'upload', matkul: id })}>Upload materi</button>
    </Kepala>
    <div className="matkul">
      {hari === null
        ? <section className="kartu" data-k><h2>Semua file</h2>{file.length ? <DaftarFile file={file} /> : <p className="hampa">Belum ada file di sini.</p>}<Taruh matkul={id} /></section>
        : <section className="kartu" data-k><div className="b-arti"><h2>16 pertemuan</h2><span className="b-jagain hp-saja"><SkimPencet pose={pose} /></span><ul><li className="ada">Ada file</li><li className="tanpa">Nggak ada materi</li><li className="kini">Minggu ini</li><li className="bolong">Belum masuk</li></ul></div><div className="kisi">{Array.from({ length: UAS }, (_, i) => {
            const n = i + 1, s = status(data, m, n, kini), ada = file.filter(b => b.ke === n), d = tgl(n)
            return <button key={n} className={s === 'ujian' && ada.length ? 'ujian ada' : s} onClick={() => buka({ jenis: 'pertemuan', matkul: m, ke: n })} aria-label={`${acaraKe(m, n) ?? `Pertemuan ${n}`}, ${ada.length ? `${ada.length} file` : s === 'bolong' ? 'belum masuk' : s === 'tanpa' ? d && libur(d, data) ? 'libur' : 'nggak ada materi' : 'kosong'}`}>
              <b>{acaraKe(m, n) ?? n}</b><small>{ada.length ? ada.length > 1 ? `${ada.length} file` : ada[0].nama.replace(/\.\w+$/, '') : s === 'bolong' ? 'Bolong' : s === 'tanpa' ? d && libur(d, data) ? 'Libur' : 'Nggak ada' : d?.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</small></button>
          })}</div></section>}
      <div className="sisi">
        {ujian && <section className="kartu kuning hitung" data-k><span>{ujian.a} {m.nama}</span><strong>{sisa ? `${sisa} hari` : 'Hari ini!'}</strong><p>{pendek(ujian.d!)}. {bolong.length ? `Pertemuan ${bolong.join(', ')} belum masuk.` : 'Materi yang udah lewat lengkap semua.'}</p><button className="tombol" onClick={() => latihan(ujian.n)}>Buat latihan {ujian.a}</button></section>}
        {terbaru.length > 0 && hari !== null && <section className="kartu hp-saja terbaru" data-k><h2>Materi terbaru</h2><ul className="tugas">{terbaru.map(b => <li key={b.id}><button onClick={() => lihat(b)}><b className={`hijau${acaraKe(m, b.ke) ? ' b-kata' : ''}`}>{acaraKe(m, b.ke) ?? b.ke}</b><span><strong>{b.yt ? b.nama : b.nama.replace(/\.\w+$/, '')}</strong>{b.id === CONTOH ? 'Contoh' : b.yt ? 'YouTube' : ukuran(b.ukuran)}</span></button></li>)}</ul></section>}
        <section className="kartu tugasnya" data-k><h2>Tugas</h2>{tugas.length ? <ul className={`kelasnya${tugas.length > 3 ? ' rapat' : ''}`}>{tugas.slice(0, 5).map(t => {
          const n = beda(batas(t), kini), telat = batas(t) < kini
          return <li key={t.id}><button className={t.selesai ? 'hijau' : warna(t).replace('hijau', 'polosan')} onClick={() => buka({ jenis: 'tugas', tugas: t })}><strong>{t.nama}</strong><span>{t.selesai ? `Selesai ${pendek(new Date(t.selesai))}` : `${telat && !n ? 'Telat' : sebut(n)} ${titik(t.jam)}`}{!t.selesai && <span className="lap-saja">, belum dikumpulkan</span>}</span></button></li>
        })}</ul> : <p className="hampa">Belum ada tugas buat matkul ini.</p>}{tugas.length > 5 && <Pindah href="/kalender" className="sisanya">{tugas.length - 5} lagi di Kalender</Pindah>}<div className="b-jagain lap-saja"><SkimPencet pose={pose} /></div></section>
      </div>
    </div>
  </>
}
