// Jalankan: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { belumMasuk, kelasHari, status, tebak, pasangContoh, tandai, acaraKe, aturAcara, selesai, usai } from './data.ts'
import { tolak } from './berkas.ts'
import { beda, iso, jadwalKe, minggu, senin, waktu, bacaJam } from './tanggal.ts'

const bd = { id: 'bd', nama: 'Basis Data', hari: 2, jam: '07:30' }
const pw = { id: 'pw', nama: 'Pemrograman Web', hari: 2, jam: '13:00' }
const org = { id: 'org', nama: 'Himpunan', hari: null, jam: '07:30' }
const d = { nama: 'A', mulai: '2026-08-24', matkul: [bd, pw, org], tugas: [], berkas: [{ id: '1', nama: 'x.pdf', ukuran: 1, matkul: 'bd', ke: 7, masuk: '' }] }
const kini = waktu('2026-10-06', '11:00')

test('minggu dan tanggal pertemuan', () => {
  assert.equal(minggu('2026-08-24', kini), 7)
  assert.equal(minggu('2026-08-26', kini), 7) // mulai hari Rabu tetap dihitung dari Seninnya
  assert.equal(minggu('2026-08-24', waktu('2026-08-23')), 0)
  assert.equal(iso(jadwalKe('2026-08-24', 2, '07:30', 8)), '2026-10-13')
  assert.equal(iso(senin(waktu('2026-10-11'))), '2026-10-05')
  assert.equal(beda(waktu('2026-10-07', '00:01'), waktu('2026-10-06', '23:59')), 1)
})
test('status pertemuan', () => {
  assert.equal(status(d, bd, 7, kini), 'ada')
  assert.equal(status(d, bd, 6, kini), 'bolong')
  assert.equal(status(d, pw, 7, kini), 'kini')
  assert.equal(status(d, pw, 9, kini), 'nanti')
  assert.equal(status(d, pw, 8, kini), 'ujian')
  assert.deepEqual(belumMasuk(d, kini).map(x => [x.m.id, x.n]), [['pw', 6]])
  assert.equal(kelasHari(d, waktu('2027-03-02')).length, 0) // semester sudah lewat
})
test('dosen nggak ngasih materi', () => {
  const x = { ...d, ...tandai(d, 'pw', 6, true) }
  assert.equal(status(x, pw, 6, kini), 'tanpa')
  assert.equal(belumMasuk(x, kini).length, 0)
  assert.equal(status({ ...x, ...tandai(x, 'pw', 6, false) }, pw, 6, kini), 'bolong')
})
test('contoh masuk folder', () => {
  const x = pasangContoh(d, kini)
  assert.deepEqual([x.di.id, x.berkas.at(-1).ke, x.berkas.length], ['pw', 6, 2])
  assert.equal(pasangContoh({ ...d, ...x }, kini).berkas.length, 2) // dipasang dua kali tetap satu
  assert.equal(pasangContoh({ ...d, matkul: [] }, kini).matkul.length, 1)
})
test('tebakan upload', () => {
  assert.deepEqual(tebak(d, 'Pemrograman_Web pertemuan 5.pdf', kini), { matkul: 'pw', ke: 5 })
  assert.deepEqual(tebak(d, 'PW_P3.pptx', kini), { matkul: 'pw', ke: 3 })
  assert.deepEqual(tebak(d, 'slide baru 2026.pdf', kini), { matkul: 'bd', ke: 7 })
  assert.deepEqual(tebak(d, 'rapat himpunan.docx', kini), { matkul: 'org', ke: 0 })
})
test('file yang ditolak', () => {
  assert.equal(tolak({ name: 'A.PDF', size: 5 }), null)
  assert.ok(tolak({ name: 'a.html', size: 5 }) && tolak({ name: 'a.constructor', size: 5 }) && tolak({ name: 'a.pdf', size: 0 }) && tolak({ name: 'a.pdf', size: 21 * 1024 * 1024 }))
})

test('jam yang diketik', () => {
  for (const [a, b] of [['7.30', '07:30'], ['07:30', '07:30'], ['2359', '23:59'], ['730', '07:30'], ['7', '07:00'], ['24.00', null], ['12.60', null], ['', null], ['7.3', null]]) assert.equal(bacaJam(a), b)
})

test('UTS dipindah, kuis boleh banyak', () => {
  const x = aturAcara(aturAcara(aturAcara(pw, 7, 'UTS'), 3, 'Kuis'), 5, 'Kuis')
  assert.deepEqual([3, 5, 7, 8, 16].map(n => acaraKe(x, n)), ['Kuis', 'Kuis', 'UTS', null, 'UAS'])
  assert.equal(acaraKe(aturAcara(x, 8, 'UTS'), 7), null)
  assert.equal(acaraKe(aturAcara(x, 16, null), 16), null)
  assert.equal(status(d, x, 8, waktu('2026-10-20')), 'bolong') // bekas UTS ditagih lagi kayak materi biasa
  assert.equal(status(d, x, 3, kini), 'ujian')
})
test('jam selesai', () => {
  assert.equal(selesai(bd), '09:10') // nggak diisi = 100 menit
  assert.equal(selesai({ ...bd, sampai: '10:00' }), '10:00')
  assert.equal(selesai({ ...bd, jam: '11:00', sampai: '10:00' }), '12:40') // jam mulainya digeser lewat jam selesai lama
  assert.equal(selesai({ ...bd, jam: '23:00' }), '23:59')
  assert.equal(usai({ ...pw, sampai: '14:00' }, kini, waktu('2026-10-06', '14:00')), true)
  assert.equal(usai(pw, kini, waktu('2026-10-06', '14:00')), false)
})
