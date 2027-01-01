'use client'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { nyalain } from '@/lib/akun'
import { siapkan } from '@/lib/berkas'
import { acaraKe, belumMasuk, kelasHari, PENUH, tanyaMasuk, ubah, usai } from '@/lib/data'
import { useData, usePenuh } from '@/lib/useData'
import { geserHalaman, tenang } from '@/lib/lempar'
import { iso, liburSemester, masukPasLibur, tambah, tawaran, titik, waktu } from '@/lib/tanggal'
import { Pindah } from '../Pindah'
import { Logo, Skim } from '../Skim'
import { Ikon } from './Ikon'
import { JendelaBuka } from './Jendela'
import { hidupkan } from './SkimHidup'
import { jendelaPergi } from './pergi'
import { Ruang, useRuang, type Jendela } from './ruang'

const menu = [['/dashboard', 'Dashboard', 'rumah', 'Beranda'], ['/folder', 'My Folder', 'folder', 'Folder'], ['/kalender', 'Kalender', 'kalender', 'Kalender'], ['/skim', 'Skim AI', 'obrol', 'Skim AI']] as const

// Kerangka semua layar setelah masuk: menu samping (HP: menu bawah), jendela, dan kabar
export function Rangka({ children }: { children: ReactNode }) {
  const data = useData(), jalur = usePathname(), router = useRouter()
  const [kini, setKini] = useState(() => new Date())
  const [jendela, setJendela] = useState<{ no: number; isi: Jendela } | null>(null)
  const [pesan, setPesan] = useState<{ no: number; teks: string; batal?: () => void } | null>(null)
  const [tadi, setTadi] = useState(jalur)
  const [tuju, setTuju] = useState<string | null>(null)
  if (tadi !== jalur) { setTadi(jalur); setTuju(null); setJendela(null) } // tombol kembali browser juga nutup jendela

  const buka = useCallback((isi: Jendela | null) => {
    // pindah dari jendela ke jendela lain: tirai gelapnya jangan kedip
    document.body.classList.toggle('b-ganti', !!isi && !!document.querySelector('dialog[open]'))
    if (!isi) jendelaPergi()
    setJendela(j => isi && { no: (j?.no ?? 0) + 1, isi })
  }, [])
  const kabar = useCallback((teks: string, batal?: () => void) => setPesan(p => ({ no: (p?.no ?? 0) + 1, teks, batal })), [])
  usePenuh(useCallback(() => kabar(PENUH), [kabar]))
  useEffect(() => {
    if (!pesan) return
    const t = setTimeout(() => setPesan(null), 6000)
    return () => clearTimeout(t)
  }, [pesan])

  useEffect(() => { if (data === null) router.replace('/masuk') }, [data, router])
  useEffect(() => {
    const segar = () => setKini(new Date())
    const t = setInterval(segar, 30_000)
    document.addEventListener('visibilitychange', segar)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', segar) }
  }, [])
  // File bisa dilepas di mana aja. Di atas folder atau pertemuan = masuk ke situ, di dalam halamannya = masuk ke situ juga. Bentuknya "idMatkul" atau "idMatkul:pertemuan".
  const [seret, setSeret] = useState<string | null>(null)
  useEffect(() => {
    const milik = (e: DragEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>('[data-matkul]'), [, id, ke] = /^\/folder\/(?!contoh$)([^/]+)(?:\/(\d+))?$/.exec(jalur) ?? []
      return el ? [el.dataset.matkul, el.dataset.ke].filter(Boolean).join(':') : [id, ke].filter(Boolean).join(':')
    }
    // jendela pertemuan juga boleh dilepasin file. Jendela upload ngurus sendiri.
    const boleh = () => jalur !== '/jadwal' && !document.querySelector('dialog[open]:not([data-matkul])')
    const bukan = (e: DragEvent) => !e.dataTransfer?.types.includes('Files') || (e.target as Element).matches?.('input[type=file]')
    const atas = (e: DragEvent) => { if (bukan(e)) return; e.preventDefault(); if (boleh()) setSeret(milik(e)) }
    const keluar = (e: DragEvent) => { if (!e.relatedTarget) setSeret(null) }
    const lepas = (e: DragEvent) => {
      setSeret(null)
      if (bukan(e)) return
      e.preventDefault() // kalau nggak, browser malah ngebuka filenya
      const file = [...e.dataTransfer!.files]
      const [matkul, ke] = milik(e).split(':')
      if (file.length && boleh()) siapkan(file).then(file => buka({ jenis: 'upload', matkul: matkul || undefined, ke: ke ? Number(ke) : undefined, file }))
    }
    addEventListener('dragover', atas); addEventListener('dragleave', keluar); addEventListener('drop', lepas)
    return () => { removeEventListener('dragover', atas); removeEventListener('dragleave', keluar); removeEventListener('drop', lepas) }
  }, [jalur, buka])
  const siap = !!data, lalu = useRef(jalur)
  useLayoutEffect(() => {
    if (siap && !tenang()) geserHalaman(lalu.current, jalur)
    lalu.current = jalur
  }, [jalur, siap])
  useEffect(hidupkan, [])
  useEffect(nyalain, [])

  const ragu = !!data?.mulai && data.mulai !== data.yakinMulai && jalur !== '/jadwal' && masukPasLibur(data.mulai) && !!tawaran(kini)
  const nanya = ragu ? 'masuk' : data && jalur !== '/jadwal' && tanyaMasuk(data, kini) ? 'lagi'
    : data && jalur === '/dashboard' && !data.sambut && !data.kampus && !data.matkul.length && !data.arsip?.length ? 'sambut' : null
  useEffect(() => {
    if (!nanya) return
    const t = setTimeout(() => { if (!document.querySelector('dialog[open]')) buka({ jenis: nanya }) }, 500)
    return () => clearTimeout(t)
  }, [nanya, buka])

  const ruang = useMemo(() => data && { data, kini, buka, kabar }, [data, kini, buka, kabar])
  if (!ruang || !data) return <div className="app kotak-kotak" />

  const aktif = menu.findIndex(([ke]) => (tuju ?? jalur).startsWith(ke))
  // di Dashboard yang belum masuk sudah kelihatan di daftar matkul, jadi di sini gantian kelas besok
  const hariIni = kelasHari(data, kini), besok = kelasHari(data, tambah(kini, 1)), kurang = jalur === '/dashboard' ? [] : belumMasuk(data, kini)
  const lebih = (n: number, ke: string) => n > 0 && <Pindah href={ke} aria-label={`${n} lagi, lihat semua`}>+{n}</Pindah>
  const [seretKe, seretNo] = (seret ?? '').split(':'), tuju1 = data.matkul.find(m => m.id === seretKe)
  const polos = jalur === '/jadwal' // isi jadwal satu layar penuh, tanpa menu
  return (
    <Ruang value={ruang}>
      <div className={`app kotak-kotak${polos ? ' polos' : data.kecil ? ' ramping' : ''}`}>
        {!polos && <aside className="samping">
          <Pindah href="/" className="merek" aria-label="BrainSkim, ke halaman depan"><Logo /><span>BrainSkim</span></Pindah>
          <nav aria-label="Menu utama" style={{ '--i': aktif } as CSSProperties}>
            {aktif >= 0 && <i className="geser" />}
            {menu.map(([ke, nama, ikon, hp], i) => <Pindah key={ke} href={ke} aria-label={nama} aria-current={i === aktif ? 'page' : undefined} onClick={() => setTuju(ke === jalur ? null : ke)}><Ikon n={ikon} /><span className="lap-saja">{nama}</span><span className="hp-saja">{hp}</span></Pindah>)}
          </nav>
          <div className="kelas">
            <h2>Kelas hari ini{lebih(hariIni.length - 2, '/kalender')}</h2>
            {/* yang belum mulai didahulukan */}
            {hariIni.slice(Math.min(hariIni.filter(m => waktu(iso(kini), m.jam) <= kini).length, Math.max(hariIni.length - 2, 0))).slice(0, 2).map(m => {
              const lagi = (+waktu(iso(kini), m.jam) - +kini) / 36e5, lewat = usai(m, kini, kini)
              return <Pindah key={m.id} href={`/folder/${m.id}`} className={lewat ? 'hijau' : 'kuning'}><strong>{m.nama}</strong>{titik(m.jam)}{lewat ? ', selesai' : lagi <= 0 ? ', lagi jalan' : lagi < 1 ? ', sebentar lagi' : `, ${Math.round(lagi)} jam lagi`}</Pindah>
            })}
            {!hariIni.length && <p><strong>{data.matkul.length ? liburSemester(data, kini) ? 'Libur semester' : 'Nggak ada kelas' : 'Belum ada jadwal'}</strong>{data.matkul.length ? 'Bebas hari ini' : 'Isi dulu, yuk'}</p>}
            {kurang.length > 0
              ? <><h2>Belum masuk{lebih(kurang.length - 1, '/folder')}</h2><button className="merah" onClick={() => buka({ jenis: 'upload', matkul: kurang[0].m.id, ke: kurang[0].n })}><strong>{kurang[0].m.nama}</strong>Pertemuan {kurang[0].n}, upload</button></>
              : besok.length > 0 && <><h2>Besok{lebih(besok.length - 1, '/kalender')}</h2><Pindah href={`/folder/${besok[0].id}`}><strong>{besok[0].nama}</strong>{titik(besok[0].jam)}</Pindah></>}
          </div>
          <button className="kecilin" aria-pressed={!!data.kecil} aria-label="Kecilin menu" onClick={() => ubah(d => ({ kecil: !d.kecil }))}><Ikon n="kecil" /><span>Kecilin menu</span></button>
          <Pindah href="/profil" aria-label={`Profil ${data.nama}`} className={`profil${jalur === '/profil' ? ' kuning' : ''}`}><b>{data.nama[0].toUpperCase()}</b><span><strong>{data.nama}</strong>Lihat profil</span></Pindah>
        </aside>}
        <main>{children}</main>
        {jendela && <JendelaBuka key={jendela.no} isi={jendela.isi} />}
        {seret !== null && <div className="b-lepas"><p><Skim pose="senang" /><strong>Lepasin aja di sini!</strong><span>{tuju1 ? `Masuk ke ${tuju1.nama}${seretNo ? `, ${acaraKe(tuju1, Number(seretNo)) ?? `pertemuan ${seretNo}`}` : ''}` : 'Foldernya ditebak dari nama filenya'}</span></p></div>}
        <div className="kabar" role="status">{pesan && <p key={pesan.no}><span>{pesan.teks}</span>{pesan.batal && <button onClick={() => { pesan.batal!(); setPesan(null) }}>Batalin</button>}</p>}</div>
      </div>
    </Ruang>
  )
}

export function Kepala({ atas, judul, kembali, geser, children }: { atas: string; judul: string; kembali?: string; geser?: ReactNode; children?: ReactNode }) {
  const { data } = useRuang()
  return (
    <header className="kepala">
      {kembali && <Pindah href={kembali} className="kotak pencet" aria-label="Kembali"><Ikon n="kembali" /></Pindah>}
      <div className="papan"><small>{atas}</small><h1>{judul}</h1></div>
      {geser}
      {children && <div className="aksi">{children}</div>}
      <Pindah href="/profil" className="kotak pencet merah hp-saja" aria-label="Profil">{data.nama[0].toUpperCase()}</Pindah>
    </header>
  )
}
