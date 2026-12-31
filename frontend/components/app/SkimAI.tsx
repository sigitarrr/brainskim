'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react'
import { acaraKe, ubah, type Data, type Obrolan } from '@/lib/data'
import { BATAS } from '@/lib/gemini'
import { berkasSumber, bukaObrolan, jawab, muat, pilihSumber, stop, tanya, useAlir, useObrol } from '@/lib/obrol'
import { tenang } from '@/lib/lempar'
import { beda } from '@/lib/tanggal'
import { detik, idYoutube, linkVideo } from '@/lib/youtube'
import { Pindah } from '../Pindah'
import { Logo } from '../Skim'
import { Ikon } from './Ikon'
import { Kepala } from './Rangka'
import { useRuang } from './ruang'
import { Intip, SkimPencet } from './SkimHidup'
import { rapatkan, sampah } from './sampah'
import { terbang } from './terbang'

const satuPertemuan = (d: Data, s: string | null) => { const [id, ke] = s?.split(':') ?? [], m = ke && d.matkul.find(m => m.id === id); return m ? `${m.nama}, ${acaraKe(m, +ke) ?? `pertemuan ${ke}`}` : null }
const namaSumber = (d: Data, s: string | null) => s === null ? 'Tanpa materi' : s === 'semua' ? 'Semua materi' : satuPertemuan(d, s) ?? d.matkul.find(m => m.id === s)?.nama ?? 'Tanpa materi'

// Panel riwayat di laptop kebuka terus sampai ditutup sendiri, walau pindah menu dulu. Di HP riwayat itu halaman sendiri.
let panel = false
const hp = () => matchMedia('(max-width:700px),(max-width:1100px) and (orientation:portrait)').matches

export function SkimAI({ riwayat = false }: { riwayat?: boolean }) {
  const { data } = useRuang(), router = useRouter(), { aktif, sumber: pilihan, jalan } = useObrol()
  const o = data.obrolan?.find(x => x.id === aktif), asal = o ? o.matkul : pilihan
  const sumber = asal === 'semua' || satuPertemuan(data, asal) || data.matkul.some(m => m.id === asal) ? asal : null // foldernya bisa aja udah dihapus
  const [terbuka, setTerbuka] = useState(panel), [pernah, setPernah] = useState(false), lihat = riwayat || terbuka
  const aturPanel = (x: boolean) => { panel = x; setTerbuka(x); setPernah(true); if (!x && riwayat) router.push('/skim') }
  const keObrolan = (id: string | null) => { bukaObrolan(id); if (hp()) aturPanel(false) }
  const baru = () => keObrolan(null)
  const pilih = [
    { id: null, nama: 'Tanpa materi', ket: 'Tanya apa aja' },
    ...(satuPertemuan(data, sumber) ? [{ id: sumber, nama: namaSumber(data, sumber), ket: `${berkasSumber(data, sumber).length} file` }] : []),
    ...data.matkul.map(m => ({ id: m.id, nama: m.nama, ket: `${berkasSumber(data, m.id).length} file` })),
    ...(berkasSumber(data, 'semua').length ? [{ id: 'semua', nama: 'Semua materi', ket: `${berkasSumber(data, 'semua').length} file` }] : []),
  ]
  const bisa = (id: string | null) => id === null || berkasSumber(data, id).length > 0
  const saran = sumber === null
    ? ['Jelasin SWOT pakai contoh', 'Bikinin jadwal belajar seminggu', 'Kasih aku satu soal logika']
    : ['Rangkum materinya', 'Kasih aku satu soal', 'Bagian mana yang paling penting?']
  return <>
    <Kepala atas={riwayat ? 'Obrolanmu sama Skim' : sumber === null ? 'Tanya apa aja' : 'Jawab dari materimu'} judul={riwayat ? 'Riwayat' : 'Skim AI'} kembali={riwayat ? '/skim' : undefined}>
      {!riwayat && <button className={`tombol putih${terbuka ? ' b-nyala' : ''}`} aria-pressed={terbuka} onClick={() => aturPanel(!terbuka)}>Riwayat</button>}
      <button className="tombol putih" onClick={baru}>Chat baru</button>
    </Kepala>
    {!riwayat && <div className="atas-hp hp-saja">
      <select aria-label="Jawab dari" value={sumber ?? ''} disabled={!!jalan} onChange={e => pilihSumber(e.target.value || null)}>{pilih.map(p => <option key={p.id} value={p.id ?? ''} disabled={!bisa(p.id)}>{p.id === null ? p.nama : `Dari ${p.nama}`}</option>)}</select>
      <Pindah href="/skim/riwayat" className="tombol putih">Riwayat</Pindah>
    </div>}
    <div className={`skimku${lihat ? ' riwayatnya' : ''}${pernah ? ' b-tukar' : ''}`}>
      <Cakap o={o} sumber={sumber} saran={saran} />
      {lihat ? <Riwayat baru={baru} pilih={keObrolan} tutup={() => aturPanel(false)} /> : <div className="sisi">
        <section className="kartu kuning" data-k><h2>Jawab dari</h2><div className="opsi" role="radiogroup" aria-label="Jawab dari">{pilih.map(p => (
          <button key={p.id} role="radio" aria-checked={p.id === sumber} disabled={!!jalan || !bisa(p.id)} onClick={() => pilihSumber(p.id)}><strong>{p.nama}</strong><small>{p.ket}</small></button>
        ))}</div></section>
        <section className="kartu coba" data-k><h2>Coba tanya</h2>{saran.map(s => <button key={s} disabled={!!jalan} onClick={() => tanya(s)}>{s}</button>)}</section>
      </div>}
    </div>
  </>
}

let draf = '' // yang lagi diketik nggak hilang pas pindah menu
export function Cakap({ o, sumber, saran }: { o?: Obrolan; sumber: string | null; saran: string[] }) {
  const { data, kabar } = useRuang(), { jalan, galat } = useObrol()
  const [teks, setTeks] = useState(draf)
  useEffect(() => { draf = teks }, [teks])
  const daftar = useRef<HTMLDivElement>(null)
  const lagi = !!o && jalan?.id === o.id, salah = o && galat?.id === o.id ? galat.teks : null, banyak = o?.pesan.length ?? 0
  // buka obrolan atau kirim pesan: langsung ke bawah. Jawaban yang baru kelar nggak narik orang yang lagi baca di atas.
  const dibuka = useRef<string | null | undefined>(null), punyaku = o?.pesan.at(-1)?.dari === 'aku'
  useLayoutEffect(() => {
    const e = daftar.current!
    if (dibuka.current !== o?.id || punyaku) e.scrollTop = e.scrollHeight
    else if (e.scrollHeight - e.scrollTop - e.clientHeight < 160) e.scrollTo({ top: e.scrollHeight, behavior: tenang() ? 'auto' : 'smooth' })
    dibuka.current = o?.id
  }, [o?.id, banyak, salah, punyaku])
  // cuma pesan yang barusan dikirim yang terbang, bukan waktu buka obrolan lama
  const kotak = useRef<HTMLTextAreaElement>(null), tadi = useRef({ id: o?.id, banyak })
  useLayoutEffect(() => {
    const t = tadi.current
    tadi.current = { id: o?.id, banyak }
    if (!lagi || o.pesan.at(-1)?.dari !== 'aku' || !(t.id === o.id ? banyak === t.banyak + 1 : !t.id && banyak === 1)) return
    const e = daftar.current!, pesan = [...e.querySelectorAll<HTMLElement>('.aku')].at(-1)
    if (pesan) terbang(pesan, e, kotak.current!)
  }, [o, banyak, lagi])
  // kotak jawaban mulai dari ukuran kotak mikirnya, terus tumbuh bareng tulisannya
  const kotakMikir = useRef<DOMRect>(null), mulaiJawab = lagi && !!jalan.teks
  useLayoutEffect(() => {
    const e = daftar.current!, m = e.querySelector('.mikir'), r = kotakMikir.current
    kotakMikir.current = m?.getBoundingClientRect() ?? null
    const baru = !m && r && mulaiJawab && !tenang() ? [...e.querySelectorAll<HTMLElement>('.dia')].at(-1) : null
    if (!baru) return
    Object.assign(baru.style, { minWidth: r!.width + 'px', minHeight: r!.height + 'px' })
    baru.querySelector(':scope>div')?.animate([{ opacity: 0 }, { opacity: 1 }], 200)
  }, [lagi, mulaiJawab])
  function kirim(e?: FormEvent) {
    e?.preventDefault()
    if (jalan && !lagi) return kabar('Skim masih jawab obrolan yang lain. Tunggu bentar ya.')
    if (tanya(teks)) setTeks('')
  }
  const dipakai = berkasSumber(data, sumber), kirimnya = muat(dipakai).length
  // menit di jawaban cuma bisa dipencet kalau jelas dari video yang mana
  const video = [...new Set([...muat(dipakai).flatMap(b => b.yt ?? []), ...o?.pesan.flatMap(p => p.dari === 'aku' ? idYoutube(p.teks) : []) ?? []])], satu = video.length === 1 ? video[0] : undefined
  return (
    <section className="kartu cakap" data-k>
      <div className="percakapan" ref={daftar} tabIndex={0} aria-label="Percakapan" aria-live="polite" aria-busy={lagi}>
        {!o && <div className="sapa"><SkimPencet pose="senang" /><h2>Mau tanya apa, {data.nama}?</h2>
          <p>{sumber === null ? 'Boleh soal apa aja, nggak harus dari materimu. Tempel link YouTube juga bisa.' : `Skim baca ${kirimnya < dipakai.length ? `${kirimnya} dari ${dipakai.length}` : dipakai.length} file dari ${namaSumber(data, sumber)} dulu, baru jawab.`}</p>
          <div className="hp-saja">{saran.map(s => <button key={s} onClick={() => tanya(s)}>{s}</button>)}</div>
        </div>}
        {o?.pesan.map((p, i) => p.dari === 'aku'
          ? <p key={i} className="aku">{p.teks}</p>
          : <Jawaban key={i} teks={p.teks} video={satu}>{p.file && <small>Dibaca: {p.file.slice(0, 3).join(', ')}{p.file.length > 3 && ` dan ${p.file.length - 3} lagi`}{!!p.lewat && `. ${p.lewat} file nggak ikut karena kebanyakan`}</small>}</Jawaban>)}
        {lagi && (jalan.teks ? <Mengalir video={satu} daftar={daftar} /> : <Mikir baca={!!dipakai.length || !!video.length} />)}
        {salah && <p className="salah" role="alert">{salah}{o!.pesan.at(-1)!.dari === 'aku' && <button onClick={() => jawab(o!.id)}>Coba lagi</button>}</p>}
      </div>
      <form className="tulis" onSubmit={kirim}>
        {!o && <Intip />}
        <textarea ref={kotak} rows={1} value={teks} maxLength={BATAS.teks} onChange={e => setTeks(e.target.value)} aria-label="Pertanyaanmu" placeholder={o ? 'Tulis pertanyaan lain' : 'Tulis pertanyaanmu'}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); kirim() } }} />
        {lagi ? <button type="button" aria-label="Berhenti" onClick={stop}><Ikon n="henti" /></button> : <button disabled={!teks.trim()}>Kirim</button>}
      </form>
      <p className="catatan-ai">Skim bisa salah. <span>Obrolan dan materi yang kamu pilih dikirim ke Google, jadi tutup dulu nama dan NIM-mu.</span></p>
    </section>
  )
}

// Jawaban yang lagi keluar. Layarnya ikut turun pelan, kecuali orangnya gulung ke atas. Balik ke bawah = ikut lagi.
function Mengalir({ video, daftar }: { video?: string; daftar: RefObject<HTMLDivElement | null> }) {
  const teks = useAlir()
  useEffect(() => {
    let ikut = true, lalu = daftar.current!.scrollTop, id = requestAnimationFrame(function turun() {
      const e = daftar.current
      if (!e) return
      const sisa = e.scrollHeight - e.clientHeight - e.scrollTop
      if (e.scrollTop < lalu - 2) ikut = false
      else if (sisa < 40) ikut = true
      if (ikut && sisa > 0) e.scrollTop += Math.ceil(sisa * .2)
      lalu = e.scrollTop
      id = requestAnimationFrame(turun)
    })
    return () => cancelAnimationFrame(id)
  }, [daftar])
  return <Jawaban teks={teks} video={video} />
}

// Nunggu jawaban: bentuknya sama persis kayak jawabannya nanti, isinya garis yang distabilo sendiri. Keterangannya cuma buat pembaca layar.
function Mikir({ baca }: { baca: boolean }) {
  return <div className="dia mikir" role="img" aria-label={baca ? 'Skim lagi baca bahannya' : 'Skim lagi mikir'}>
    <svg viewBox="0 0 150 46" fill="none">{[['M0 8H128', '#FFD83D'], ['M0 23H150', '#3EDC97'], ['M0 38H84', '#FF5C5C']].map(([d, w]) => <g key={d}><path d={d} stroke="#DDD6C3" strokeWidth="4" /><path className="b-coret" d={d} pathLength={1} stroke={w} strokeWidth="11" /></g>)}</svg>
    <span className="si-skim"><Logo /></span>
  </div>
}

// Tulisan Skim jadi elemen biasa, nggak pernah lewat HTML mentah
const tebal = (t: string, video?: string): ReactNode[] => t.split(video ? /(\*\*[^*]+\*\*|`[^`]+`|\[(?:\d{1,2}:)?\d{1,2}:\d{2}\])/ : /(\*\*[^*]+\*\*|`[^`]+`)/).map((x, i) => i % 2 ? x[0] === '[' ? <a key={i} className="b-menit" href={linkVideo(video!, detik(x.slice(1, -1)))} target="_blank" rel="noopener noreferrer" title="Tonton bagian ini">{x.slice(1, -1)}</a> : x[0] === '`' ? <code key={i}>{x.slice(1, -1)}</code> : <b key={i}>{x.slice(2, -2)}</b> : x)
export function Tulisan({ teks, video }: { teks: string; video?: string }) {
  return teks.split(/```[^\n]*\n?/).map((bagian, i) => {
    if (i % 2) return <pre key={i}>{bagian.trimEnd()}</pre>
    const isi: ReactNode[] = []
    let daftar: { urut: boolean; mulai: number; li: string[] } | null = null
    const tutup = () => {
      if (!daftar) return
      const li = daftar.li.map((x, k) => <li key={k}>{tebal(x, video)}</li>)
      isi.push(daftar.urut ? <ol key={isi.length} start={daftar.mulai}>{li}</ol> : <ul key={isi.length}>{li}</ul>)
      daftar = null
    }
    for (const b of bagian.split('\n').map(x => x.trim())) {
      const li = b.match(/^(?:[-*•]|(\d+)[.)])\s+(.*)/)
      if (li) {
        if (!daftar || daftar.urut !== !!li[1]) { tutup(); daftar = { urut: !!li[1], mulai: Number(li[1] ?? 1), li: [] } }
        daftar.li.push(li[2])
        continue
      }
      if (!b) continue
      tutup()
      const judul = b.match(/^#{1,6}\s+(.*)/)
      isi.push(judul ? <h3 key={isi.length}>{tebal(judul[1], video)}</h3> : /^\**Sumber:/.test(b) ? <small key={isi.length}>{b.replaceAll('**', '')}</small> : <p key={isi.length}>{tebal(b, video)}</p>)
    }
    tutup()
    return <div key={i}>{isi}</div>
  })
}
// soal latihan dipisah jadi kotak hijau sendiri
function Jawaban({ teks, video, children }: { teks: string; video?: string; children?: ReactNode }) {
  const bagian = teks.split(/\n(?=\**Soal(?: \d+)?:)/).filter(x => x.trim())
  return bagian.map((b, i) => <div key={i} className={`dia${/^\**Soal(?: \d+)?:/.test(b.trim()) ? ' hijau' : ''}`}><Tulisan teks={b} video={video} />{i === bagian.length - 1 && children}{!i && <span className="si-skim" aria-hidden="true"><Logo /></span>}</div>)
}

function Riwayat({ baru, pilih, tutup }: { baru: () => void; pilih: (id: string) => void; tutup: () => void }) {
  const { data, kini, kabar } = useRuang(), { aktif, jalan } = useObrol(), daftar = useRef<HTMLDivElement>(null)
  const [cari, setCari] = useState(''), [dari, setDari] = useState('')
  const q = cari.trim().toLowerCase(), semua = data.obrolan ?? []
  const cocok = semua.filter(o => (!dari || (dari === 'tanpa' ? o.matkul === null : o.matkul?.split(':')[0] === dari)) && (!q || o.pesan.some(p => p.teks.toLowerCase().includes(q)))).toSorted((a, b) => b.kapan.localeCompare(a.kapan))
  const umur = (o: Obrolan) => beda(kini, new Date(o.kapan))
  const kelompok = [['Hari ini', cocok.filter(o => umur(o) <= 0)], ['Minggu ini', cocok.filter(o => umur(o) > 0 && umur(o) < 7)], ['Lebih lama', cocok.filter(o => umur(o) >= 7)]] as const
  function hapus(o: Obrolan, baris: HTMLElement) {
    sampah(baris)
    rapatkan(daftar.current)
    if (jalan?.id === o.id) stop()
    ubah(d => ({ obrolan: d.obrolan?.filter(x => x.id !== o.id) }))
    kabar('Obrolannya dihapus.', () => ubah(d => ({ obrolan: [...d.obrolan ?? [], o] })))
  }
  return (
    <section className="kartu riwayat" data-k>
      <div className="judul lap-saja"><h2>Riwayat</h2><button className="kotak kecilan" aria-label="Tutup riwayat" title="Tutup riwayat" onClick={tutup}><Ikon n="silang" /></button></div>
      <input type="search" value={cari} onChange={e => setCari(e.target.value)} placeholder="Cari obrolan" aria-label="Cari obrolan" />
      <div className="saringan"><select aria-label="Pilih matkul" value={dari} onChange={e => setDari(e.target.value)}><option value="">Semua obrolan</option><option value="tanpa">Tanpa materi</option>{data.matkul.map(m => <option key={m.id} value={m.id}>{m.nama}</option>)}{semua.some(o => o.matkul === 'semua') && <option value="semua">Semua materi</option>}</select><button className="tombol putih hijau hp-saja" onClick={baru}>Chat baru</button></div>
      <div className="lama" ref={daftar}>
        {kelompok.map(([nama, isi]) => isi.length > 0 && <div key={nama}><h3>{nama}</h3><ul>{isi.map(o => <li key={o.id}>
          <button className={o.id === aktif ? 'kuning' : ''} onClick={() => pilih(o.id)}><strong>{o.judul}</strong>{namaSumber(data, o.matkul)}</button>
          <button className="buang" aria-label={`Hapus obrolan ${o.judul}`} onClick={e => hapus(o, e.currentTarget.previousElementSibling as HTMLElement)}><Ikon n="hapus" /></button>
        </li>)}</ul></div>)}
        {!cocok.length && <p className="hampa">{semua.length ? 'Nggak ada yang cocok. Coba kata lain.' : 'Belum ada obrolan. Semua yang kamu tanya ke Skim nanti kesimpan di sini.'}</p>}
      </div>
    </section>
  )
}
