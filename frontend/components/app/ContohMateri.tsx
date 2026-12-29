'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { kartu, obrolan, peta, rangkuman, slide, soal } from '@/lib/contoh'
import { CONTOH } from '@/lib/data'
import type { Asal } from '@/lib/materi'
import { Skim } from '../Skim'
import { Ikon } from './Ikon'
import { MateriTab, type IsiTab } from './MateriTab'
import { useRuang } from './ruang'

const di = (hal: number): Asal => ({ file: 0, hal: String(hal) })
const isi: IsiTab = {
  bagian: rangkuman.map(({ hal, poin, ...r }) => ({ ...r, asal: di(hal), poin: poin.map(([tanda, judul, isi, h]) => ({ tanda, judul, isi, asal: di(h) })) })),
  kartu: kartu.map(([tanya, jawab, h]) => ({ tanya, jawab, asal: di(h) })),
  pusat: 'SWOT',
  peta: peta.map(([tanda, nama, x]) => ({ tanda, nama, isi: x.map(([teks, h]) => ({ teks, asal: di(h) })) })),
  soal: soal.map(({ hal, ...s }) => ({ ...s, asal: di(hal) })),
}

export function ContohMateri() {
  const { data } = useRuang(), b = data.berkas.find(x => x.id === CONTOH), m = data.matkul.find(x => x.id === b?.matkul)
  return <MateriTab atas={b && m ? `${m.nama}${b.ke ? `, pertemuan ${b.ke}` : ''}` : 'Contoh'} judul="Analisis SWOT" kembali={m ? `/folder/${m.id}` : '/folder'} isi={isi}
    tanya={{ isi: hal => <Tanya hal={hal} />, samping: <><h3>Jawab dari</h3><p className="kuning">Analisis SWOT, 12 halaman</p></> }}
    berkas={{
      isi: (a, pilih) => { const hal = Number(a?.hal ?? 1); return <div className="b-file"><div className={`b-slide ${['kuning', 'krem', 'hijau'][(hal - 1) % 3]}`} key={hal}><h2>{slide[hal - 1][0]}</h2><ul>{slide[hal - 1][1].map(x => <li key={x}>{x}</li>)}</ul></div>
        <div className="b-dua"><button className="kotak pencet" aria-label="Halaman sebelumnya" disabled={hal === 1} onClick={() => pilih(di(hal - 1))}><Ikon n="kiri" /></button><strong>{hal} dari {slide.length}</strong><button className="kotak pencet" aria-label="Halaman berikutnya" disabled={hal === slide.length} onClick={() => pilih(di(hal + 1))}><Ikon n="kanan" /></button></div></div> },
      samping: (a, pilih) => <><h3>Halaman</h3><div className="b-nomor">{slide.map(([j], i) => <button key={i} title={j} aria-label={`Halaman ${i + 1}, ${j}`} aria-current={i + 1 === Number(a?.hal ?? 1) || undefined} onClick={() => pilih(di(i + 1))}>{i + 1}</button>)}</div></>,
    }} />
}

function Tanya({ hal }: { hal: (a: Asal) => ReactNode }) {
  const [chat, setChat] = useState([0]), el = useRef<HTMLDivElement>(null)
  useEffect(() => { el.current!.scrollTop = el.current!.scrollHeight }, [chat.length])
  return <><div className="b-chat" ref={el} tabIndex={0} aria-label="Isi obrolan" aria-live="polite">{chat.map((c, i) => <div key={i}><p className="b-aku">{obrolan[c][0]}</p><div className="b-dia"><Skim pose="diam" /><p>{obrolan[c][1]} {hal(di(obrolan[c][2]))}</p></div></div>)}</div>
    <div className="b-usul">{obrolan.map(([t], i) => !chat.includes(i) && <button key={t} onClick={() => setChat([...chat, i])}>{t}</button>)}{chat.length === obrolan.length && <button onClick={() => setChat([0])}>Ulang obrolannya</button>}</div>
    <small className="b-ket">Ini contoh, jawabannya udah disiapin. Tanya bebas ada di menu Skim AI.</small></>
}
