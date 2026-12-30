'use client'
import { useState } from 'react'
import { batas, belum, kelasHari, singkat, acaraKe, usai, warnaAntre, type Matkul } from '@/lib/data'
import { beda, hariKe, iso, jadwalKe, lengkap, libur, liburSemester, masukLagi, minggu, pendek, tambah, titik, waktu } from '@/lib/tanggal'
import { Pindah } from '../Pindah'
import { DaftarTugas, type Ujian } from './Dashboard'
import { Ikon } from './Ikon'
import { useGeserBulan } from './geserBulan'
import { Kepala } from './Rangka'
import { useRuang } from './ruang'
import { Intip } from './SkimHidup'

export function Kalender() {
  const { data, kini, buka } = useRuang()
  const [bulan, setBulan] = useState(() => new Date(kini.getFullYear(), kini.getMonth(), 1))
  const [pilih, setPilih] = useState<string | null>(null)
  const [semua, setSemua] = useState(false)
  const { lembar, foto } = useGeserBulan(bulan)
  const gantiBulan = (b: Date) => { foto(); setBulan(b) }
  const awal = tambah(bulan, 1 - hariKe(bulan))
  const akhir = new Date(bulan.getFullYear(), bulan.getMonth() + 1, 0)
  const banyak = Math.ceil((hariKe(bulan) - 1 + akhir.getDate()) / 7) * 7
  const antre = belum(data)
  const warna = warnaAntre(data, kini)
  const bulanIni = antre.filter(t => t.tgl.startsWith(iso(bulan).slice(0, 7))).length
  const hari = waktu(pilih ?? iso(kini)), kelas = kelasHari(data, hari), tugas = data.tugas.filter(t => t.tgl === iso(hari))
  const acara = (m: Matkul, d: Date) => data.mulai ? acaraKe(m, minggu(data, d)) : null
  // tanggal yang dipilih selalu ikut bulan yang lagi dibuka
  const keBulan = (b: Date) => { gantiBulan(b); setPilih(iso(b).slice(0, 7) === iso(kini).slice(0, 7) ? null : iso(b)); setSemua(false) }
  const geser = (n: number) => keBulan(new Date(bulan.getFullYear(), bulan.getMonth() + n, 1))
  // yang masih harus dikerjain di atas, yang udah lewat atau dikumpulin di bawah
  const agenda = [
    ...kelas.map(m => { const w = waktu(iso(hari), m.jam), jam = Math.round((+w - +kini) / 36e5), kelar = usai(m, hari, kini), u = acara(m, hari); return { id: m.id, jam: m.jam, tugas: undefined, nama: m.nama, kelar, warna: u ? 'hitam' : kelar ? 'hijau' : '', ket: titik(m.jam) + (u ? `, ${u}` : kelar ? ', selesai' : beda(w, kini) ? '' : w <= kini ? ', lagi jalan' : jam < 1 ? ', sebentar lagi' : `, ${jam} jam lagi`) } }),
    ...tugas.map(t => ({ id: t.id, jam: t.jam, tugas: t, nama: t.nama, kelar: !!t.selesai, warna: warna(t), ket: t.selesai ? 'Udah dikumpulin' : `${batas(t) < kini ? 'Telat, harusnya' : 'Deadline'} ${titik(t.jam)}` })),
  ].toSorted((a, b) => +a.kelar - +b.kelar || a.jam.localeCompare(b.jam))
  const muat = semua || agenda.length <= 5 ? agenda.length : 4
  const kotak = Array.from({ length: banyak }, (_, i) => {
    const d = tambah(awal, i), s = iso(d), semuanya = data.tugas.filter(x => x.tgl === s), t = semuanya.filter(x => !x.selesai), kelas = kelasHari(data, d), off = libur(d, data)
    const ujian = kelas.flatMap(m => { const a = acara(m, d); return a ? [{ a, m }] : [] }), mt = data.matkul.find(m => m.id === t[0]?.matkul)
    const w = semuanya.length ? warna(t.toSorted((a, b) => a.jam.localeCompare(b.jam))[0] ?? semuanya[0]) : ''
    // satu tanggal satu tulisan: ujian dulu, terus tugas
    const teks = ujian.length ? ujian[0].a + (t.length ? ` +${t.length}` : ujian.length > 1 ? '' : ` ${singkat(ujian[0].m.nama)}`)
      : t.length > 1 ? `${t.length} tugas` : t.length ? `Tugas ${mt ? singkat(mt.nama) : ''}`.trim() : semuanya.length ? 'Beres' : s === iso(kini) ? 'Hari ini' : off ? 'Libur' : ''
    return { d, s, teks, warna: ujian.length ? 'hitam' : w || (off && 'b-merahan'), lain: d.getMonth() !== bulan.getMonth(), nama: off || kelas.map(m => `${m.nama} ${titik(m.jam)}`).join(', ') }
  })
  // lima yang paling dekat, tugas sama ujian digabung
  const lagi = masukLagi(data, hari)
  const semuaUjian: Ujian[] = data.mulai ? data.matkul.flatMap(m => m.hari ? Array.from({ length: 16 }, (_, i) => ({ m, a: acaraKe(m, i + 1) ?? '', w: jadwalKe(data, m.hari!, m.jam, i + 1) })).filter(x => x.a && x.w > kini) : []) : []
  // UTS atau UAS semua matkul jadi satu baris, biar daftarnya nggak penuh ujian
  const ujian = [...semuaUjian.filter(x => x.a === 'Kuis'), ...['UTS', 'UAS'].flatMap(a => {
    const x = semuaUjian.filter(u => u.a === a).toSorted((p, q) => +p.w - +q.w)
    return x.length > 1 ? [{ ...x[0], n: x.length, buka: () => { gantiBulan(new Date(x[0].w.getFullYear(), x[0].w.getMonth(), 1)); setPilih(iso(x[0].w)); setSemua(false) } }] : x
  })]
  const dekat = [...antre.map(t => ({ t, u: undefined, w: batas(t) })), ...ujian.map(u => ({ t: undefined, u, w: u.w }))].toSorted((a, b) => +a.w - +b.w).slice(0, 5)
  // Skim ngintip di tanggal kosong, sebisanya di tengah baris keempat
  const kosong = kotak.flatMap((x, i) => !x.lain && !x.teks && x.s !== iso(hari) ? [i] : []).sort((a, b) => Math.abs(a - 24) - Math.abs(b - 24))[0]
  return <>
    <Kepala atas={bulanIni ? `${bulanIni} deadline bulan ini` : 'Nggak ada deadline'} judul={bulan.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })} geser={<div className="bulannya"><button className="kotak pencet" aria-label="Bulan sebelumnya" onClick={() => geser(-1)}><Ikon n="kiri" /></button><button className="kotak pencet" aria-label="Bulan berikutnya" onClick={() => geser(1)}><Ikon n="kanan" /></button></div>}>
      {iso(bulan).slice(0, 7) !== iso(kini).slice(0, 7) && <button className="tombol putih lap-saja" onClick={() => keBulan(new Date(kini.getFullYear(), kini.getMonth(), 1))}>Hari ini</button>}
      <Pindah href="/jadwal" className="tombol putih">Atur jadwal</Pindah>
      <button className="tombol putih hijau" onClick={() => buka({ jenis: 'tugas', tgl: iso(hari) })}>Tambah tugas</button>
    </Kepala>
    <div className="kalender">
      <section className="kartu bulan" data-k>
        <div className="b-hari">{['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(h => <span key={h}>{h}</span>)}</div>
        <div className="tanggalan" ref={lembar}>
          {kotak.map(({ d, s, lain, warna, teks, nama }) => <button key={s} title={nama || undefined} className={`${warna}${lain ? ' lain' : ''}${s === iso(kini) ? ' kini' : ''}`} aria-pressed={s === iso(hari)} aria-label={[lengkap(d), s === iso(kini) && 'hari ini', teks !== 'Hari ini' && teks.replace(/ \+(\d+)$/, ', $1 tugas'), nama].filter(Boolean).join(', ')} onClick={() => { setPilih(s); setSemua(false); if (lain) gantiBulan(new Date(d.getFullYear(), d.getMonth(), 1)) }}><b>{d.getDate()}</b><small>{teks}</small></button>)}
          {kosong !== undefined && <Intip key={iso(bulan)} di={{ gridArea: `${Math.floor(kosong / 7) + 1} / ${kosong % 7 + 1} / span 1 / span 1` }} />}
        </div>
        {iso(bulan).slice(0, 7) !== iso(kini).slice(0, 7) && <button className="sisanya hp-saja b-balik" onClick={() => keBulan(new Date(kini.getFullYear(), kini.getMonth(), 1))}>Balik ke hari ini</button>}
      </section>
      <div className="sisi">
        <section className="kartu kuning agenda" data-k aria-live="polite"><h2>{lengkap(hari)}</h2>
          {!!agenda.length && <div className="hp-saja b-ngintip"><Intip /></div>}
          <ul className={`kelasnya${agenda.length > 2 ? ' rapat' : ''}`}>
            {agenda.slice(0, muat).map(x => <li key={x.id}>{x.tugas ? <button className={x.warna} onClick={() => buka({ jenis: 'tugas', tugas: x.tugas })}><strong>{x.nama}</strong><span>{x.ket}</span></button> : <Pindah href={`/folder/${x.id}`} className={x.warna}><strong>{x.nama}</strong><span>{x.ket}</span></Pindah>}</li>)}
          </ul>
          {agenda.length > 5 && <button className="sisanya" aria-expanded={semua} onClick={() => setSemua(!semua)}>{semua ? 'Tutup lagi' : `Lihat ${agenda.length - muat} lagi`}</button>}
          {!kelas.length && !tugas.length && <p>{libur(hari, data) ? `Libur, ${libur(hari, data)}.` : liburSemester(data, hari) ? `Libur semester.${lagi ? ` Masuk lagi ${pendek(waktu(lagi))}.` : ''}` : 'Kosong. Nggak ada kelas, nggak ada deadline.'}</p>}
          <button className="tombol hp-saja" onClick={() => buka({ jenis: 'tugas', tgl: iso(hari) })}>Tambah tugas</button>
        </section>
        {!semua && <section className="kartu" data-k><h2>Deadline</h2><DaftarTugas tugas={dekat.flatMap(x => x.t ?? [])} ujian={dekat.flatMap(x => x.u ?? [])} kosong="Belum ada tugas. Catat satu biar nggak kelewat." gambar /></section>}
      </div>
    </div>
  </>
}
