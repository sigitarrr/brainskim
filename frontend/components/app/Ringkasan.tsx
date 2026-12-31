'use client'
import { useEffect, useState } from 'react'
import { ambil, macam, ukuran } from '@/lib/berkas'
import { acaraKe, CONTOH, materiKe, type Berkas } from '@/lib/data'
import { BATAS } from '@/lib/gemini'
import { halaman, tahap, type Asal } from '@/lib/materi'
import { alasanUsang, bakalDibaca, bukaObrolan, bukaTanya, muat, pilihSumber, ringkas, stop, tanya, tutupTanya, useObrol } from '@/lib/obrol'
import type { Pose } from '@/lib/maskot'
import { detik, linkVideo } from '@/lib/youtube'
import { Pindah } from '../Pindah'
import { Skim } from '../Skim'
import { DaftarFile, useLihat } from './Jendela'
import { KartuVideo } from './KartuVideo'
import { MateriTab } from './MateriTab'
import { Kepala } from './Rangka'
import { useRuang } from './ruang'
import { Cakap } from './SkimAI'
import { SkimPencet } from './SkimHidup'

export function Ringkasan({ id, ke }: { id: string; ke: number }) {
  const { data, kabar } = useRuang(), { jalan, galat } = useObrol(), lihat = useLihat()
  const [milih, setMilih] = useState(false), [centang, setCentang] = useState<string[] | null>(null)
  const m = data.matkul.find(x => x.id === id), file = data.berkas.filter(b => b.matkul === id && b.ke === ke && b.id !== CONTOH)
  if (!m || !file.length) return <><Kepala atas="Masih kosong" judul="Ringkasan" kembali={m ? `/folder/${id}` : '/folder'} /><section className="kartu sepi" data-k><Skim pose="tidur" /><div><h2>Belum ada yang bisa diringkas.</h2><p>Upload materi atau tulis catatan dulu di pertemuannya.</p><Pindah href={m ? `/folder/${id}` : '/folder'} className="tombol">Balik ke folder</Pindah></div></section></>

  const sumber = `${id}:${ke}`, judul = acaraKe(m, ke) ?? `Pertemuan ${ke}`, x = materiKe(data, sumber)
  const lagi = jalan?.id === sumber, lama = x ? alasanUsang(data, sumber, x) : '', salah = !lagi && galat?.id === sumber ? galat.teks : ''
  const video = file.filter(b => b.yt), catatan = file.filter(b => macam(b) === 'txt')
  const mulai = (ulang = false, lewati?: string[]) => { if (!ringkas(sumber, `${m.nama} ${acaraKe(m, ke) ?? `pertemuan ${ke}`}`, ulang, lewati)) return kabar('Skim masih jawab yang lain. Tunggu bentar ya.'); setMilih(false) }
  // Semua file diringkas jadi satu. Dicentang satu-satu kalau orangnya mau, atau kalau kebanyakan buat sekali baca.
  const banyak = file.length > 1, pilihDulu = banyak && (milih || !x && muat(file).length < file.length), dipilih = file.filter(b => (centang ?? bakalDibaca(data, sumber, x?.lewati).map(y => y.id)).includes(b.id)), lebih = muat(dipilih).length < dipilih.length
  if (x && !lagi && !milih) {
    const punya = x.file.map(f => data.berkas.find(b => b.id === f)), semua = halaman(x)
    const video1 = (a: Asal) => { const b = punya[a.file]; return b?.yt && a.hal ? <a className="b-menit" href={linkVideo(b.yt, detik(a.hal))} target="_blank" rel="noopener noreferrer" title="Tonton bagian ini">{a.hal}</a> : null }
    const kutip = (a: Asal) => a.kutip ?? semua.find(y => y.file === a.file && y.hal === a.hal)?.kutip
    return <MateriTab key={x.kapan} atas={m.nama} judul={judul} kembali={`/folder/${id}`} isi={x} rujuk={video1}
      info={(lama || salah) && <p className="b-usang" role="status">{salah || lama} <button onClick={() => mulai(true)}>{salah ? 'Coba lagi' : 'Bikin ulang'}</button></p>}
      tanya={{ isi: () => <TanyaMateri sumber={sumber} />, samping: <Usul sumber={sumber} /> }}
      berkas={{
        isi: a => <div className="b-asli">
          {a && <div className="b-kutip" key={`${a.file}:${a.hal}`}><h3>{punya[a.file]?.nama ?? 'Filenya udah dihapus'}<span>Halaman {a.hal}</span></h3>
            {kutip(a) ? <><p><mark>{kutip(a)}</mark></p><small>Disalin sama Skim, jadi cocokin lagi sama filenya ya.</small></> : <p>Skim nggak nyalin kalimatnya. Buka filenya buat lihat lengkapnya.</p>}
            {punya[a.file] && <button className="tombol" onClick={() => lihat(punya[a.file]!, a.hal)}>Buka filenya</button>}</div>}
          <h3>Semua bahannya</h3><DaftarFile file={file} ket={banyak ? b => x.file.includes(b.id) && x.pilih.includes(b.id) ? ', ikut diringkas' : ', nggak ikut diringkas' : undefined} />{banyak && <button className="tombol putih" onClick={() => { setCentang(null); setMilih(true) }}>Ganti yang diringkas</button>}
          {catatan.map(b => <Isi key={b.id + b.masuk} b={b} ubah={() => lihat(b)} />)}</div>,
        samping: (a, pilih) => semua.length ? <><h3>Halaman</h3><div className="b-nomor">{semua.slice(0, 16).map(y => <button key={`${y.file}:${y.hal}`} title={punya[y.file]?.nama} aria-label={`Halaman ${y.hal}, ${punya[y.file]?.nama ?? 'file dihapus'}`} aria-current={a?.file === y.file && a.hal === y.hal || undefined} onClick={() => pilih(y)}>{y.hal}</button>)}</div></> : <p>{video.length ? 'Pencet menit di rangkuman buat nonton bagiannya.' : 'Pencet nama filenya buat buka.'}</p>,
      }} />
  }

  const di = lagi ? tahap(jalan.teks) : -1
  const [pose, kata]: [Pose, string] = lagi ? ['baca', video.length ? 'Bentar, aku nonton dulu ya.' : 'Bentar, aku baca dulu ya.'] : salah ? ['panik', 'Yah, belum berhasil. Isi aslinya tetap aman.'] : pilihDulu ? ['nandain', 'Centang yang mau aku baca ya.'] : ['diam', 'Mau aku bikinin bahan belajarnya?']
  return <>
    <Kepala atas={m.nama} judul={judul} kembali={`/folder/${id}`} />
    <div className="b-materi b-hasil">
      <section className="kartu b-isi" data-k>
        <div className="b-ringkas" aria-busy={lagi}><h2>{lagi ? 'Lagi dibikin' : pilihDulu ? 'Mana yang diringkas?' : 'Bahan belajar'}</h2>
          {salah && <p className="salah" role="alert">{salah}</p>}
          <p>{lagi ? 'Kamu boleh pindah menu dulu, ini tetap jalan.' : pilihDulu ? 'Yang dicentang dijadiin satu rangkuman, flashcard, mindmap, sama latihan ujian.' : `Sekali pencet, Skim bikin empat ini dari ${banyak ? `${file.length} file di pertemuan ini` : 'materimu'}.`}</p>
          {pilihDulu && !lagi ? <ul className="b-centang">{file.map(b => <li key={b.id}><label><input type="checkbox" checked={dipilih.includes(b)} onChange={e => setCentang(e.target.checked ? [...dipilih.map(y => y.id), b.id] : dipilih.filter(y => y !== b).map(y => y.id))} /><strong>{b.nama}</strong><span>{b.yt ? 'YouTube' : ukuran(b.ukuran)}</span></label></li>)}</ul>
          : <ol className="b-proses" aria-live="polite">{['Rangkuman', 'Flashcard', 'Mindmap', 'Latihan ujian'].map((t, i) => <li key={t} className={di > i ? 'hijau' : lagi && Math.max(di, 0) === i ? 'kuning' : ''}><b>{di > i ? '✓' : i + 1}</b>{t}{lagi && Math.max(di, 0) === i && <span className="b-tunggu"><i /><i /><i /></span>}</li>)}</ol>}
          {pilihDulu && !lagi && lebih && <p className="salah" role="alert">Kebanyakan buat sekali baca. Paling banyak {BATAS.file} file, {BATAS.video} video, dan totalnya 18 MB.</p>}
          {lagi ? <button className="tombol putih" onClick={stop}>Berhenti</button> : pilihDulu ? <div className="b-dua">{milih && <button className="tombol putih" onClick={() => setMilih(false)}>Batal</button>}<button className="tombol" disabled={!dipilih.length || lebih} onClick={() => mulai(true, file.filter(b => !dipilih.includes(b)).map(b => b.id))}>{dipilih.length ? `Ringkas ${dipilih.length === file.length ? 'semuanya' : `${dipilih.length} file`}` : 'Centang dulu'}</button></div> : <div className="b-dua"><button className="tombol" onClick={() => mulai()}>{salah ? 'Coba lagi' : 'Bikin sekarang'}</button>{banyak && <button className="tombol putih" onClick={() => setMilih(true)}>Pilih filenya</button>}</div>}
        </div>
        {catatan.map(b => <Isi key={b.id + b.masuk} b={b} ubah={() => lihat(b)} />)}
      </section>
      <aside className="b-kanan">
        <p className="b-balon" aria-live="polite" data-k>{kata}</p>
        <div className="b-tokoh"><SkimPencet pose={pose} /></div>
        <div className="kartu b-daftar" data-k><h3>{video.length === file.length ? 'Buka videonya' : 'Buka file aslinya'}</h3>
          {file.slice(0, 3).map(b => b.yt ? <button key={b.id} className="b-berkas b-video" title={`Tonton ${b.nama}`} onClick={() => lihat(b)}><KartuVideo id={b.yt} judul={b.nama} ket="Tonton di YouTube" /></button> : <button key={b.id} className="b-berkas" title={b.nama} onClick={() => lihat(b)}>{b.nama}</button>)}
          {file.length > 3 && <small>{file.length - 3} file lagi</small>}
        </div>
      </aside>
    </div>
  </>
}

const USUL = ['Jelasin lebih gampang lagi', 'Kasih aku satu soal', 'Bagian mana yang paling penting?']
function TanyaMateri({ sumber }: { sumber: string }) {
  const { data } = useRuang(), { aktif } = useObrol(), o = data.obrolan?.find(y => y.id === aktif && y.matkul === sumber)
  useEffect(() => { bukaTanya(sumber); return tutupTanya }, [sumber])
  return <Cakap o={o} sumber={sumber} saran={USUL} />
}
function Usul({ sumber }: { sumber: string }) {
  const { jalan, aktif } = useObrol()
  return <><h3>Coba tanya</h3>{USUL.map(u => <button key={u} className="b-tanya" disabled={!!jalan} onClick={() => tanya(u)}>{u}</button>)}{aktif && <button className="tombol" disabled={!!jalan} onClick={() => { bukaObrolan(null); pilihSumber(sumber) }}>Chat baru</button>}</>
}

// Catatan yang diketik sendiri langsung kebaca di sini, nggak perlu nunggu Skim
function Isi({ b, ubah }: { b: Berkas; ubah: () => void }) {
  const [teks, setTeks] = useState('')
  useEffect(() => {
    let batal = false
    ambil(b.id).then(f => f?.text()).then(t => { if (!batal) setTeks(t ?? 'Isi catatan ini cuma ada di perangkat tempat kamu nulisnya.') }, () => { if (!batal) setTeks('Isinya nggak bisa dibuka.') })
    return () => { batal = true }
  }, [b])
  return <div className="b-catat"><h3>Catatanmu <button className="b-hal" onClick={ubah}>Ubah</button></h3><p>{teks}</p></div>
}
