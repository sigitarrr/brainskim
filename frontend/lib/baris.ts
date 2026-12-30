// Nerjemahin data di browser jadi baris tabel database, dan sebaliknya. Bentuk tabelnya ada di database/001_tabel.sql.
import type { Arsip, Berkas, Data, Matkul, Obrolan, Tugas } from './data.ts'
import type { Materi } from './materi.ts'

// Urutannya penting: yang ditunjuk baris lain ditulis duluan, dan dihapus belakangan
export const TABEL = ['pengguna', 'semester', 'matkul', 'tugas', 'berkas', 'materi', 'obrolan'] as const
export type Tabel = typeof TABEL[number]
export type Isi = Record<string, unknown>
export type Baris = Map<string, { t: Tabel; isi: Isi }>
export type Sidik = Record<string, string>

export const kunci = (t: Tabel, isi: Isi) => t === 'pengguna' ? t : t === 'materi' ? `${t}|${isi.matkul}:${isi.ke}` : `${t}|${isi.id}`
// Postgres nolak huruf kosong (NUL) dan emoji yang kepotong setengah
const rapi = (x: unknown): unknown => typeof x === 'string' ? x.replace(/\0/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '\ufffd')
  : Array.isArray(x) ? x.map(rapi) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined).map(([k, v]) => [k, rapi(v)])) : x
// Database nyimpen urutan kuncinya beda, jadi diurutin dulu biar isi yang sama selalu kelihatan sama
const urut = (x: unknown): unknown => Array.isArray(x) ? x.map(urut) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a < b ? -1 : 1).map(([k, v]) => [k, urut(v)])) : x
// Sidik jari pendek tiap baris (cyrb53), biar yang disimpan buat pembanding nggak segede datanya
export function sidik(isi: Isi) {
  const s = JSON.stringify(urut(isi))
  let a = 0xdeadbeef, b = 0x41c6ce57
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909)
  b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36)
}
export const sidikSemua = (b: Baris): Sidik => Object.fromEntries([...b].map(([k, x]) => [k, sidik(x.isi)]))

const jam = (x: unknown) => typeof x === 'string' ? x.slice(0, 5) : null
const kapan = (x: unknown) => typeof x === 'string' && !isNaN(+new Date(x)) ? new Date(x).toISOString() : null
const umum = (o: Obrolan) => o.matkul === null || o.matkul === 'semua'
// obrolan kepanjangan: yang paling lama dilepas, biar muat di batas tabelnya
function muat(pesan: unknown[]) { let p = pesan; while (p.length > 1 && JSON.stringify(p).length > 400_000) p = p.slice(Math.ceil(p.length / 10)); return p }

export function petakan(d: Data): Baris {
  const b: Baris = new Map()
  const isi = (t: Tabel, x: Isi) => { const y = rapi(x) as Isi, k = kunci(t, y); if (!b.has(k) && String(y.id ?? '').length <= 60) b.set(k, { t, isi: y }) }
  const buka = d.idSem!
  isi('pengguna', { nama: d.nama.trim().slice(0, 20) || 'Kamu', kampus: d.kampus?.slice(0, 60) || null, semester_buka: buka, setelan: { tanyaLagi: d.tanyaLagi, tutupKelar: d.tutupKelar, yakinMulai: d.yakinMulai, sambut: d.sambut }, email_nyala: !d.emailMati })
  for (const s of [{ ...d, id: buka }, ...d.arsip ?? []] as Arsip[]) {
    isi('semester', { id: s.id, nomor: s.semester ?? null, mulai: s.mulai || null, berikut: s.berikut || null, libur: s.libur ?? [], tanpa: s.tanpa ?? [], dibuka: s.dibuka ?? null })
    const ada = new Set(s.matkul.map(m => m.id))
    for (const m of s.matkul) isi('matkul', { id: m.id, semester: s.id, nama: m.nama.slice(0, 40), hari: m.hari, jam: m.jam, sampai: m.sampai || null, acara: m.acara ?? {} })
    for (const t of s.tugas) isi('tugas', { id: t.id, semester: s.id, matkul: t.matkul && ada.has(t.matkul) ? t.matkul : null, nama: t.nama.slice(0, 200), tgl: t.tgl, jam: t.jam, kelompok: !!t.kelompok, selesai: kapan(t.selesai) })
    for (const f of s.berkas) if (ada.has(f.matkul)) isi('berkas', { id: f.id, matkul: f.matkul, ke: f.ke, nama: f.nama.slice(0, 300), ukuran: Math.round(f.ukuran), masuk: kapan(f.masuk), yt: f.yt ?? null })
    for (const [k, m] of Object.entries(s.materi ?? {})) { const [matkul, ke] = k.split(':'); if (ada.has(matkul)) isi('materi', { matkul, ke: Number(ke ?? 0), isi: m }) }
    for (const o of s.obrolan ?? []) isi('obrolan', { id: o.id, semester: umum(o) ? null : s.id, judul: o.judul.slice(0, 200), matkul: o.matkul, kapan: kapan(o.kapan), pesan: muat(o.pesan) })
  }
  return b
}

const KOLOM: Record<Tabel, string[]> = {
  pengguna: ['nama', 'kampus', 'semester_buka', 'setelan', 'email_nyala'], semester: ['id', 'nomor', 'mulai', 'berikut', 'libur', 'tanpa', 'dibuka'], matkul: ['id', 'semester', 'nama', 'hari', 'jam', 'sampai', 'acara'],
  tugas: ['id', 'semester', 'matkul', 'nama', 'tgl', 'jam', 'kelompok', 'selesai'], berkas: ['id', 'matkul', 'ke', 'nama', 'ukuran', 'masuk', 'yt'], materi: ['matkul', 'ke', 'isi'], obrolan: ['id', 'semester', 'judul', 'matkul', 'kapan', 'pesan'],
}
export const kolom = (t: Tabel) => KOLOM[t].join()
// Baris dari database disamain bentuknya sama hasil petakan: jamnya tanpa detik, waktunya pakai format yang sama
export function dariTabel(t: Tabel, x: Isi): Isi {
  const y = Object.fromEntries(KOLOM[t].map(k => [k, x[k] ?? null])) as Isi
  for (const k of ['jam', 'sampai']) if (k in y) y[k] = jam(y[k])
  for (const k of ['selesai', 'masuk', 'kapan']) if (k in y) y[k] = kapan(y[k])
  if (t === 'pengguna') { const s = { ...y.setelan as Isi }; delete s.versi; y.setelan = s }
  return y
}

// Gabungin tiga versi: di sini, waktu terakhir sama (dasar), dan di akun. Yang berubah cuma di satu sisi, sisi itu yang dipakai.
// Dua-duanya berubah: yang di sini menang, kecuali di sini dihapus. dasar null = akun ini baru pertama nyambung di browser ini, jadi digabung semua.
export function gabung(sini: Baris, dasar: Sidik | null, awan: Baris): Baris {
  const hasil: Baris = new Map()
  for (const k of new Set([...awan.keys(), ...sini.keys()])) {
    const l = sini.get(k), c = awan.get(k), sl = l && sidik(l.isi), sc = c && sidik(c.isi), b = dasar?.[k]
    const pilih = !dasar && k === 'pengguna' ? c ?? l : sl === b ? c : sc === b ? l : l ?? c
    if (pilih) hasil.set(k, { t: pilih.t, isi: { ...pilih.isi } })
  }
  // induknya udah dihapus di perangkat lain, anaknya ikut
  for (const [k, { t, isi }] of hasil) if (t === 'matkul' && !hasil.has(`semester|${isi.semester}`)) hasil.delete(k)
  for (const [k, { t, isi }] of hasil) {
    if ((t === 'tugas' || t === 'obrolan' && isi.semester) && !hasil.has(`semester|${isi.semester}`) || (t === 'berkas' || t === 'materi') && !hasil.has(`matkul|${isi.matkul}`)) hasil.delete(k)
    else if (t === 'tugas' && isi.matkul && !hasil.has(`matkul|${isi.matkul}`)) isi.matkul = null
  }
  const semester = [...hasil.values()].filter(x => x.t === 'semester').map(x => x.isi), p = hasil.get('pengguna')
  if (p && semester.length && !semester.some(s => s.id === p.isi.semester_buka)) p.isi.semester_buka = semester.sort((a, b) => String(b.mulai ?? '').localeCompare(String(a.mulai ?? '')))[0].id
  return hasil
}

// Baris jadi data lagi. lama: data yang sekarang di browser, dipakai buat jaga urutan dan setelan yang cuma buat perangkat ini.
export function susun(b: Baris, lama: Data | null): Data {
  const p = b.get('pengguna')!.isi, ambil = (t: Tabel) => [...b.values()].filter(x => x.t === t).map(x => x.isi)
  const posisi = new Map([lama, ...lama?.arsip ?? []].flatMap(s => s?.matkul ?? []).map((m, i) => [m.id, i]))
  const matkul = ambil('matkul').sort((a, c) => (posisi.get(a.id as string) ?? 1e9) - (posisi.get(c.id as string) ?? 1e9) || String(a.id).localeCompare(String(c.id)))
  const waktu = (k: string) => (a: Isi, c: Isi) => String(a[k]).localeCompare(String(c[k])) || String(a.id).localeCompare(String(c.id))
  const tugas = ambil('tugas').sort(waktu('tgl')), berkas = ambil('berkas').sort(waktu('masuk')), obrolan = ambil('obrolan').sort(waktu('kapan')), materi = ambil('materi')
  const obrol = (o: Isi) => ({ id: o.id, judul: o.judul, matkul: o.matkul, kapan: o.kapan, pesan: o.pesan }) as Obrolan
  const isi = (s: Isi) => {
    const punya = matkul.filter(m => m.semester === s.id), ada = new Set(punya.map(m => m.id))
    return {
      semester: (s.nomor ?? undefined) as number | undefined, mulai: s.mulai as string | null, libur: s.libur as Data['libur'], berikut: (s.berikut ?? undefined) as string | undefined, tanpa: s.tanpa as string[], dibuka: (s.dibuka ?? undefined) as string | undefined,
      matkul: punya.map(m => ({ id: m.id, nama: m.nama, hari: m.hari, jam: m.jam, ...(m.sampai ? { sampai: m.sampai } : {}), ...(Object.keys(m.acara as object).length ? { acara: m.acara } : {}) }) as Matkul),
      tugas: tugas.filter(t => t.semester === s.id).map(t => ({ id: t.id, nama: t.nama, matkul: t.matkul, tgl: t.tgl, jam: t.jam, kelompok: t.kelompok, selesai: t.selesai }) as Tugas),
      berkas: berkas.filter(f => ada.has(f.matkul)).map(f => ({ id: f.id, nama: f.nama, ukuran: f.ukuran, matkul: f.matkul, ke: f.ke, masuk: f.masuk, ...(f.yt ? { yt: f.yt } : {}) }) as Berkas),
      materi: Object.fromEntries(materi.filter(m => ada.has(m.matkul)).map(m => [`${m.matkul}:${m.ke}`, m.isi as Materi])),
      obrolan: obrolan.filter(o => o.semester === s.id).map(obrol),
    }
  }
  const semester = ambil('semester').sort(waktu('mulai')), buka = semester.find(s => s.id === p.semester_buka) ?? { id: p.semester_buka, mulai: null, libur: [], tanpa: [] }
  const kini = isi(buka), setelan = p.setelan as Pick<Data, 'tanyaLagi' | 'tutupKelar' | 'yakinMulai' | 'sambut'>
  return { nama: p.nama as string, ...(p.kampus ? { kampus: p.kampus as string } : {}), ...(lama?.kecil && { kecil: true }), ...(p.email_nyala === false && { emailMati: true }), ...setelan, idSem: buka.id as string, ...kini,
    obrolan: [...obrolan.filter(o => !o.semester).map(obrol), ...kini.obrolan], arsip: semester.filter(s => s !== buka).map(s => ({ id: s.id as string, ...isi(s) })) }
}
