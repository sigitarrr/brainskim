'use client'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { Tanda } from '@/lib/contoh'
import { tenang } from '@/lib/lempar'
import type { Asal, Isi } from '@/lib/materi'
import type { Pose } from '@/lib/maskot'
import { Skim } from '../Skim'
import { Ikon } from './Ikon'
import { Penanda } from './Penanda'
import { Kepala } from './Rangka'
import { mendarat, SkimPencet } from './SkimHidup'

const TAB = ['Rangkuman', 'Flashcard', 'Mindmap', 'Latihan ujian', 'Tanya Skim', 'File asli'] as const
const WARNA = { kuat: 'hijau', lemah: 'merah', peluang: 'kuning', ancaman: 'krem' }
const KATA = ['Yang kuning itu intinya. Baca itu dulu, sisanya nyusul.', 'Pencet halamannya buat lihat asalnya.', 'Coba jelasin ulang pakai kata-katamu sendiri.', 'Habis ini coba flashcard-nya.']
const urutan = ['kuning', 'hijau', 'merah', 'krem']
const logo: Record<Tanda, ReactNode> = {
  kuat: <path d="M34 15 39.500 27.500 53 29 43 38 46 51.500 34 44.500 22 51.500 25 38 15 29 28.500 27.500Z" fill="#fff" />,
  lemah: <><rect x="15" y="25" width="34" height="20" rx="5" fill="#fff" /><path d="M54 31V39M22 32V38" /></>,
  peluang: <><path d="M22 51V17H46V51" fill="#fff" /><path d="M16 51H52M40 34V36" /></>,
  ancaman: <path d="M37 14 21 38H33L30 54 47 29H35Z" fill="#FFD83D" />,
}
const Bulat = ({ tanda }: { tanda: Tanda | number }) => typeof tanda === 'number'
  ? <b className={`b-bulat ${urutan[tanda - 1]}`}>{tanda}</b>
  : <span className={`b-bulat ${WARNA[tanda]}`}><svg viewBox="8 8 52 52" fill="none" stroke="#111" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{logo[tanda]}</svg></span>

// Enam cara belajar dari satu materi. Dipakai materi contoh dan materi asli, bedanya cuma isi tab Tanya Skim dan File asli.
type Bagian = Isi['bagian'][number]
export type IsiTab = Omit<Isi, 'bagian' | 'peta'> & {
  bagian: (Omit<Bagian, 'poin'> & { kata?: string; poin: (Bagian['poin'][number] & { tanda?: Tanda | number })[] })[]
  peta: (Isi['peta'][number] & { tanda?: Tanda })[]
}
type Rujuk = (a: Asal) => ReactNode
export function MateriTab({ atas, judul, kembali, isi, info, rujuk, tanya, berkas }: {
  atas: string; judul: string; kembali: string; isi: IsiTab; info?: ReactNode
  rujuk?: (a: Asal) => ReactNode // undefined = pakai tombol halaman biasa
  tanya: { isi: (hal: Rujuk) => ReactNode; samping: ReactNode }
  berkas: { isi: (a: Asal | null, pilih: (a: Asal) => void) => ReactNode; samping: (a: Asal | null, pilih: (a: Asal) => void) => ReactNode }
}) {
  const { bagian: rangkuman, kartu, peta, soal } = isi
  const [tab, setTab] = useState(0)
  const [bagian, setBagian] = useState(0)
  const [asal, setAsal] = useState<Asal | null>(null)
  // flashcard: kartu paling depan yang lagi dibuka, "belum hafal" pindah ke belakang
  const [antre, setAntre] = useState(() => kartu.map((_, i) => i)), [ulang, setUlang] = useState<number[]>([]), [balik, setBalik] = useState(false)
  const [tutup, setTutup] = useState<number[]>([])
  const [ke, setKe] = useState(0), [jawab, setJawab] = useState<(number | null)[]>(() => soal.map(() => null))

  // ganti pilihan: isi lama digeser keluar bareng isi baru masuk. Yang lama udah dicopot React, jadi yang digeser salinannya.
  const kotak = useRef<HTMLElement>(null), lama = useRef<{ el: HTMLElement; gulir: number; sumbu: 'x' | 'y'; arah: number } | null>(null)
  const salin = (sumbu: 'x' | 'y', arah: number) => {
    const k = kotak.current!, el = k.cloneNode(true) as HTMLElement
    el.querySelectorAll('.b-lama').forEach(x => x.remove())
    el.removeAttribute('data-k')
    el.classList.remove('b-gerak')
    el.classList.add('b-lama')
    el.inert = true
    lama.current = { el, gulir: k.scrollTop, sumbu, arah }
  }
  const keTab = (i: number) => { if (i !== tab) { salin('x', Math.sign(i - tab)); setTab(i) } }
  const keBagian = (i: number) => { if (i !== bagian) { salin('y', Math.sign(i - bagian)); setBagian(i) } }
  useLayoutEffect(() => {
    const k = kotak.current!, l = lama.current
    lama.current = null
    if (!l) return
    k.querySelectorAll(':scope>.b-lama').forEach(x => x.remove())
    k.scrollTop = 0
    if (tenang()) return
    const jauh = (l.sumbu === 'x' ? k.clientWidth : k.clientHeight) * l.arah, di = (n: number) => l.sumbu === 'x' ? `${n}px 0` : `0 ${n}px`
    const cara = { duration: 340, easing: 'cubic-bezier(.3,.7,.2,1)' }
    for (const x of k.children) x.animate([{ translate: di(jauh) }, { translate: '0 0' }], cara)
    k.classList.add('b-gerak')
    k.append(l.el)
    l.el.scrollTop = l.gulir
    l.el.animate([{ translate: '0 0' }, { translate: di(-jauh) }], { ...cara, fill: 'forwards' }).onfinish = () => { l.el.remove(); if (!k.querySelector(':scope>.b-lama')) k.classList.remove('b-gerak') }
  }, [tab, bagian])

  const lihat = (a: Asal) => { setAsal(a); keTab(5) }
  // di HP tabnya bisa digeser, jadi yang aktif selalu dibawa ke tengah
  const baris = useRef<HTMLElement>(null)
  useEffect(() => { baris.current!.querySelector('[aria-current]')!.scrollIntoView({ inline: 'center', block: 'nearest', behavior: tenang() ? 'auto' : 'smooth' }) }, [tab])
  const keHal: Rujuk = a => rujuk?.(a) ?? (a.hal && <button className="b-hal" aria-label={`Buka halaman ${a.hal}`} onClick={() => lihat(a)}>hal. {a.hal}</button>)
  const r = rangkuman[bagian], depan = antre[0], hafal = kartu.length - antre.length
  const benar = jawab.filter((j, i) => j === soal[i].benar).length, selesai = ke === soal.length
  function nilai(tahu: boolean) {
    setBalik(false)
    setAntre(tahu ? antre.slice(1) : [...antre.slice(1), depan])
    setUlang(tahu ? ulang.filter(x => x !== depan) : [...new Set([...ulang, depan])])
  }
  const mulaiKartu = () => { setAntre(kartu.map((_, i) => i)); setUlang([]); setBalik(false) }
  const mulaiSoal = () => { setKe(0); setJawab(soal.map(() => null)) }

  const pilih = jawab[ke]
  const [pose, kata]: [Pose, string] = [
    ['baca', r.kata ?? KATA[bagian % KATA.length]] as [Pose, string],
    [antre.length ? 'nandain' : 'senang', antre.length ? balik ? 'Jujur ya, hafal atau belum?' : 'Tebak dulu di kepala, baru dibalik.' : 'Hafal semua! Besok ulang sekali lagi ya.'] as [Pose, string],
    ['nandain', tutup.length ? 'Sebutin dulu isinya, baru dibuka.' : 'Tutup satu cabang, terus coba ingat isinya.'] as [Pose, string],
    selesai ? [benar === soal.length ? 'senang' : 'baca', benar === soal.length ? 'Sempurna!' : 'Buka halaman yang salah, terus coba lagi.'] as [Pose, string]
      : [pilih == null ? 'diam' : pilih === soal[ke].benar ? 'senang' : 'panik', pilih == null ? 'Santai, nggak ada waktunya.' : pilih === soal[ke].benar ? 'Nah, itu dia!' : 'Nggak apa-apa, baca alasannya.'] as [Pose, string],
    ['senang', 'Tanya aja, aku jawab dari materimu.'] as [Pose, string],
    ['baca', 'Ini file aslinya, nggak aku ubah.'] as [Pose, string],
  ][tab]

  return <>
    <Kepala atas={atas} judul={judul} kembali={kembali} />
    <div className="b-materi">
      <nav ref={baris} className="b-tab" aria-label="Cara belajar" data-k><Penanda di={tab} />{TAB.map((t, i) => <button key={t} aria-current={i === tab ? 'page' : undefined} onClick={() => keTab(i)}>{t}</button>)}</nav>

      <section ref={kotak} className={`kartu b-isi b-isi${tab}`} data-k key={tab} aria-label={TAB[tab]}>
        {tab === 0 && <div className="b-rangkum" key={bagian}>{info}<h2>{r.judul}</h2>
          <Inti awal={r.awal} inti={r.inti}>{keHal(r.asal)}</Inti>
          <ul className="b-poin">{r.poin.map((p, i) => <li key={i}><Bulat tanda={p.tanda ?? i + 1} /><div><h3>{p.judul}</h3><p>{p.isi} {keHal(p.asal)}</p></div></li>)}</ul></div>}

        {tab === 1 && (antre.length ? <>
          <div className="b-meter" role="img" aria-label={`${hafal} dari ${kartu.length} hafal`}><i style={{ width: `${hafal / kartu.length * 100}%` }} /></div>
          <button key={`${depan}-${antre.length}-${ulang.length}`} className={`b-flash${balik ? ' b-balik' : ''}`} onClick={() => setBalik(!balik)}>
            <span className={urutan[depan % 4]} aria-hidden={balik}><strong>{kartu[depan].tanya}</strong><small>Pencet buat lihat jawabannya</small></span>
            <span aria-hidden={!balik}><strong>{kartu[depan].jawab}</strong>{kartu[depan].asal.hal && <small>Dari {kartu[depan].asal.hal.includes(':') ? 'menit' : 'halaman'} {kartu[depan].asal.hal}</small>}</span>
          </button>
          <div className="b-dua">{balik ? <><button className="tombol merah" onClick={() => nilai(false)}>Belum hafal</button><button className="tombol hijau" onClick={() => nilai(true)}>Udah hafal</button></> : <button className="tombol" onClick={() => setBalik(true)}>Balik kartunya</button>}</div>
        </> : <div className="b-beres"><SkimPencet pose="senang" /><h2>{kartu.length} kartu, hafal semua!</h2><button className="tombol" onClick={mulaiKartu}>Ulang dari awal</button></div>)}

        {tab === 2 && <div className="b-peta">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={['M50 50C36 50 42 25 24 25', 'M50 50C64 50 58 25 76 25', 'M50 50C36 50 42 75 24 75', 'M50 50C64 50 58 75 76 75'].slice(0, peta.length).join('')} vectorEffect="non-scaling-stroke" /></svg>
          <b className={isi.pusat.length > 6 ? 'b-panjang' : ''}>{isi.pusat}</b>
          {peta.map(({ tanda, nama, isi }, i) => { const ada = !tutup.includes(i); return <div key={i} className={tanda ? WARNA[tanda] : urutan[i]}>
            <button aria-expanded={ada} onClick={() => setTutup(ada ? [...tutup, i] : tutup.filter(x => x !== i))}><Bulat tanda={tanda ?? i + 1} />{nama}<Ikon n={ada ? 'tutup' : 'tambah'} /></button>
            {ada && <ul>{isi.map((x, k) => <li key={k}>{x.teks} {keHal(x.asal)}</li>)}</ul>}</div> })}
        </div>}

        {tab === 3 && (selesai ? <div className="b-beres"><SkimPencet pose={benar === soal.length ? 'senang' : 'baca'} /><h2>{benar} dari {soal.length} benar</h2>
            {benar < soal.length && <ul>{soal.map((s, i) => jawab[i] !== s.benar && <li key={i}>{s.tanya} {keHal(s.asal)}</li>)}</ul>}
            <button className="tombol" onClick={mulaiSoal}>Coba lagi</button></div>
          : <div className="b-soal" key={ke}><p>Soal {ke + 1} dari {soal.length}</p><h2>{soal[ke].tanya}</h2>
            <ul>{soal[ke].pilihan.map((p, i) => <li key={p}><button disabled={pilih !== null} className={pilih === null ? '' : i === soal[ke].benar ? 'hijau' : i === pilih ? 'merah' : 'b-redup'} onClick={() => setJawab(jawab.with(ke, i))}><b>{'ABCD'[i]}</b>{p}</button></li>)}</ul>
            <div className="b-sebab" aria-live="polite">{pilih !== null && <><p><strong>{pilih === soal[ke].benar ? 'Benar!' : `Jawabannya ${'ABCD'[soal[ke].benar]}.`}</strong> {soal[ke].sebab} {keHal(soal[ke].asal)}</p><button className="tombol" onClick={() => setKe(jawab.includes(null) ? Math.max(jawab.indexOf(null, ke), 0) || jawab.indexOf(null) : soal.length)}>{jawab.includes(null) ? 'Soal berikutnya' : 'Lihat hasil'}</button></>}</div></div>)}

        {tab === 4 && tanya.isi(keHal)}

        {tab === 5 && berkas.isi(asal, setAsal)}
      </section>

      <aside className="b-kanan">
        <p className="b-balon" aria-live="polite" data-k>{kata}</p>
        <div className="b-tokoh"><SkimPencet pose={pose} /></div>
        <div className="kartu b-daftar" data-k>
          {/* daftar nama cuma muat empat, lebih dari itu pakai nomor biar Skim nggak kegencet */}
          {tab === 0 && (rangkuman.length > 4
            ? <><h3>{r.nama}</h3><div className="b-nomor">{rangkuman.map((x, i) => <button key={i} aria-label={`Bagian ${i + 1}: ${x.nama}`} title={x.nama} aria-current={i === bagian || undefined} onClick={() => keBagian(i)}>{i + 1}</button>)}</div>{bagian < rangkuman.length - 1 && <button className="tombol" onClick={() => keBagian(bagian + 1)}>Bagian berikutnya</button>}</>
            : <><Penanda di={bagian} />{rangkuman.map((x, i) => <button key={i} aria-current={i === bagian || undefined} onClick={() => keBagian(i)}>{x.nama}</button>)}</>)}
          {tab === 0 && (rangkuman.length < 5 || bagian === rangkuman.length - 1) && <button className="tombol" onClick={() => keTab(3)}>Mulai latihan ujian</button>}
          {tab === 1 && <><p className="hijau"><b>{hafal}</b>Udah hafal</p><p className="merah"><b>{ulang.length}</b>Perlu diulang</p><p><b>{antre.length - ulang.length}</b>Belum dibuka</p></>}
          {tab === 2 && <button className="tombol" onClick={() => setTutup(tutup.length ? [] : peta.map((_, i) => i))}>{tutup.length ? 'Buka semua' : 'Tutup semua'}</button>}
          {tab === 3 && <><h3>{benar} benar</h3><div className="b-nomor b-lima">{soal.map((s, i) => <button key={i} aria-label={`Soal ${i + 1}`} aria-current={i === ke || undefined} className={jawab[i] === null ? '' : jawab[i] === s.benar ? 'hijau' : 'merah'} onClick={() => setKe(i)}>{i + 1}</button>)}</div></>}
          {tab === 4 && tanya.samping}
          {tab === 5 && berkas.samping(asal, setAsal)}
        </div>
      </aside>
    </div>
  </>
}

// Skim yang berdiri di kanan terbang nyetabiloin kalimat intinya baris demi baris. Kuningnya ikut maju pas di ujung stabilonya, habis itu dia balik ke tempatnya.
function Inti({ awal, inti, children }: { awal: string; inti: string; children: ReactNode }) {
  const tanda = useRef<HTMLElement>(null), terbang = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const m = tanda.current!, t = terbang.current!
    if (tenang()) return
    // nunggu isinya selesai digeser (340 ms). Kuningnya dikosongin dari awal biar nggak kedip penuh, hilang, terus muncul lagi.
    const tunggu = 420, pergi = 520, pulang = 600
    const lebar = () => [...m.getClientRects()].reduce((a, b) => a + b.width, 0), lama = Math.max(900, lebar() * 1.05)
    const gerak = [m.animate([{ backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%' }], { duration: lama, delay: tunggu + pergi, fill: 'backwards' })]
    const stop = () => gerak.forEach(g => g.cancel()) // posisinya dihitung sekali, jadi digulir atau diubah ukurannya = selesai
    const mulai = setTimeout(() => {
      addEventListener('resize', stop); addEventListener('scroll', stop, true)
      const baris = [...m.getClientRects()], total = lebar() // diukur ulang, barisnya bisa geser waktu font kebaca
      if (!t.offsetWidth) return // HP: cukup garisnya, layarnya kekecilan buat Skim terbang
      // diputar 205 derajat biar ujung stabilonya di bawah, terus digeser supaya ujung itu pas di garis
      const w = t.offsetWidth, h = t.offsetHeight, s = 205 * Math.PI / 180, ox = h * .46 * Math.sin(s), oy = -h * .46 * Math.cos(s)
      const di = (x: number, y: number) => `translate(${x - w / 2 - ox}px,${y - h / 2 - oy}px) rotate(205deg) scale(1)`
      // yang berangkat Skim yang lagi berdiri di kanan, jadi mulai dan pulangnya pas di tempat dia
      const diam = document.querySelector('.b-tokoh .sentuh')!, d = diam.getBoundingClientRect()
      const rumah = (putar: number) => `translate(${d.left + (d.width - w) / 2}px,${d.top + (d.height - h) / 2}px) rotate(${putar}deg) scale(${d.height / h})`
      let jalan = 0
      const kf = baris.flatMap(b => { const y = b.top + b.height * .6, a = jalan / total; jalan += b.width; return [{ transform: di(b.left, y), offset: a }, { transform: di(b.right, y), offset: Math.min(jalan / total, 1) }] })
      const [a, z] = [kf[0].transform, kf.at(-1)!.transform], tampak = { visibility: 'visible' }
      const balik = t.animate([{ transform: z, ...tampak }, { transform: rumah(360), ...tampak }], { duration: pulang, delay: pergi + lama, easing: 'cubic-bezier(.4,0,.3,1)' })
      gerak.push(balik, diam.animate([{ visibility: 'hidden' }, { visibility: 'hidden' }], pergi + lama + pulang),
        t.animate([{ transform: rumah(0), ...tampak }, { transform: a, ...tampak }], { duration: pergi, easing: 'cubic-bezier(.5,-.2,.3,1)' }),
        t.animate(kf.map(k => ({ ...k, ...tampak })), { duration: lama, delay: pergi }))
      balik.onfinish = () => mendarat(diam.querySelector('svg')!)
    }, tunggu)
    return () => { clearTimeout(mulai); stop(); removeEventListener('resize', stop); removeEventListener('scroll', stop, true) }
  }, [])
  return <><p className="b-inti">{awal.trim()} <mark ref={tanda}>{inti}</mark> {children}</p><div className="b-terbang" ref={terbang}><Skim pose="nandain" /></div></>
}
