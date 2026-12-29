'use client'
import Image from 'next/image'
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import dashboardHp from '@/gambar/dashboard-hp.png'
import dashboardLaptop from '@/gambar/dashboard-laptop.png'
import foto from '@/gambar/foto-owner.jpg'
import { gantiLayar, tenang } from '@/lib/lempar'
import { Belajar } from './Belajar'
import { Amplop, Petak, Sobek } from './Contoh'
import { Pindah } from './Pindah'
import { Skim } from './Skim'
import { SkimSalto } from './SkimSalto'
import { TombolMulai } from './TombolMulai'

const layar = ['Pembuka', 'Folder dan pengingat', 'Cara belajar', 'Cara mulai dan developer']
const sosmed = [
  ['TikTok', 'merah', 'https://www.tiktok.com/@anusiapasiii'],
  ['Instagram', 'kuning', 'https://www.instagram.com/sgthdytllh'],
  ['LinkedIn', 'hijau', 'https://www.linkedin.com/in/mokhamad-sigit-hidayatulloh-204839430'],
  ['GitHub', '', 'https://github.com/sigitarrr'],
]
const tanya = [
  ['BrainSkim gratis?', 'Iya. Kamu bisa nyimpen materi sampai 500 MB.'],
  ['Fileku bisa dilihat orang lain?', 'Nggak. Filemu disimpan di browsermu sendiri. Tapi buat dirangkum, isinya dikirim ke AI Google.'],
  ['Bisa dipakai di iPhone?', 'Bisa. Buka lewat browser di iPhone, Android, atau laptop. Nggak perlu instal.'],
  ['File apa aja yang bisa masuk?', 'PDF, DOCX, dan PPTX, maksimal 20 MB per file. PDF hasil scan juga bisa.'],
]

function Faq() {
  const [buka, setBuka] = useState<number | null>(null)
  const daftar = useRef<HTMLDivElement>(null)
  function tutup() {
    const tadi = buka
    flushSync(() => setBuka(null))
    daftar.current?.querySelectorAll('button')[tadi ?? 0]?.focus()
  }
  return (
    <div className="kartu kuning" id="faq" data-k ref={daftar}>
      {buka === null
        ? <><h3>Sering ditanya</h3>{tanya.map(([t], i) => <button key={t} className="pencet" onClick={() => setBuka(i)}>{t}<span className="tambah" aria-hidden="true" /></button>)}</>
        : <><h3>{tanya[buka][0]}</h3><p>{tanya[buka][1]}</p><button className="pencet" autoFocus onClick={tutup}>Pertanyaan lain</button></>}
    </div>
  )
}

export function Beranda() {
  const [kini, setKini] = useState(0)
  const area = useRef<HTMLElement>(null)
  const posisi = useRef(0), sibuk = useRef(false), selesai = useRef(-1e4)

  const ke = useCallback(async (n: number) => {
    if (sibuk.current || n === posisi.current || n < 0 || n >= layar.length || !area.current) return
    sibuk.current = true
    const hal = area.current.querySelectorAll<HTMLElement>('.hal')
    const pindah = () => { posisi.current = n; flushSync(() => setKini(n)) }
    if (tenang()) pindah()
    else await gantiLayar(hal[posisi.current], hal[n], n > posisi.current, pindah)
    selesai.current = performance.now()
    sibuk.current = false
  }, [])

  useEffect(() => {
    const berhenti = new AbortController(), { signal } = berhenti
    const geser = (arah: number) => ke(posisi.current + arah)
    const menuBuka = () => !!document.querySelector('#laci:popover-open')
    // Satu geseran = satu layar. Touchpad ngirim puluhan sinyal sekali geser, jadi sisanya diabaikan sampai ada jeda.
    let akhir = 0, y0: number | null = null
    addEventListener('wheel', e => {
      if (e.ctrlKey || menuBuka()) return
      const t = performance.now(), jeda = t - akhir
      akhir = t
      const klikRoda = Math.abs(e.deltaY) >= 100 && t - selesai.current > 350
      if (Math.abs(e.deltaY) >= 4 && (jeda > 140 || klikRoda)) geser(Math.sign(e.deltaY))
    }, { signal, passive: true })
    addEventListener('keydown', e => {
      const arah = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]
      if (!arah || menuBuka()) return
      e.preventDefault()
      geser(arah)
    }, { signal })
    addEventListener('ke-awal', () => ke(0), { signal })
    const el = area.current!
    el.addEventListener('pointerdown', e => { y0 = e.pointerType === 'mouse' || menuBuka() ? null : e.clientY }, { signal })
    el.addEventListener('pointerup', e => {
      if (y0 !== null && Math.abs(y0 - e.clientY) > 45) geser(Math.sign(y0 - e.clientY))
      y0 = null
    }, { signal })
    return () => berhenti.abort()
  }, [ke])

  const hal = (i: number) => ({ className: `hal${i === kini ? ' aktif' : ''}`, inert: i !== kini, 'aria-label': layar[i] })

  return (
    <main id="layar" className="kotak-kotak" ref={area}>
      <section {...hal(0)}><div className="panggung">
        <div className="kartu kuning" id="h1k" data-k>
          <h1>Materi dan <br className="hp-saja" />deadline kuliah,<br />nggak ada <br className="hp-saja" />yang kelewat.</h1>
          <p>BrainSkim nyimpen file dosen per pertemuan, bikin rangkumannya, dan nunjukin deadline yang paling dekat.</p>
          <TombolMulai />
          <SkimSalto />
          <Image id="lap" className="lap-saja" data-isi src={dashboardLaptop} sizes="75vw" loading="eager" alt="Dashboard BrainSkim di laptop" />
          <Image id="hape" data-isi src={dashboardHp} sizes="(max-width: 1100px) 70vw, 20vw" loading="eager" alt="Dashboard BrainSkim di HP" />
        </div>
      </div></section>

      <section {...hal(1)}><div className="panggung">
        <div className="kartu" id="folder" data-k>
          <span className="kuping">Basis Data</span>
          <h2>Tiap pertemuan punya tempatnya.</h2>
          <p>Hijau sudah masuk. Merah itu bolong, coba pencet.</p>
          <Petak />
        </div>
        <div className="kartu merah" id="ingat" data-k>
          <h2>Diingetin sebelum telat. <span className="segera">Segera</span></h2>
          <ul className="hari">
            <li className="sobek" data-isi><Sobek tgl="9" hari="Jumat" label="H-3" /></li>
            <li className="sobek" data-isi><Sobek tgl="11" hari="Minggu" label="H-1" /></li>
            <li className="sobek gawat" data-isi><Sobek tgl="12" hari="Senin" label="Hari H" /></li>
          </ul>
          <div className="kirim" data-isi><Skim pose="panik" /><Amplop><small>Email dari BrainSkim, 18.00</small><h3>Besok ada 1 deadline</h3>Laporan praktikum, Basis Data, jam 23.59.</Amplop></div>
        </div>
      </div></section>

      <section {...hal(2)}><div className="panggung">
        <Belajar />
      </div></section>

      <section {...hal(3)}><div className="panggung">
        <div className="kartu" id="cara" data-k>
          <div><h3>1. Mulai</h3><p>Cukup nama panggilan. Nggak perlu bikin password.</p></div>
          <div><h3>2. Isi jadwal</h3><p>Sekali per semester. Foldernya jadi sendiri.</p></div>
          <div><h3>3. Kirim file</h3><p>Upload dari HP atau laptop. Bisa beberapa file sekaligus.</p></div>
          <Pindah href="/cara-kerja" className="tombol">Lihat cara kerja</Pindah>
        </div>
        <div className="kartu" id="bikin" data-k>
          <Image src={foto} sizes="300px" loading="eager" alt="Foto Mokhamad Sigit Hidayatulloh" />
          <div className="isi"><span>Developer</span><h2>Mokhamad Sigit Hidayatulloh</h2><p>Mahasiswa Sistem Informasi, Universitas Jember</p>
            <div id="sos">
              {sosmed.map(([nama, warna, url]) => <a key={nama} className={`pencet ${warna}`} target="_blank" rel="noopener" href={url}>{nama}</a>)}
            </div>
          </div>
        </div>
        <Faq />
        <div className="kartu hitam" id="tutup" data-k><h2>Beresin semester ini dari sekarang.</h2><TombolMulai className="tombol emas" /><p>BrainSkim, dibuat di Universitas Jember. <Pindah href="/privasi">Privasi</Pindah></p></div>
      </div></section>

      <div className="panggung" id="atas">
        <div id="titik" style={{ '--i': kini } as CSSProperties}>
          {layar.map((nama, i) => <button key={nama} aria-label={`Layar ${i + 1}: ${nama}`} aria-current={i === kini ? 'true' : undefined} onClick={() => ke(i)}><i /></button>)}
        </div>
      </div>
    </main>
  )
}
