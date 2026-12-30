'use client'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ambil, buang, bukaFile, JATAH, macam, siapkan, taruh, tolak, ukuran } from '@/lib/berkas'
import { belumMasuk, CONTOH, idBaru, namaSemester, rapikan, singkat, status, tandai, tanyaMasuk, tebak, ubah, acaraKe, aturAcara, selesai, terpakai, type Acara, type Berkas, type Data, type Matkul, type Tugas } from '@/lib/data'
import { beda, HARI, iso, jadwalKe, kelar, libur, pendek, tawaran, sebut, tambah, titik, UAS, waktu } from '@/lib/tanggal'
import { ringkas } from '@/lib/obrol'
import { bagiLogo } from '@/lib/logo'
import { maskot, type Pose } from '@/lib/maskot'
import { idYoutube, linkVideo } from '@/lib/youtube'
import { Gambar } from './Gambar'
import { Ikon } from './Ikon'
import { IsiJam } from './IsiJam'
import { KartuVideo } from './KartuVideo'
import { Penanda } from './Penanda'
import { useRuang, type Jendela } from './ruang'
import { useSemester } from './semester'

function Bingkai({ judul, pose, kirim, children }: { judul: string; pose?: Pose; kirim?: () => void; children: ReactNode }) {
  const { buka } = useRuang()
  const el = useRef<HTMLDialogElement>(null)
  // kalau udah ada yang diisi, Esc atau pencet di luar nggak langsung ngebuang
  const [diisi, setDiisi] = useState(false), [yakin, setYakin] = useState(false)
  const tutup = () => diisi ? setYakin(true) : buka(null)
  useEffect(() => {
    const d = el.current!
    d.showModal()
    // pesan isian kosong bawaan browser bahasa Inggris, dan event invalid nggak naik ke atas jadi ditangkap di sini
    const kosong = (e: Event) => { const i = e.target as HTMLInputElement; if (i.validity.valueMissing || i.validity.patternMismatch) i.setCustomValidity('Isi dulu yang ini ya.') }
    const diketik = (e: Event) => (e.target as HTMLInputElement).setCustomValidity('')
    d.addEventListener('invalid', kosong, true); d.addEventListener('input', diketik, true)
    return () => { d.removeEventListener('invalid', kosong, true); d.removeEventListener('input', diketik, true) }
  }, [])
  // tombol kembali browser: tutup jendelanya aja, halamannya tetap. Browser lama yang belum kenal navigation tetap pindah halaman.
  useEffect(() => {
    const nav = (window as { navigation?: EventTarget }).navigation
    const mundur = (e: Event) => {
      if ((e as Event & { navigationType: string }).navigationType !== 'traverse' || !e.cancelable) return
      e.preventDefault()
      if (diisi) setYakin(true); else buka(null)
    }
    nav?.addEventListener('navigate', mundur)
    return () => nav?.removeEventListener('navigate', mundur)
  }, [diisi, buka])
  return (
    <dialog ref={el} className="jendela" aria-label={judul} onClose={() => buka(null)} onInput={() => { setDiisi(true); setYakin(false) }}
      onCancel={e => { if (e.target === el.current) { e.preventDefault(); tutup() } }}
      onKeyDown={e => { if (e.key === 'Escape' && diisi) { e.preventDefault(); setYakin(true) } }}
      onPointerDown={e => { if (e.target === el.current) { const r = el.current.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) tutup() } }}>
      {pose && <span className="skim" aria-hidden="true" dangerouslySetInnerHTML={{ __html: maskot(pose) }} />}
      <form onSubmit={e => { e.preventDefault(); kirim?.() }}><h2>{judul}</h2>{children}</form>
      {yakin && <div className="b-buang" role="alert"><p>Isianmu belum disimpan.</p><button type="button" className="tombol putih" onClick={() => buka(null)}>Buang aja</button><button type="button" className="tombol" autoFocus onClick={() => setYakin(false)}>Lanjut ngisi</button></div>}
    </dialog>
  )
}
const Batal = ({ teks = 'Batal' }) => { const { buka } = useRuang(); return <button type="button" className="tombol putih" onClick={() => buka(null)}>{teks}</button> }

export function JendelaBuka({ isi }: { isi: Jendela }) {
  const { data } = useRuang()
  if (isi.jenis === 'tugas') return <FormTugas {...isi} />
  if (isi.jenis === 'upload' && data.matkul.length) return <FormUpload {...isi} />
  if (isi.jenis === 'folder') return <FormFolder lama={isi.matkul} />
  if (isi.jenis === 'tanpa' && data.matkul.length) return <Tanpa {...isi} />
  if (isi.jenis === 'catatan') return <Catatan {...isi} />
  if (isi.jenis === 'upload' || isi.jenis === 'tanpa') return <FormFolder />
  if (isi.jenis === 'profil') return <FormProfil />
  if (isi.jenis === 'sambut') return <Sambut />
  if (isi.jenis === 'masuk') return <KapanMasuk />
  if (isi.jenis === 'lagi') return <MasukLagi />
  if (isi.jenis === 'pertemuan') return <Pertemuan {...isi} />
  return <Yakin {...isi} />
}

function Yakin({ judul, teks, tombol, lanjut }: Extract<Jendela, { jenis: 'yakin' }>) {
  const { buka } = useRuang()
  return <Bingkai judul={judul} pose="panik" kirim={() => { buka(null); lanjut() }}><p>{teks}</p><div className="pilihan"><Batal teks="Nggak jadi" /><button className="tombol">{tombol}</button></div></Bingkai>
}

function KapanMasuk() {
  const { data, kini: skrg, buka, kabar } = useRuang(), router = useRouter(), unej = tawaran(skrg), kini = data.mulai!
  const tgl = (s: string) => pendek(waktu(s))
  function pilih(mulai: string) {
    const { yakinMulai } = data
    ubah(() => ({ mulai, yakinMulai: mulai }))
    buka(null)
    kabar(`Oke, tanggal masuknya ${tgl(mulai)}.`, () => ubah(() => ({ mulai: kini, yakinMulai })))
  }
  return (
    <Bingkai judul="Kuliahmu mulai kapan?" pose="baca">
      <p>Yang kesimpan {tgl(kini)}, padahal itu pas libur semester.</p>
      <div className="b-cara">
        {unej && <button type="button" className="kuning" onClick={() => pilih(unej.mulai)}><strong>{tgl(unej.mulai)}</strong>{unej.mulai > iso(skrg) ? 'Sekarang masih libur' : 'Semester yang lagi jalan'}, UNEJ {unej.nama}</button>}
        <button type="button" onClick={() => pilih(kini)}><strong>{tgl(kini)}</strong>Udah bener, kampusku beda</button>
      </div>
      <button type="button" className="b-tautan" onClick={() => { buka(null); router.push('/jadwal') }}>Isi tanggal lain</button>
    </Bingkai>
  )
}

// Habis semester kelar: tanya masuk lagi kapan. Kalau tanggalnya udah sampai, ajak isi jadwal baru.
function MasukLagi() {
  const { data, kini, buka, kabar } = useRuang(), { semester, lagi } = useSemester()
  const [tgl, setTgl] = useState(lagi ?? ''), [salah, setSalah] = useState('')
  const [sampai] = useState(() => tanyaMasuk(data, kini) === 'mulai')
  const nanti = () => { ubah(() => ({ tanyaLagi: iso(tambah(kini, 7)) })); buka(null) }
  if (sampai) return (
    <Bingkai judul="Kuliah udah mulai lagi!" pose="senang" kirim={() => { buka(null); semester(null) }}>
      <p>Isi jadwal barunya, yuk. {namaSemester(data)} disimpan utuh dan bisa dibuka lagi dari Profil.</p>
      <div className="pilihan"><button type="button" className="tombol putih" onClick={nanti}>Nanti aja</button><button className="tombol">Isi jadwal baru</button></div>
    </Bingkai>
  )
  function kirim() {
    const d = waktu(tgl)
    if (!kelar({ mulai: data.mulai, libur: data.libur }, d)) return setSalah('Itu masih semester yang kemarin.')
    if (beda(d, kini) > 366) return setSalah('Kejauhan. Cek lagi tahunnya.')
    ubah(() => ({ berikut: tgl, tanyaLagi: undefined }))
    buka(null)
    kabar(`Oke, masuk lagi ${pendek(d)}. Sampai situ kalendernya libur.`)
  }
  return (
    <Bingkai judul="Libur! Masuk lagi kapan?" pose="tidur" kirim={kirim}>
      <div className="isian"><label>Tanggal masuk semester depan<input type="date" value={tgl} required onChange={e => { setSalah(''); setTgl(e.target.value) }} /></label></div>
      <p className={salah ? 'salah' : 'b-pesan'} role="alert">{salah || 'Semua pertemuan semester ini udah lewat.'}</p>
      <div className="pilihan"><button type="button" className="tombol putih" onClick={nanti}>Belum tau</button><button className="tombol">Simpan</button></div>
    </Bingkai>
  )
}

// Jam 24 disimpan 23.59 biar tetap kehitung di hari yang sama. Jam tugas lama yang nggak pas, misalnya 10.30, tetap ikut di pilihan.
const JAM = Array.from({ length: 24 }, (_, i) => i < 23 ? `${String(i + 1).padStart(2, '0')}:00` : '23:59')
function FormTugas({ tugas, tgl, matkul }: { tugas?: Tugas; tgl?: string; matkul?: string }) {
  const { data, kini, buka, kabar } = useRuang()
  const [t, setT] = useState<Tugas>(() => tugas ?? { id: idBaru(), nama: '', matkul: matkul ?? data.matkul[0]?.id ?? null, tgl: tgl ?? iso(tambah(kini, 7)), jam: '23:59', kelompok: false, selesai: null })
  const isi = (x: Partial<Tugas>) => setT({ ...t, ...x })
  const d = waktu(t.tgl || iso(kini), t.jam || '23:59')
  function kirim() {
    const beres = { ...t, nama: t.nama.trim() }
    ubah(x => ({ tugas: tugas ? x.tugas.map(y => y.id === t.id ? beres : y) : [...x.tugas, beres] }))
    buka(null)
    kabar(tugas ? 'Tugasnya udah diganti.' : `${beres.nama} dicatat, ${sebut(beda(d, kini)).toLowerCase()}.`)
  }
  function hapus() {
    ubah(x => ({ tugas: x.tugas.filter(y => y.id !== t.id) }))
    buka(null)
    kabar(`${tugas!.nama} dihapus.`, () => ubah(x => ({ tugas: [...x.tugas, tugas!] })))
  }
  return (
    <Bingkai judul={tugas ? 'Ganti tugas' : 'Tambah tugas'} pose="jam" kirim={kirim}>
      <div className="belah">
        <div className="isian">
          <label>Nama tugas<input value={t.nama} onChange={e => isi({ nama: e.target.value })} required pattern=".*\S.*" maxLength={60} placeholder="Misal: Laporan praktikum" autoComplete="off" autoFocus /></label>
          <label>Matkul<select value={t.matkul ?? ''} onChange={e => isi({ matkul: e.target.value || null })}>{data.matkul.map(m => <option key={m.id} value={m.id}>{m.nama}</option>)}<option value="">Di luar matkul</option></select></label>
          <div className="sebaris">
            <label>Dikumpulin tanggal<input type="date" value={t.tgl} onChange={e => isi({ tgl: e.target.value })} required /></label>
            <label>Jam<select value={t.jam} onChange={e => isi({ jam: e.target.value })}>{[...new Set([...JAM, t.jam])].sort().map(j => <option key={j} value={j}>{j === '23:59' ? '24.00' : titik(j)}</option>)}</select></label>
          </div>
          <label className="saklar">Tugas kelompok<input type="checkbox" role="switch" checked={t.kelompok} onChange={e => isi({ kelompok: e.target.checked })} /></label>
        </div>
        <div className="sisa kuning"><span>{HARI[(d.getDay() + 6) % 7]}</span><strong>{d.getDate()}</strong><span>{sebut(beda(d, kini))}</span><p>Email pengingat belum nyala. Sementara cek Dashboard dulu ya.</p></div>
      </div>
      <div className="pilihan">{tugas ? <button type="button" className="tombol putih" onClick={hapus}>Hapus</button> : <Batal />}<button className="tombol">{tugas ? 'Simpan' : 'Tambah tugas'}</button></div>
    </Bingkai>
  )
}

type IsiDiri = { nama: string; kampus: string; semester: string }
const diri = (d: Data): IsiDiri => ({ nama: d.nama, kampus: d.kampus ?? '', semester: String(d.semester ?? '') })
const simpanDiri = (x: IsiDiri) => ubah(() => ({ nama: x.nama.trim(), kampus: x.kampus.trim() || undefined, semester: Number(x.semester) || undefined }))
function IsianDiri({ x, setX }: { x: IsiDiri; setX: (x: IsiDiri) => void }) {
  return (
    <div className="isian">
      <label>Nama panggilan<input value={x.nama} onChange={e => setX({ ...x, nama: e.target.value })} required pattern=".*\S.*" maxLength={20} autoFocus /></label>
      <label>Jurusan dan kampus<input value={x.kampus} onChange={e => setX({ ...x, kampus: e.target.value })} maxLength={60} placeholder="Misal: Sistem Informasi, Universitas Jember" /></label>
      <label>Semester<select value={x.semester} onChange={e => setX({ ...x, semester: e.target.value })}><option value="">Belum diisi</option>{Array.from({ length: 14 }, (_, i) => <option key={i} value={i + 1}>Semester {i + 1}</option>)}</select></label>
    </div>
  )
}
// Muncul sekali buat orang baru. Boleh dilewatin, isinya bisa diganti kapan aja dari Profil.
function Sambut() {
  const { data, buka } = useRuang(), router = useRouter(), [x, setX] = useState(() => diri(data))
  useEffect(() => ubah(() => ({ sambut: true })), [])
  return (
    <Bingkai judul="Kenalan dulu, yuk!" pose="senang" kirim={() => { simpanDiri(x); buka(null); router.push('/jadwal') }}>
      <p>Boleh dilewatin. Bisa diisi kapan aja dari Profil.</p>
      <IsianDiri x={x} setX={setX} />
      <div className="pilihan"><Batal teks="Lewati" /><button className="tombol">Lanjut isi jadwal</button></div>
    </Bingkai>
  )
}

function FormProfil() {
  const { data, buka, kabar } = useRuang(), [x, setX] = useState(() => diri(data))
  return (
    <Bingkai judul="Edit profil" pose="nandain" kirim={() => { simpanDiri(x); buka(null); kabar('Profilnya udah diganti.') }}>
      <IsianDiri x={x} setX={setX} />
      <div className="pilihan"><Batal /><button className="tombol">Simpan</button></div>
    </Bingkai>
  )
}

function PilihHari({ m, ganti }: { m: Matkul; ganti: (x: Partial<Matkul>) => void }) {
  return <>
    <label>Hari<select value={m.hari ?? ''} onChange={e => ganti({ hari: Number(e.target.value) || null })}>{HARI.map((h, i) => <option key={h} value={i + 1}>{h}</option>)}<option value="">Tanpa jadwal</option></select></label>
    <IsiJam jam={m.jam} label="Mulai" mati={m.hari === null} ganti={jam => ganti({ jam })} />
    <IsiJam key={m.jam} jam={selesai(m)} label="Selesai" sesudah={m.jam} mati={m.hari === null} ganti={sampai => ganti({ sampai })} />
  </>
}

function FormFolder({ lama }: { lama?: Matkul }) {
  const { data, kini, buka, kabar } = useRuang(), jalur = usePathname(), router = useRouter()
  const [m, setM] = useState<Matkul>(() => lama ?? { id: idBaru(), nama: '', hari: 1, jam: '07:30' })
  const nama = m.nama.trim().replace(/\s+/g, ' ')
  const logo = bagiLogo(lama ? data.matkul.map(x => x.id === m.id ? { ...m, nama } : x) : [...data.matkul, { ...m, nama }]).get(m.id)!
  const kembar = data.matkul.some(x => x.id !== m.id && x.nama.toLowerCase() === nama.toLowerCase())
  function kirim() {
    if (kembar) return
    buka(null)
    if (lama) {
      ubah(d => { const { matkul, berkas } = rapikan({ ...d, matkul: d.matkul.map(x => x.id === m.id ? { ...m, nama } : x) }, kini); return { matkul, berkas } })
      return kabar(`Folder ${nama} udah diganti.`)
    }
    ubah(d => ({ matkul: [...d.matkul, { ...m, nama }] }))
    kabar(`Folder ${nama} udah jadi.`, () => ubah(d => ({ matkul: d.matkul.filter(x => x.id !== m.id) })))
  }
  function hapus() {
    const milik = (x: { matkul: string | null }) => x.matkul === m.id
    const file = data.berkas.filter(milik), tugas = data.tugas.filter(milik), urutan = data.matkul.findIndex(x => x.id === m.id)
    const lanjut = () => {
      ubah(d => ({ matkul: d.matkul.filter(x => x.id !== m.id), berkas: d.berkas.filter(b => !milik(b)), tugas: d.tugas.filter(t => !milik(t)) }))
      buka(null)
      if (jalur === `/folder/${m.id}`) router.replace('/folder')
      if (!file.length) return kabar(`Folder ${lama!.nama} dihapus.`, () => ubah(d => ({ matkul: d.matkul.toSpliced(urutan, 0, lama!), tugas: [...d.tugas, ...tugas] })))
      buang(file.map(b => b.id)).catch(() => {})
      kabar(`Folder ${lama!.nama} dan isinya dihapus.`)
    }
    // isi filenya nggak bisa dibalikin, jadi tanya dulu
    if (file.length) buka({ jenis: 'yakin', judul: 'Folder ini ada isinya', teks: `${lama!.nama} dihapus bareng ${file.length} file${tugas.length ? ` dan ${tugas.length} tugas` : ''} di dalamnya. Nggak bisa dibalikin.`, tombol: 'Hapus folder', lanjut })
    else lanjut()
  }
  return (
    <Bingkai judul={lama ? 'Edit folder' : 'Tambah folder'} pose="nandain" kirim={kirim}>
      <div className="belah">
        <div className="isian">
          <label>Nama matkul<input value={m.nama} onChange={e => setM({ ...m, nama: e.target.value })} required pattern=".*\S.*" maxLength={40} placeholder="Misal: Kewirausahaan" autoComplete="off" autoFocus /></label>
          {kembar && <p className="salah" role="alert">Folder ini udah ada.</p>}
          <div className="sebaris b-tiga"><PilihHari m={m} ganti={x => setM({ ...m, ...x })} /></div>
          <p>{m.hari === null ? 'Cocok buat organisasi atau lomba. Nggak ada pertemuannya.' : 'Pertemuan 1 sampai 16 langsung dibikinin, dan kelasnya masuk Kalender.'}</p>
        </div>
        <div className="sisa kuning map"><Gambar logo={logo} /><strong>{nama ? singkat(nama) : '?'}</strong><span>{nama || 'Nama matkul'}</span><span>{m.hari === null ? 'Tanpa jadwal' : `${HARI[m.hari - 1]} ${titik(m.jam)}`}</span></div>
      </div>
      <div className="pilihan">{lama ? <button type="button" className="tombol putih merah" onClick={hapus}>Hapus</button> : <Batal />}<button className="tombol">{lama ? 'Simpan' : 'Bikin folder'}</button></div>
    </Bingkai>
  )
}

type Tempat = { matkul: string; ke: number }
function PilihTempat({ di, setDi, nama = '' }: { di: Tempat; setDi: (x: Tempat) => void; nama?: string }) {
  const { data, kini } = useRuang(), m = data.matkul.find(x => x.id === di.matkul)!
  return <>
    <label>Matkul<select value={di.matkul} onChange={e => setDi(tebak({ ...data, matkul: data.matkul.filter(x => x.id === e.target.value) }, nama, kini))}>{data.matkul.map(x => <option key={x.id} value={x.id}>{x.nama}</option>)}</select></label>
    {m.hari !== null && <label>Pertemuan<select value={di.ke} onChange={e => setDi({ ...di, ke: Number(e.target.value) })}>{Array.from({ length: UAS }, (_, i) => i + 1).map(n => <option key={n} value={n}>{acaraKe(m, n) ?? `Pertemuan ${n}`}{data.mulai && `, ${pendek(jadwalKe(data, m.hari!, m.jam, n))}`}</option>)}</select></label>}
  </>
}

// Dosen nggak ngasih PPT: catat sendiri, foto, atau tandai memang nggak ada
function Tanpa({ matkul, ke }: { matkul?: string; ke?: number }) {
  const { data, kini, buka, kabar } = useRuang()
  const [di, setDi] = useState<Tempat>(() => {
    const kurang = belumMasuk(data, kini).find(x => !matkul || x.m.id === matkul)
    if (matkul && ke !== undefined) return { matkul, ke }
    return kurang ? { matkul: kurang.m.id, ke: kurang.n } : tebak(matkul ? { ...data, matkul: data.matkul.filter(x => x.id === matkul) } : data, '', kini)
  })
  const m = data.matkul.find(x => x.id === di.matkul)!, bisa = m.hari !== null && !acaraKe(m, di.ke) && !data.berkas.some(b => b.matkul === m.id && b.ke === di.ke)
  function kosong() {
    ubah(d => tandai(d, m.id, di.ke, true))
    buka(null)
    kabar(`${m.nama} pertemuan ${di.ke} ditandain nggak ada materi.`, () => ubah(d => tandai(d, m.id, di.ke, false)))
  }
  return (
    <Bingkai judul="Dosen nggak ngasih PPT?" pose="nandain">
      <div className="isian sebaris"><PilihTempat di={di} setDi={setDi} /></div>
      <ul className="b-cara">
        <li><button type="button" className="kuning" onClick={() => buka({ jenis: 'catatan', ...di })}><Ikon n="pensil" /><strong>Tulis catatan</strong>Ketik yang kamu ingat</button></li>
        <li><button type="button" className="hijau" onClick={() => buka({ jenis: 'upload', ...di, foto: true })}><Ikon n="foto" /><strong>Foto catatan</strong>Papan tulis atau buku</button></li>
        <li><button type="button" disabled={!bisa} onClick={kosong}><Ikon n="tutup" /><strong>Emang nggak ada</strong>{bisa ? 'Nggak ditagih lagi' : 'Nggak perlu ditandain'}</button></li>
      </ul>
      <div className="pilihan"><Batal teks="Tutup" /></div>
    </Bingkai>
  )
}

function Catatan({ matkul, ke, lama, teks = '' }: { matkul: string; ke: number; lama?: Berkas; teks?: string }) {
  const { data, buka, kabar } = useRuang()
  const [isi, setIsi] = useState(teks), [gagal, setGagal] = useState(''), m = data.matkul.find(x => x.id === matkul)!
  const [sibuk, setSibuk] = useState(false)
  async function kirim() {
    if (sibuk) return
    setSibuk(true)
    const file = new Blob([isi.trim()], { type: 'text/plain' })
    const b: Berkas = { id: idBaru(), nama: lama?.nama ?? `Catatan ${ke ? acaraKe(m, ke) ?? `pertemuan ${ke}` : m.nama}.txt`, ukuran: file.size, matkul, ke, masuk: lama?.masuk ?? new Date().toISOString() }
    try { await taruh([[b.id, file]]); ubah(d => ({ berkas: [...d.berkas.filter(x => x.id !== lama?.id), b], ...(lama && d.dibuka === lama.id && { dibuka: b.id }), ...(lama && d.materi?.[`${matkul}:${ke}`] && { materi: { ...d.materi, [`${matkul}:${ke}`]: { ...d.materi[`${matkul}:${ke}`], usang: true } } }) })) } catch { setSibuk(false); return setGagal('Gagal disimpan, kemungkinan memori browsermu penuh.') }
    if (lama) buang([lama.id]).catch(() => {})
    buka(null)
    kabar(lama ? 'Catatannya udah diganti.' : `Catatannya masuk ke ${m.nama}.`)
  }
  return (
    <Bingkai judul={lama ? 'Catatan' : 'Tulis catatan'} pose="nandain" kirim={kirim}>
      <p>{m.nama}{ke > 0 && `, ${acaraKe(m, ke) ?? `pertemuan ${ke}`}`}</p>
      <textarea aria-label="Isi catatan" value={isi} onChange={e => setIsi(e.target.value)} maxLength={20000} rows={9} autoFocus placeholder="Misal: tadi bahas SWOT, contohnya kantin. Tugasnya bikin SWOT usaha sendiri." />
      {gagal && <p className="salah" role="alert">{gagal}</p>}
      <div className="pilihan"><Batal /><button className="tombol" disabled={!isi.trim() || sibuk}>{sibuk ? 'Lagi disimpan...' : 'Simpan'}</button></div>
    </Bingkai>
  )
}

function FormUpload({ file = [], matkul, ke, foto }: { file?: File[]; matkul?: string; ke?: number; foto?: boolean }) {
  const { data, kini, buka, kabar } = useRuang()
  // folder dan pertemuan yang belum dipilih sendiri ditebak dari nama file pertama
  const tempat = (f?: { name: string }) => {
    const m = data.matkul.find(x => x.id === matkul)
    const t = tebak(m ? { ...data, matkul: [m] } : data, f?.name ?? '', kini)
    return ke === undefined ? t : { ...t, ke }
  }
  const [pilih, setPilih] = useState(file), router = useRouter()
  const [di, setDi] = useState(() => tempat(file[0]))
  const [sibuk, setSibuk] = useState(false)
  const [gagal, setGagal] = useState('')
  const [link, setLink] = useState(''), [galatLink, setGalatLink] = useState(''), [video, setVideo] = useState<{ id: string; judul?: string; kanal?: string } | null>(null)
  const cari = useRef<AbortController>(null)
  useEffect(() => () => cari.current?.abort(), [])
  // begitu link-nya kebaca langsung dicek, nggak usah pencet apa-apa
  async function tempel(teks: string) {
    setLink(teks); setGalatLink('')
    const id = idYoutube(teks)[0]
    cari.current?.abort()
    if (!id) return setVideo(null)
    const c = cari.current = new AbortController()
    setVideo({ id })
    const x = await fetch(`/api/youtube?id=${id}`, { signal: c.signal }).then(async r => ({ ok: r.ok, ...await r.json() })).catch(() => ({ ok: false, pesan: 'Nggak bisa nyambung. Cek internetmu, terus coba lagi.' }))
    if (c.signal.aborted) return
    if (!x.ok) { setVideo(null); return setGalatLink(x.pesan) }
    setVideo({ id, judul: x.judul, kanal: x.kanal })
    if (ke === undefined) setDi(tempat({ name: x.judul }))
  }
  const m = data.matkul.find(x => x.id === di.matkul)!
  const total = terpakai(data) + pilih.reduce((a, f) => a + f.size, 0)
  const salah = pilih.map(tolak).find(Boolean) ?? (total > JATAH ? 'Tempat 200 MB-mu nggak cukup. Hapus file lama dulu ya.' : null) ?? gagal

  // disimpan ke pertemuannya, terus langsung ke halaman ringkasan karena itu yang dicari
  function kirimVideo() {
    if (!video?.judul) return
    const n = m.hari === null ? 0 : di.ke, kembar = data.berkas.some(b => b.yt === video.id && b.matkul === m.id && b.ke === n)
    if (!kembar) ubah(d => ({ berkas: [...d.berkas, { id: idBaru(), nama: video.judul!, ukuran: 0, matkul: m.id, ke: n, masuk: new Date().toISOString(), yt: video.id }] }))
    buka(null)
    if (!n) return kabar(`Videonya masuk ke ${m.nama}.`)
    if (!ringkas(`${m.id}:${n}`, `${m.nama} ${acaraKe(m, n) ?? `pertemuan ${n}`}`, !kembar)) kabar('Videonya udah kesimpan. Skim masih jawab yang lain, ringkas habis itu ya.')
    router.push(`/folder/${m.id}/${n}`)
  }
  async function kirim() {
    if (video) return kirimVideo()
    if (!pilih.length || salah || sibuk) return
    setSibuk(true)
    const baru: Berkas[] = pilih.map(f => ({ id: idBaru(), nama: f.name, ukuran: f.size, matkul: m.id, ke: m.hari === null ? 0 : di.ke, masuk: new Date().toISOString() }))
    try {
      navigator.storage?.persist?.() // minta browser jangan buang filenya sendiri
      await taruh(baru.map((b, i) => [b.id, pilih[i]]))
      ubah(d => ({ berkas: [...d.berkas, ...baru] }))
    } catch {
      buang(baru.map(b => b.id)).catch(() => {})
      setSibuk(false)
      return setGagal('Gagal disimpan, kemungkinan memori browsermu penuh.')
    }
    buka(null)
    kabar(`${pilih.length > 1 ? `${pilih.length} file` : pilih[0].name} masuk ke ${m.nama}${m.hari === null ? '' : `, pertemuan ${di.ke}`}.`)
  }
  return (
    <Bingkai judul="Simpan materi baru" pose={sibuk ? 'baca' : 'senang'} kirim={kirim}>
      {video ? <div className="pilihfile hijau b-video"><KartuVideo id={video.id} judul={video.judul ?? 'Nyari videonya...'} ket={video.kanal || 'YouTube'} /><button type="button" className="kotak kecilan" aria-label="Hapus link" title="Hapus link" onClick={() => { cari.current?.abort(); setVideo(null); setLink('') }}><Ikon n="hapus" /></button></div>
      : <label className={`pilihfile${pilih.length ? ' hijau' : ''}`}>
        <span>{pilih.length ? <><strong>{pilih.length > 1 ? `${pilih.length} file` : pilih[0].name}</strong>{ukuran(pilih.reduce((a, f) => a + f.size, 0))}, siap disimpan</> : <><strong>{foto ? 'Pilih foto catatanmu' : 'Pilih file dosenmu'}</strong>{foto ? 'Papan tulis atau buku, boleh beberapa sekaligus.' : 'PDF, DOCX, PPTX, atau foto. Maksimal 20 MB.'}</>}</span>
        <u>{pilih.length ? 'Ganti file' : 'Cari file'}</u>
        <input type="file" multiple accept={foto ? 'image/*' : '.pdf,.docx,.pptx,image/*'} onChange={async e => { const f = await siapkan([...e.target.files!]); if (f.length) { setPilih(f); setGagal(''); if (!pilih.length) setDi(tempat(f[0])) } }} />
      </label>}
      {/* kotak link dan tombol di bawah cuma disembunyiin, biar jendelanya nggak loncat */}
      {!foto && <input className="b-link" style={{ visibility: pilih.length ? 'hidden' : undefined }} type="text" inputMode="url" value={link} onChange={e => tempel(e.target.value)} aria-label="Link YouTube" placeholder="Atau tempel link YouTube" autoComplete="off" spellCheck={false} maxLength={500} />}
      {salah && <p className="salah" role="alert">{salah}</p>}
      <div className="isian">
        <div className="isian sebaris"><PilihTempat di={di} setDi={setDi} nama={video?.judul ?? pilih[0]?.name} /></div>
        <p className="b-info" aria-live="polite">{galatLink ? <strong>{galatLink}</strong> : video ? 'Skim nonton dulu, terus dibikinin bahan belajar.' : pilih.length || !link.trim() ? 'Ditebak dari jadwal dan nama filenya. Ganti kalau salah.' : /list=/.test(link) ? 'Itu link playlist. Buka satu videonya dulu, terus salin link-nya.' : 'Belum kebaca. Salin link lengkapnya dari YouTube.'}</p>
        {!foto && <button type="button" className="b-tautan" style={{ visibility: pilih.length || video ? 'hidden' : undefined }} onClick={() => buka({ jenis: 'tanpa', matkul, ke })}>Dosen nggak ngasih PPT?</button>}
      </div>
      <div className="pilihan"><Batal /><button className="tombol" disabled={video ? !video.judul : !pilih.length || !!salah || sibuk}>{video ? 'Ringkas videonya' : sibuk ? 'Lagi disimpan...' : 'Simpan'}</button></div>
    </Bingkai>
  )
}

export function useLihat() {
  const { kabar, buka } = useRuang(), router = useRouter()
  return async (b: Berkas, hal?: string) => {
    if (b.id === CONTOH) { ubah(() => ({ dibuka: b.id })); buka(null); return router.push('/folder/contoh') }
    if (b.yt) { ubah(() => ({ dibuka: b.id })); window.open(linkVideo(b.yt), '_blank', 'noopener'); return }
    if (macam(b) === 'txt') {
      const f = await ambil(b.id).catch(() => undefined)
      if (f) { ubah(() => ({ dibuka: b.id })); return buka({ jenis: 'catatan', matkul: b.matkul, ke: b.ke, lama: b, teks: await f.text() }) }
    }
    if (await bukaFile(b.id, b.nama, hal)) ubah(() => ({ dibuka: b.id })); else kabar('File aslinya belum bisa dibuka. Cek internetmu, atau buka di perangkat tempat kamu upload.')
  }
}
// asal: tulis matkul dan pertemuannya, dipakai di hasil cari karena nama filenya sering kembar
export function DaftarFile({ file, asal }: { file: Berkas[]; asal?: boolean }) {
  const { data, buka, kabar } = useRuang(), lihat = useLihat()
  const dari = (b: Berkas) => { const m = data.matkul.find(m => m.id === b.matkul)!; return `${m.nama}${b.ke ? `, ${acaraKe(m, b.ke) ?? `pertemuan ${b.ke}`}` : ''}` }
  const hapus = (b: Berkas) => buka({
    jenis: 'yakin', judul: 'Hapus file ini?', teks: `${b.nama} bakal hilang dan nggak bisa dibalikin.`, tombol: 'Hapus',
    lanjut: () => { ubah(d => ({ berkas: d.berkas.filter(x => x.id !== b.id) })); buang([b.id]).catch(() => {}); kabar('Filenya udah dihapus.') },
  })
  return (
    <ul className="file">{file.map(b => (
      <li key={b.id}><b className={macam(b)}>{macam(b).toUpperCase()}</b>
        <button type="button" className="nama" onClick={() => lihat(b)}><strong>{b.nama}</strong>{asal ? dari(b) : <>{b.id === CONTOH ? 'Contoh' : b.yt ? 'YouTube' : ukuran(b.ukuran)}, {pendek(new Date(b.masuk))}</>}</button>
        <button type="button" className="kotak kecilan" aria-label={`Hapus ${b.nama}`} onClick={() => hapus(b)}><Ikon n="hapus" /></button>
      </li>
    ))}</ul>
  )
}

const ISI: (Acara | null)[] = [null, 'Kuis', 'UTS', 'UAS']
function Pertemuan({ matkul, ke }: { matkul: Matkul; ke: number }) {
  const { data, kini, buka, kabar } = useRuang()
  const m = data.matkul.find(x => x.id === matkul.id) ?? matkul, acara = acaraKe(m, ke)
  function ganti(a: Acara | null) {
    if (a === acara) return
    const pasang = (x: Matkul) => ubah(d => ({ matkul: d.matkul.map(y => y.id === m.id ? { ...y, acara: x.acara } : y) }))
    pasang(aturAcara(m, ke, a))
    kabar(`${m.nama} pertemuan ${ke} jadi ${a ?? 'materi biasa'}.`, () => pasang(m))
  }
  const file = data.berkas.filter(b => b.matkul === m.id && b.ke === ke), router = useRouter()
  function lanjut() {
    if (!file.length) return buka({ jenis: 'upload', matkul: m.id, ke })
    const asli = file.some(b => b.id !== CONTOH) // contoh udah punya halamannya sendiri
    if (asli && !ringkas(`${m.id}:${ke}`, `${m.nama} ${acaraKe(m, ke) ?? `pertemuan ${ke}`}`)) return kabar('Skim masih jawab obrolan yang lain. Tunggu bentar ya.')
    if (!asli) ubah(() => ({ dibuka: CONTOH }))
    buka(null)
    router.push(asli ? `/folder/${m.id}/${ke}` : '/folder/contoh')
  }
  const tgl = data.mulai && m.hari !== null ? jadwalKe(data, m.hari, m.jam, ke) : null, off = tgl && libur(tgl, data)
  return (
    <Bingkai judul={`Pertemuan ${ke}`} pose={file.length ? 'baca' : status(data, m, ke, kini) === 'bolong' ? 'panik' : 'diam'} kirim={lanjut}>
      <p>{m.nama}{tgl && `, ${tgl.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}`}</p>
      <div className="b-jenis" role="group" aria-label="Isi pertemuan ini"><Penanda di={ISI.indexOf(acara)} />{ISI.map(a => <button key={a} type="button" aria-pressed={a === acara} onClick={() => ganti(a)}>{a ?? 'Materi'}</button>)}</div>
      {file.length ? <DaftarFile file={file} /> : <p className="hampa">{acaraKe(m, ke) ? 'Kisi-kisinya bisa ditaruh di sini.' : off ? `Kelasnya libur, ${off}.` : status(data, m, ke, kini) === 'tanpa' ? 'Udah ditandain, dosennya nggak ngasih materi.' : 'Belum ada materinya.'}</p>}
      {/* pas kuis atau ujian tombolnya cuma disembunyiin, biar ukuran jendelanya nggak loncat */}
      {!file.length && (data.tanpa?.includes(`${m.id}:${ke}`) ? <button type="button" className="b-tautan" style={{ visibility: acara ? 'hidden' : undefined }} onClick={() => ubah(d => tandai(d, m.id, ke, false))}>Batalin tandanya</button> : <button type="button" className="b-tautan" style={{ visibility: acara ? 'hidden' : undefined }} onClick={() => buka({ jenis: 'tanpa', matkul: m.id, ke })}>Dosen nggak ngasih PPT?</button>)}
      <div className="pilihan"><Batal teks="Tutup" /><button className="tombol">{file.length ? 'Mulai belajar' : 'Upload ke sini'}</button></div>
    </Bingkai>
  )
}
