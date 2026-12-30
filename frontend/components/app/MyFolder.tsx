'use client'
import { useState } from 'react'
import { status, terakhir, type Data, type Matkul } from '@/lib/data'
import { bagiLogo } from '@/lib/logo'
import { HARI, titik } from '@/lib/tanggal'
import { Pindah } from '../Pindah'
import { Skim } from '../Skim'
import { kabarMatkul, warnaFolder } from './Dashboard'
import { Gambar } from './Gambar'
import { Ikon } from './Ikon'
import { DaftarFile } from './Jendela'
import { Kepala } from './Rangka'
import { useRuang } from './ruang'
import { Intip } from './SkimHidup'
import { Taruh } from './Taruh'

// susunannya sama di semua folder: jumlah file dan tanda di atas, nama dan jadwal di bawah
function tanda(d: Data, m: Matkul, kini: Date) {
  const [warna] = kabarMatkul(d, m, kini), n = terakhir(d, m, kini)
  if (warna === 'merah') return <mark className="kurang">belum masuk</mark>
  if (warna === 'kuning') return <mark>hari ini</mark>
  return n > 0 && Array.from({ length: n }, (_, i) => status(d, m, i + 1, kini)).every(s => s !== 'bolong') && <mark>lengkap</mark>
}

export function MyFolder() {
  const { data, kini, buka } = useRuang()
  const [cari, setCari] = useState('')
  const q = cari.trim().toLowerCase(), logo = bagiLogo(data.matkul)
  const folder = data.matkul.filter(m => m.nama.toLowerCase().includes(q))
  const file = q ? data.berkas.filter(b => b.nama.toLowerCase().includes(q)) : []
  const kotakCari = <><Ikon n="cari" /><input type="search" value={cari} onChange={e => setCari(e.target.value)} placeholder="Cari folder atau materi" aria-label="Cari folder atau materi" /></>
  return <>
    <Kepala atas={`${data.matkul.length} matkul, ${data.berkas.length} file`} judul="My Folder" geser={<label className="cari lap-saja">{kotakCari}</label>}>
      <button className="tombol putih" onClick={() => buka({ jenis: 'folder' })}>Tambah folder</button>
    </Kepala>
    <div className="rak-atas hp-saja">
      <label className="cari">{kotakCari}</label>
      <div className="hp-saja"><Intip /></div>
    </div>
    {!q && <div className="rak-bawah">
      <button className="tombol putih hp-saja" onClick={() => buka({ jenis: 'folder' })}>Tambah folder</button>
      <button className="tombol putih hijau hp-saja" onClick={() => buka({ jenis: 'upload' })}>Upload materi</button>
      <div data-k><Taruh /></div>
      <button className="b-contoh pencet" data-k onClick={() => buka({ jenis: 'tanpa' })}><Skim pose="panik" /><span><strong>Dosen nggak ngasih PPT?</strong>Catat, foto, atau tandai aja</span></button>
    </div>}
    {file.length > 0 && <section className="kartu ketemu"><h2>File yang ketemu</h2><DaftarFile file={file} asal /></section>}
    {!folder.length && !file.length && q && <p className="kartu ketemu">Nggak ada yang namanya &quot;{cari.trim()}&quot;. Coba kata yang lebih pendek.</p>}
    {!data.matkul.length && !q && <p className="kartu ketemu"><span>Belum ada folder. <Pindah href="/jadwal">Isi jadwal</Pindah> dulu, nanti foldernya jadi sendiri.</span></p>}
    <ul className="rak">{folder.map(m => (
      <li key={m.id} data-k data-matkul={m.id} className={warnaFolder(data, m, kini)}><Pindah href={`/folder/${m.id}`}><b><small>{data.berkas.filter(b => b.matkul === m.id).length} file{tanda(data, m, kini)}</small><Gambar logo={logo.get(m.id)!} /></b><strong>{m.nama}</strong><span>{m.hari ? `${HARI[m.hari - 1]} ${titik(m.jam)}` : 'Tanpa jadwal'}</span></Pindah><button className="ubah" aria-label={`Edit folder ${m.nama}`} title="Edit folder" onClick={() => buka({ jenis: 'folder', matkul: m })}><Ikon n="pensil" /></button></li>
    ))}</ul>
  </>
}
