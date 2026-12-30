'use client'
import { useRouter } from 'next/navigation'
import { useState, type ChangeEvent } from 'react'
import { buang, kecilin } from '@/lib/berkas'
import { idBaru, rapikan, selesai, ubah, type Matkul } from '@/lib/data'
import { kepala } from '@/lib/akun'
import { BATAS_FOTO, FOTO, gabung, type Kebaca } from '@/lib/jadwal'
import { HARI, kelar, pendek, tawaran, titik, waktu } from '@/lib/tanggal'
import { Pindah } from '../Pindah'
import { Ikon } from './Ikon'
import { IsiJam } from './IsiJam'
import { Kepala } from './Rangka'
import { useRuang } from './ruang'
import { useSemester } from './semester'
import { SkimPencet } from './SkimHidup'

// mulai semester baru dari sini = isiannya ikut kosong lagi
export function IsiJadwal() { return <Isian key={useRuang().data.arsip?.length ?? 0} /> }
function Isian() {
  const { data, kini, buka, kabar } = useRuang(), { mulaiBaru } = useSemester(), unej = tawaran(kini), tamat = data.matkul.length > 0 && kelar(data, kini)
  const router = useRouter()
  const kosong = (): Matkul => ({ id: idBaru(), nama: '', hari: 1, jam: '07:30' })
  const [mulai, setMulai] = useState(data.mulai ?? ''), [libur, setLibur] = useState(data.libur ?? []) // tanggalnya nggak ditebak, tiap kampus beda
  const [baris, setBaris] = useState<Matkul[]>(() => data.matkul.length ? data.matkul : [kosong(), kosong(), kosong()])
  const sekarang = JSON.stringify([baris, mulai, libur]), [awal] = useState(sekarang)
  const [terbuka, setTerbuka] = useState('')
  const [salah, setSalah] = useState('')
  const [baca, setBaca] = useState(false), [hasil, setHasil] = useState(''), [ke, setKe] = useState(0), [ragu, setRagu] = useState<string[]>([])
  const ganti = (id: string, x: Partial<Matkul>) => { setSalah(''); setRagu(ragu.filter(r => r !== baris.find(m => m.id === id)?.nama.toLowerCase())); setBaris(baris.map(m => m.id === id ? { ...m, ...x } : m)) }
  const isi = baris.map(m => ({ ...m, nama: m.nama.trim().replace(/\s+/g, ' ') })).filter(m => m.nama)

  async function foto(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = '' // biar foto yang sama bisa dipilih lagi
    if (!f || baca) return
    setSalah('')
    setHasil('')
    if (!FOTO.includes(f.type)) return setSalah('Pakai foto JPG, PNG, WEBP, atau file PDF.')
    if (f.type === 'application/pdf' && f.size > BATAS_FOTO) return setSalah('PDF-nya lebih dari 4 MB. Coba difoto aja jadwalnya.')
    setBaca(true)
    try {
      const form = new FormData()
      form.set('foto', await kecilin(f).catch(() => { throw new Error('Fotonya nggak bisa dibuka. Coba foto lain.') }))
      const r = await fetch('/api/jadwal', { method: 'POST', headers: await kepala(), body: form })
      const x: (Kebaca & { pesan?: string }) | null = await r.json().catch(() => null)
      if (!r.ok || !x?.matkul) throw new Error(x?.pesan ?? 'Skim lagi bermasalah. Coba lagi.')
      setBaris(b => gabung(b, x.matkul, idBaru))
      setKe(n => n + 1)
      setTerbuka('')
      setRagu(x.ragu.map(r => r.toLowerCase()))
      setHasil(`${x.matkul.length} matkul kebaca. Cek dulu hari dan jamnya, baru simpan.${x.ragu.length ? ` Yang kuning kurang jelas: ${x.ragu.join(', ')}.` : ''}`)
    } catch (e) { setSalah(e instanceof TypeError ? 'Nggak bisa nyambung. Cek internetmu, terus coba lagi.' : (e as Error).message) }
    setBaca(false)
  }

  function kirim() {
    const nama = isi.map(m => m.nama.toLowerCase())
    const kembar = isi.find((m, i) => nama.indexOf(m.nama.toLowerCase()) !== i)
    if (!isi.length) return setSalah('Isi minimal satu matkul dulu ya.')
    if (kembar) return setSalah(`${kembar.nama} ada dua. Ganti salah satunya, misalnya jadi "${kembar.nama} Praktikum".`)
    if (libur.some(l => !l.dari || !l.sampai || l.sampai < l.dari)) return setSalah('Tanggal liburnya belum pas. Isi dari dan sampainya, atau hapus barisnya.')
    const hilang = data.matkul.filter(m => !isi.some(x => x.id === m.id))
    const ikut = (x: { matkul: string | null }) => hilang.some(m => m.id === x.matkul)
    const file = data.berkas.filter(ikut), tugas = data.tugas.filter(ikut)
    const lanjut = () => {
      ubah(d => { const { berkas } = rapikan({ ...d, mulai: mulai || null, libur, matkul: isi, berkas: d.berkas.filter(b => !ikut(b)) }, kini); return { mulai: mulai || null, yakinMulai: mulai || undefined, libur, matkul: isi, berkas, tugas: d.tugas.filter(t => !ikut(t)) } })
      if (file.length) buang(file.map(b => b.id)).catch(() => {})
      kabar((data.matkul.length ? 'Jadwalnya udah diganti.' : `${isi.length} folder udah jadi!`) + (mulai ? '' : ' Kelasnya muncul di Kalender kalau tanggal masuknya udah diisi.'))
      router.push(data.matkul.length ? '/profil' : '/folder')
    }
    if (file.length || tugas.length) buka({ jenis: 'yakin', judul: 'Folder ini ada isinya', teks: `${hilang.map(m => m.nama).join(', ')} dihapus bareng ${file.length} file dan ${tugas.length} tugas di dalamnya. Nggak bisa dibalikin.`, tombol: 'Hapus dan simpan', lanjut })
    else lanjut()
  }
  const jumlah = isi.length
  return <>
    <div className="hp-saja kepala-jadwal"><Kepala atas="Cukup sekali per semester" judul="Isi jadwal" /><SkimPencet pose="nandain" /></div>
    <div className="jadwalku">
      <section className="kartu kuning lap-saja" data-k><h1>Isi jadwal kuliahmu</h1><p>Cukup sekali di awal semester. Folder tiap matkul langsung jadi, kelasnya masuk Kalender.</p><SkimPencet pose="nandain" /><b>{jumlah ? `Udah ${jumlah} matkul` : 'Mulai dari satu dulu'}</b></section>
      <form className="kartu" data-k onSubmit={e => { e.preventDefault(); kirim() }}>
        <label className="foto"><Ikon n="foto" /><span><strong>{baca ? 'Skim lagi baca jadwalmu...' : 'Upload foto jadwal'}</strong>{baca ? 'Biasanya sebentar.' : 'Skim yang ngisiin. Fotonya dikirim ke Google, jadi tutup dulu nama dan NIM-mu.'}</span><b className="tombol" aria-hidden="true">{baca ? 'Tunggu' : 'Pilih foto'}</b><input type="file" accept={FOTO.join()} disabled={baca} aria-label="Upload foto jadwal" onChange={foto} /></label>
        {hasil && <p className="dari-foto" role="status">{hasil}</p>}
        <div className="mulai"><label>Minggu pertama kuliah<input type="date" value={mulai} onChange={e => { setSalah(''); setMulai(e.target.value) }} /></label>
          <div className="b-masuk"><p>{tamat ? 'Semester ini udah selesai. Buat jadwal berikutnya, mulai semester baru aja biar yang lama nggak ketimpa.' : 'Lihat di kalender akademik. Belum tau? Kosongin dulu.'}</p><div>{tamat ? <button type="button" onClick={mulaiBaru}>Mulai semester baru</button> : unej && <button type="button" aria-pressed={mulai === unej.mulai} onClick={() => { setSalah(''); setMulai(unej.mulai) }}>UNEJ {unej.nama}, {pendek(waktu(unej.mulai))}</button>}</div></div></div>
        <div className="b-libur"><p>Tanggal merah udah otomatis libur. <button type="button" className="b-tautan" onClick={() => setLibur([...libur, { dari: '', sampai: '' }])}>Tambah libur kampus</button></p>
          {libur.map((l, i) => { const isiL = (x: Partial<typeof l>) => { setSalah(''); setLibur(libur.with(i, { ...l, ...x })) }; return <div key={i}><label>Libur dari<input type="date" value={l.dari} onChange={e => isiL({ dari: e.target.value, ...(!l.sampai && { sampai: e.target.value }) })} /></label><label>Sampai<input type="date" value={l.sampai} min={l.dari} onChange={e => isiL({ sampai: e.target.value })} /></label><button type="button" className="kotak pencet" aria-label={`Hapus libur ${i + 1}`} onClick={() => setLibur(libur.filter((_, j) => j !== i))}><Ikon n="hapus" /></button></div> })}</div>
        <p className="hp-saja petunjuk">Matkul, pencet buat ganti</p>
        <ul>{baris.map((m, i) => (
          <li key={m.id} className={`${m.id === terbuka || !m.nama.trim() ? 'buka' : ''}${ragu.includes(m.nama.toLowerCase()) ? ' b-ragu' : ''}`}>
            <button type="button" className="ringkas hp-saja" onClick={() => setTerbuka(m.id)}><strong>{m.nama}</strong>{m.hari === null ? 'Tanpa jadwal' : `${HARI[m.hari - 1]} ${titik(m.jam)}`}</button>
            <label>Nama matkul<input value={m.nama} maxLength={40} placeholder={['Misal: Basis Data', 'Misal: Statistika'][i] ?? 'Nama matkul'} autoComplete="off" onFocus={() => setTerbuka(m.id)} onChange={e => ganti(m.id, { nama: e.target.value })} /></label>
            <label>Hari<select value={m.hari ?? ''} onChange={e => ganti(m.id, { hari: Number(e.target.value) || null })}>{HARI.map((h, j) => <option key={h} value={j + 1}>{h}</option>)}<option value="">Tanpa jadwal</option></select></label>
            <IsiJam key={ke} jam={m.jam} label="Mulai" mati={m.hari === null} ganti={jam => ganti(m.id, { jam })} />
            <IsiJam key={`${ke} ${m.jam}`} jam={selesai(m)} label="Selesai" sesudah={m.jam} mati={m.hari === null} ganti={sampai => ganti(m.id, { sampai })} />
            <button type="button" className="buang" aria-label={`Hapus ${m.nama || `baris ${i + 1}`}`} onClick={() => setBaris(baris.filter(x => x.id !== m.id))}><Ikon n="hapus" /></button>
          </li>
        ))}</ul>
        <button type="button" className="putus" onClick={() => setBaris([...baris, kosong()])}>+ Tambah matkul</button>
        <p className={salah ? 'salah' : ''} role="alert">{salah || 'Jadwal berubah di tengah semester? Bisa diganti kapan aja dari Profil.'}</p>
        <div className="pilihan"><Pindah href={data.matkul.length ? '/profil' : '/dashboard'} className="tombol putih" onClick={e => {
          if (sekarang === awal) return
          e.preventDefault()
          buka({ jenis: 'yakin', judul: 'Jadwalnya belum disimpan', teks: 'Kalau keluar sekarang, yang barusan kamu isi hilang.', tombol: 'Keluar aja', lanjut: () => router.push(data.matkul.length ? '/profil' : '/dashboard') })
        }}>{data.matkul.length ? 'Batal' : 'Nanti aja'}</Pindah><button className="tombol" disabled={baca}>{data.matkul.length ? 'Simpan jadwal' : jumlah ? <><span className="lap-saja">Simpan dan bikin</span><span className="sejalan">Bikin</span>&nbsp;{jumlah} folder</> : 'Simpan'}</button></div>
      </form>
    </div>
  </>
}
