import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { gantiSemester } from './data.ts'

// Dua perangkat, satu akun. Tiap perangkat punya localStorage dan salinan modulnya sendiri.
const wadah = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) } }
globalThis.addEventListener ??= () => {}
let awan, ganggu, HP, laptop
const kunciBaris = (t, x) => t === 'materi' ? `${x.matkul}:${x.ke}` : x.id
const salin = x => JSON.parse(JSON.stringify(x))
const gudang = () => ({
  versi: async () => awan.pengguna?.setelan.versi ?? null,
  tarik: async t => { const h = t === 'pengguna' ? awan.pengguna ? [salin(awan.pengguna)] : [] : [...(awan[t] ??= new Map()).values()].map(salin).map(x => t === 'matkul' ? { ...x, jam: x.jam + ':00' } : x); if (t === 'obrolan') { const g = ganggu; ganggu = null; await g?.() } return h },
  baru: async x => !awan.pengguna && !!(awan.pengguna = salin(x)),
  klaim: async (x, lama) => awan.pengguna?.setelan.versi === lama && !!(awan.pengguna = salin(x)),
  tulis: async (t, isi) => { awan.tulis += isi.length; for (const x of isi) (awan[t] ??= new Map()).set(kunciBaris(t, x), salin(x)) },
  hapus: async (t, isi) => { for (const x of isi) awan[t]?.delete(kunciBaris(t, x)) },
})
let no = 0
async function perangkat() {
  // node nyimpen satu salinan per alamat, jadi data.ts ditukar isinya lewat localStorage dan event storage
  const ls = wadah(), n = ++no
  return { ls, n }
}
const D = await import('./data.ts'), S = await import('./sinkron.ts')
let tabLain; globalThis.addEventListener = (e, f) => { if (e === 'storage') tabLain = f }; globalThis.removeEventListener = () => {}
D.dengar(() => {})
const di = p => { globalThis.localStorage = p.ls; tabLain({ key: null }) }
const sama = async (p, uid = 'u1') => { di(p); return S.sinkron(gudang(), uid, 'a@b.c', 'Rara') }
const isi = p => { di(p); return D.baca() }
const ubah = (p, f) => { di(p); D.ubah(f) }
const bd = { id: 'bd', nama: 'Basis Data', hari: 2, jam: '07:30' }, t1 = { id: 't1', nama: 'Laporan', matkul: 'bd', tgl: '2027-04-07', jam: '23:59', kelompok: false, selesai: null }
const f1 = { id: 'f1', nama: 'a.pdf', ukuran: 3, matkul: 'bd', ke: 7, masuk: '2027-04-01T03:00:00.000Z' }
const awalnya = { nama: 'Rara', semester: 5, mulai: '2027-02-22', matkul: [bd], tugas: [t1], berkas: [f1], obrolan: [{ id: 'o1', judul: 'Halo \ud83d', matkul: null, kapan: '2027-04-01T03:00:00.000Z', pesan: [{ dari: 'aku', teks: 'hai\0' }] }] }
beforeEach(async () => { awan = { tulis: 0 }; ganggu = null; HP = await perangkat(); laptop = await perangkat(); di(laptop); D.simpan(awalnya) })

test('akun baru: data browser naik, perangkat lain dapat semuanya', async () => {
  await sama(laptop); await sama(HP)
  const a = isi(laptop), b = isi(HP)
  assert.equal(b.nama, 'Rara'); assert.deepEqual(b.matkul, [bd]); assert.deepEqual(b.tugas, [t1]); assert.deepEqual(b.berkas, [f1])
  assert.equal(b.idSem, a.idSem); assert.equal(b.obrolan[0].pesan[0].teks, 'hai')
  const n = awan.tulis; await sama(HP); await sama(laptop); assert.equal(awan.tulis, n) // nggak ada yang berubah, nggak ada yang dikirim
})
test('akun baru, browser kosong: dibikinin pakai nama dari Google', async () => {
  await sama(HP); assert.equal(isi(HP).nama, 'Rara'); assert.equal(awan.pengguna.nama, 'Rara')
})
test('dua perangkat ngubah hal beda, dua-duanya selamat', async () => {
  await sama(laptop); await sama(HP)
  ubah(laptop, d => ({ tugas: [...d.tugas, { ...t1, id: 't2', nama: 'Kuis' }] }))
  ubah(HP, d => ({ tugas: d.tugas.map(t => ({ ...t, selesai: '2027-04-05T01:00:00.000Z' })) }))
  await sama(laptop); await sama(HP); await sama(laptop)
  for (const p of [laptop, HP]) assert.deepEqual(isi(p).tugas.map(t => [t.id, !!t.selesai]).sort(), [['t1', true], ['t2', false]])
})
test('yang dihapus ikut hilang, dan filenya dilaporin', async () => {
  await sama(laptop); await sama(HP)
  ubah(laptop, () => ({ matkul: [], berkas: [], tugas: [] })); await sama(laptop)
  assert.deepEqual((await sama(HP)).hilang, ['f1']); assert.deepEqual(isi(HP).matkul, [])
})
test('matkul dihapus di sana, di sini ditambahin file: nggak ada baris yatim', async () => {
  await sama(laptop); await sama(HP)
  ubah(laptop, () => ({ matkul: [], berkas: [], tugas: [] })); await sama(laptop)
  ubah(HP, d => ({ berkas: [...d.berkas, { ...f1, id: 'f2' }] })); await sama(HP)
  assert.equal(awan.berkas.size, 0); assert.deepEqual(isi(HP).berkas, [])
})
test('perangkat lain nulis pas lagi ngunduh, nggak ada yang hilang', async () => {
  await sama(laptop); await sama(HP)
  ubah(laptop, d => ({ tugas: [...d.tugas, { ...t1, id: 't2' }] })); await sama(laptop)
  ubah(HP, d => ({ tugas: [...d.tugas, { ...t1, id: 't3' }] }))
  ganggu = async () => { ubah(laptop, d => ({ tugas: [...d.tugas, { ...t1, id: 't4' }] })); await sama(laptop); di(HP) }
  await sama(HP); await sama(laptop)
  for (const p of [laptop, HP]) assert.deepEqual(isi(p).tugas.map(t => t.id).sort(), ['t1', 't2', 't3', 't4'])
})
test('diubah di sini pas lagi ngunduh, perubahannya tetap ada', async () => {
  await sama(laptop); await sama(HP)
  ubah(laptop, d => ({ tugas: [...d.tugas, { ...t1, id: 't2' }] })); await sama(laptop)
  ganggu = async () => { D.ubah(d => ({ tugas: [...d.tugas, { ...t1, id: 't5' }] })) }
  await sama(HP); assert.deepEqual(isi(HP).tugas.map(t => t.id).sort(), ['t1', 't2', 't5']); assert.equal(awan.tugas.size, 3)
})
test('isi browser hilang sendiri: diambil lagi dari akun, bukan dihapus', async () => {
  await sama(laptop); laptop.ls.removeItem('brainskim'); await sama(laptop)
  assert.equal(isi(laptop).tugas.length, 1); assert.equal(awan.tugas.size, 1)
})
test('browser udah ada isinya, akun juga: semesternya masuk arsip', async () => {
  await sama(laptop)
  di(HP); D.simpan({ ...awalnya, nama: 'Coba', matkul: [{ ...bd, id: 'x' }], tugas: [], berkas: [], obrolan: [] })
  const h = await sama(HP), d = isi(HP)
  assert.equal(h.diarsip, true); assert.equal(d.nama, 'Rara'); assert.deepEqual(d.matkul, [bd]); assert.deepEqual(d.arsip[0].matkul.map(m => m.id), ['x'])
})
test('ganti semester bolak-balik, penandanya tetap', async () => {
  await sama(laptop); const id = isi(laptop).idSem
  D.simpan({ ...gantiSemester(D.baca(), null), mulai: '2027-08-16' }); await sama(laptop); await sama(HP)
  assert.equal(isi(HP).arsip[0].id, id); assert.equal(isi(HP).mulai, '2027-08-16')
  D.simpan(gantiSemester(D.baca(), id)); await sama(HP); await sama(laptop)
  assert.equal(isi(laptop).idSem, id); assert.deepEqual(isi(laptop).tugas, [t1])
})
test('akun lain di browser yang sama nggak kecampur', async () => {
  await sama(laptop)
  ubah(laptop, () => ({ tugas: [] })); assert.equal((await sama(laptop, 'u2')).jadi, 'milikLain') // masih ada yang belum kekirim
  await sama(laptop); const lama = awan; awan = { tulis: 0 }
  await sama(laptop, 'u2'); assert.deepEqual(isi(laptop).matkul, []); assert.equal(lama.matkul.size, 1)
})
test('dihapus dari perangkat lain ketahuan', async () => { await sama(laptop); awan = { tulis: 0 }; assert.equal((await sama(laptop)).jadi, 'terhapus') })
