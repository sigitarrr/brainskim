'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { buang, JATAH, kosongkan, ukuran } from '@/lib/berkas'
import { unduhCadangan } from '@/lib/cadangan'
import { batas, gantiSemester, namaSemester, simpan, status, terpakai, ubah, type Arsip } from '@/lib/data'
import { bukaObrolan, stop } from '@/lib/obrol'
import { UAS } from '@/lib/tanggal'
import { Pindah } from '../Pindah'
import { mingguKe } from './Dashboard'
import { Ikon } from './Ikon'
import { Pulihkan } from './Pulihkan'
import { Kepala } from './Rangka'
import { useRuang } from './ruang'

export function Profil() {
  const { data, kini, buka, kabar } = useRuang(), router = useRouter(), [sibuk, setSibuk] = useState(false)
  const lewat = data.matkul.flatMap(m => Array.from({ length: UAS }, (_, i) => status(data, m, i + 1, kini))).filter(s => s === 'ada' || s === 'bolong')
  const penuh = lewat.length ? Math.round(lewat.filter(s => s === 'ada').length / lewat.length * 100) : 0
  const selesai = data.tugas.filter(t => t.selesai), tepat = selesai.filter(t => new Date(t.selesai!) <= batas(t)).length
  const pakai = terpakai(data)
  const hapus = () => buka({ jenis: 'yakin', judul: 'Hapus semuanya?', teks: 'Jadwal, tugas, obrolan, arsip semester, dan semua file di browser ini hilang. Nggak bisa dibalikin.', tombol: 'Hapus semua', lanjut: () => { stop(); kosongkan().then(() => simpan(null), () => kabar('Gagal dihapus. Tutup tab BrainSkim yang lain, terus coba lagi.')) } })
  const semester = (a: Arsip | null) => {
    stop()
    const nama = a && namaSemester(a)
    try { simpan(gantiSemester(data, a?.id ?? null)) } catch { return kabar('Nggak kesimpan, tempat di browser ini penuh.') }
    bukaObrolan(null)
    if (a) kabar(`Sekarang kamu buka ${nama}.`); else router.push('/jadwal')
  }
  const mulaiBaru = () => buka({ jenis: 'yakin', judul: 'Mulai semester baru?', teks: `${namaSemester(data)} disimpan utuh di arsip, bareng semua file dan tugasnya. Bisa kamu buka lagi kapan aja.`, tombol: 'Mulai baru', lanjut: () => semester(null) })
  const hapusArsip = (a: Arsip) => buka({ jenis: 'yakin', judul: `Hapus ${namaSemester(a)}?`, teks: `${a.matkul.length} matkul dan ${a.berkas.length} file di dalamnya hilang. Nggak bisa dibalikin.`, tombol: 'Hapus', lanjut: () => {
    ubah(d => ({ arsip: d.arsip?.filter(x => x.id !== a.id) }))
    buang(a.berkas.map(b => b.id)).catch(() => {})
    kabar(`${namaSemester(a)} udah dihapus.`)
  } })
  async function cadangkan() {
    if (sibuk) return
    setSibuk(true)
    try { const hilang = await unduhCadangan(kini); kabar(hilang ? `Cadangannya diunduh, tapi ${hilang} file isinya udah nggak ada di browser.` : 'Cadangannya udah diunduh. Simpan di tempat aman ya.') } catch { kabar('Cadangannya gagal dibikin. Coba lagi.') }
    setSibuk(false)
  }
  return <>
    <Kepala atas="Akun dan statistik" judul="Profil" kembali="/dashboard">
      <button className="tombol putih" onClick={() => buka({ jenis: 'profil' })}>Edit profil</button>
    </Kepala>
    <div className="profilku">
      <section className="kartu kuning identitas" data-k><b className="merah">{data.nama[0].toUpperCase()}</b><div><h2>{data.nama}</h2><p>{data.kampus ?? 'Jurusan dan kampus belum diisi'}</p><p>{data.semester ? `Semester ${data.semester}` : mingguKe(data, kini)}</p></div></section>
      <ul className="angka" data-k><li className="hijau"><strong>{penuh}%</strong>materi lengkap</li><li><strong>{tepat}</strong>tugas tepat waktu</li><li className="kuning"><strong>{data.berkas.length}</strong>file tersimpan</li></ul>
      <section className="kartu b-datamu" data-k><h2>Datamu</h2>
        <div><div className="meter" role="progressbar" aria-label="Tempat terpakai" aria-valuenow={Math.round(pakai / JATAH * 100)}><i style={{ width: `${pakai / JATAH * 100}%` }} /></div><p>{pakai ? ukuran(pakai) : '0 MB'} terpakai dari 500 MB</p></div>
        <p><strong>Cuma ada di browser ini.</strong> Simpan cadangan biar aman, atau buat pindah ke perangkat lain.</p>
        <div className="b-dua"><button className="tombol putih hijau" disabled={sibuk} onClick={cadangkan}>{sibuk ? 'Lagi disiapin...' : 'Simpan cadangan'}</button><Pulihkan className="tombol putih" kabar={kabar} yakin={lanjut => buka({ jenis: 'yakin', judul: 'Pulihkan cadangan?', teks: 'Isi yang sekarang diganti semua sama isi cadangan.', tombol: 'Pulihkan', lanjut })} /></div>
        <p className="b-bawah"><Pindah href="/privasi">Privasi</Pindah><button onClick={hapus}>Hapus semua data</button></p></section>
      <div className="kanan">
        <section className="kartu semester" data-k><h2>Semester</h2>
          <p className="kotakan kuning"><span><strong>{namaSemester(data)}</strong>{mingguKe(data, kini)}, {data.matkul.length} matkul</span><Pindah href="/jadwal">{data.matkul.length ? 'Ubah jadwal' : 'Isi jadwal'}</Pindah></p>
          {!!data.arsip?.length && <ul className="b-arsip">{data.arsip.map(a => <li key={a.id}><button onClick={() => semester(a)}><strong>{namaSemester(a)}</strong>{a.matkul.length} matkul, {a.berkas.length} file</button><button className="kotak kecilan" aria-label={`Hapus ${namaSemester(a)}`} title="Hapus" onClick={() => hapusArsip(a)}><Ikon n="hapus" /></button></li>)}</ul>}
          {data.matkul.length > 0 && <button className="tombol putih" onClick={mulaiBaru}>Mulai semester baru</button>}</section>
        <p className="kartu b-nyusul" data-k><strong>Pengingat email nyusul</strong>Nyala bareng login akun Google.</p>
      </div>
      <button className="tombol putih hijau hp-saja" onClick={() => buka({ jenis: 'profil' })}>Edit profil</button>
    </div>
  </>
}
