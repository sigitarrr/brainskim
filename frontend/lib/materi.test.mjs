import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bongkar, bungkus, sahData } from './cadangan.ts'
import { gantiSemester, terpakai, warnaAntre } from './data.ts'
import { susun } from './gemini.ts'
import { bacaMateri, halaman, rapihMateri, tahap } from './materi.ts'

const asal = (file, hal, kutip) => ({ file, hal, kutip })
const isi = () => ({
  bagian: [{ nama: 'Intinya', judul: 'J', awal: 'a', inti: '**penting**', asal: asal(1, 'halaman 3', 'kalimat asli'), poin: [{ judul: 'P', isi: 'x', asal: asal(2, '01:15') }, { judul: '', isi: 'x' }] }],
  kartu: [{ tanya: 't', jawab: 'j', asal: asal(9, '4') }], pusat: 'SWOT', peta: [{ nama: 'n', isi: [{ teks: 'i', asal: asal(1, '3') }] }],
  soal: [{ tanya: 's', pilihan: ['a', 'b', 'c', 'd'], benar: 3, sebab: '', asal: asal(1, '2') }, { tanya: 'dobel', pilihan: ['a', 'a', 'c', 'd'], benar: 0 }, { tanya: 'luar', pilihan: ['a', 'b', 'c', 'd'], benar: 4 }],
})
test('jawaban Skim dirapihin, yang ngaco dibuang', () => {
  const m = bacaMateri(JSON.stringify(isi()), ['pdf', 'yt'])
  assert.deepEqual(m.bagian[0].asal, { file: 0, hal: '3', kutip: 'kalimat asli' })
  assert.equal(m.bagian[0].inti, 'penting')
  assert.equal(m.bagian[0].poin.length, 1)
  assert.deepEqual(m.bagian[0].poin[0].asal, { file: 1, hal: '01:15' })
  assert.deepEqual(m.kartu[0].asal, { file: 0, hal: '' }) // file 9 nggak ada
  assert.equal(m.soal.length, 1)
  assert.deepEqual(halaman(m).map(a => a.hal), ['2', '3'])
  assert.equal(bacaMateri('{"bagian":[', ['pdf']), null)
  assert.equal(bacaMateri(JSON.stringify({ ...isi(), soal: [] }), ['pdf']), null)
  assert.deepEqual(rapihMateri(m, ['pdf', 'yt']), m) // dari simpanan nggak berubah lagi
})
test('tahap ngikutin yang lagi ditulis', () => { assert.equal(tahap(''), -1); assert.equal(tahap('{"bagian":[{"nama'), 0); assert.equal(tahap('{"bagian":[],"kartu":[],"pusat":"","peta"'), 2) })
test('bahan dinomorin urut, file dulu baru video', () => {
  const b = susun([{ dari: 'aku', teks: 'x' }], [{ nama: 'a.pdf', data: 'eA==' }], [{ id: 'aaaaaaaaaaa', nama: 'v' }], true)
  assert.deepEqual(b.input.filter(x => x.text?.startsWith('Bahan')).map(x => x.text), ['Bahan 1: a.pdf', 'Bahan 2: v'])
  assert.equal(b.response_format.mime_type, 'application/json')
  assert.equal(susun([{ dari: 'aku', teks: 'x' }], []).response_format, undefined)
})
const bd = { id: 'bd', nama: 'Basis Data', hari: 2, jam: '07:30' }
const d = { nama: 'A', semester: 3, mulai: '2026-08-24', matkul: [bd], tugas: [], berkas: [{ id: 'f1', nama: 'é.pdf', ukuran: 5, matkul: 'bd', ke: 1, masuk: '2026-09-01T00:00:00.000Z' }],
  obrolan: [{ id: 'u', judul: 'umum', matkul: null, kapan: '2026-09-01T00:00:00.000Z', pesan: [{ dari: 'aku', teks: 'hai' }] }, { id: 'm', judul: 'bd', matkul: 'bd', kapan: '2026-09-01T00:00:00.000Z', pesan: [{ dari: 'aku', teks: 'hai' }] }] }
test('ganti semester bolak-balik nggak ada yang hilang', () => {
  const baru = gantiSemester(d, null)
  assert.deepEqual([baru.semester, baru.matkul.length, baru.obrolan.map(o => o.id), baru.arsip.length, terpakai(baru)], [4, 0, ['u'], 1, 5])
  const balik = gantiSemester(baru, baru.arsip[0].id)
  assert.deepEqual([balik.semester, balik.matkul, balik.berkas, balik.obrolan.map(o => o.id), balik.arsip], [3, d.matkul, d.berkas, ['u', 'm'], []]) // semester kosong nggak ikut diarsip
})
test('cadangan kebuka lagi persis, yang rusak ditolak', async () => {
  const data = gantiSemester({ ...d, materi: { 'bd:1': { ...bacaMateri(JSON.stringify(isi()), ['pdf']), kapan: '2026-09-01T00:00:00.000Z', file: ['f1'], pilih: ['f1'], lewat: 0 } } }, null)
  const b = bungkus(data, [['f1', new Blob(['é123'])]]), x = await bongkar(b)
  assert.equal(await x.file[0][1].text(), 'é123')
  assert.deepEqual(x.data.arsip[0].berkas, d.berkas)
  assert.deepEqual(x.data.arsip[0].materi, JSON.parse(JSON.stringify(data.arsip[0].materi)))
  for (const r of [b.slice(0, b.size - 1), new Blob(['halo']), new Blob([])]) await assert.rejects(bongkar(r))
  assert.equal(sahData({ nama: 'A' }), null)
  const kotor = sahData({ ...d, matkul: [bd, { id: 'x', nama: 'y', hari: 9, jam: '07:30' }], berkas: [...d.berkas, { ...d.berkas[0], matkul: 'x' }, { ...d.berkas[0], yt: 'javascript:1' }], obrolan: [{ id: 'z', judul: '', matkul: null, kapan: '2026-09-01', pesan: [] }] })
  assert.deepEqual([kotor.matkul.length, kotor.berkas.length, kotor.obrolan.length], [1, 1, 0])
})
test('warna deadline: terdekat merah, berikutnya kuning, sisanya hijau', () => {
  const t = (id, tgl) => ({ id, nama: id, matkul: null, tgl, jam: '23:59', kelompok: false, selesai: null }), x = [t('c', '2026-12-30'), t('a', '2026-12-10'), t('b', '2026-12-20')]
  assert.deepEqual(x.map(warnaAntre({ ...d, tugas: x }, new Date(2026, 10, 1))), ['hijau', 'merah', 'kuning'])
})
