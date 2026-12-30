// Jalankan: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { belumMasuk, gantiBerkas, hapusBerkas, mirip, kelasHari, materiKe, status, tebak, tandai, tanyaMasuk, gantiSemester, acaraKe, aturAcara, selesai, usai } from './data.ts'
import { tolak } from './berkas.ts'
import { beda, iso, jadwalKe, kelar, libur, liburSemester, masukLagi, minggu, senin, tawaran, waktu, bacaJam } from './tanggal.ts'

const bd = { id: 'bd', nama: 'Basis Data', hari: 2, jam: '07:30' }
const pw = { id: 'pw', nama: 'Pemrograman Web', hari: 2, jam: '13:00' }
const org = { id: 'org', nama: 'Himpunan', hari: null, jam: '07:30' }
const d = { nama: 'A', mulai: '2026-08-24', matkul: [bd, pw, org], tugas: [], berkas: [{ id: '1', nama: 'x.pdf', ukuran: 1, matkul: 'bd', ke: 7, masuk: '' }] }
const kini = waktu('2026-10-06', '11:00')

test('minggu dan tanggal pertemuan', () => {
  assert.equal(minggu({ mulai: '2026-08-24' }, kini), 7)
  assert.equal(minggu({ mulai: '2026-08-26' }, kini), 7) // mulai hari Rabu tetap dihitung dari Seninnya
  assert.equal(minggu({ mulai: '2026-08-24' }, waktu('2026-08-23')), 0)
  assert.equal(iso(jadwalKe(d, 2, '07:30', 8)), '2026-10-13')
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
test('tebakan upload', () => {
  const t = (nama, x = d, saat = kini, tetap) => { const { matkul, ke, dari = '' } = tebak(x, nama, saat, tetap); return `${matkul} ${ke} ${dari}` }
  assert.equal(t('Pemrograman_Web pertemuan 5.pdf'), 'pw 5 nama')
  assert.equal(t('PW_P3.pptx'), 'pw 3 nama')
  assert.equal(t('slide baru 2026.pdf'), 'bd 7 kelas')
  assert.equal(t('rapat himpunan.docx'), 'org 0 nama')
  assert.equal(t('BD pertemuan ke-4.pdf'), 'bd 4 nama')
  assert.equal(t('kisi-kisi UTS basis data.pdf'), 'bd 8 nama')
  // lagi nggak ada kelas: jangan asal milih matkul pertama
  const libur = waktu('2026-10-11', '10:00'), M = ['Etika Profesi', 'Prinsip Organisasi dan Manajemen', 'Pendidikan Pancasila', 'Dasar-dasar Sistem Informasi', 'Matematika Dasar', 'Pengantar Kecerdasan Buatan', 'Interaksi Manusia dan Komputer', 'Pendidikan Agama Islam', 'Algoritma dan Pemrograman', 'Algoritma dan Pemrograman 2']
  const x = { ...d, matkul: M.map((nama, i) => ({ id: 'm' + i, nama, hari: 1, jam: '07:30' })) }, u = nama => t(nama, x, libur).split(' ')[0]
  assert.deepEqual(['IMG_3687.jpg', 'pengantar bisnis.pdf', 'algoritma.pdf', 'tugas ke 2.docx', 'Screenshot 2026-12-30.png'].map(u), ['', '', '', '', ''])
  assert.deepEqual(['PAI pert 3.pdf', 'materi agama.pdf', 'pancasila 2.pdf', 'IMK_P2.pptx', 'POM.pdf', 'DDSI minggu 1.pdf'].map(u), ['m7', 'm7', 'm2', 'm6', 'm1', 'm3'])
  assert.deepEqual(['Algoritma dan Pemrograman 2 p3.pdf', 'Algoritma dan Pemrograman pertemuan 2.pdf', 'AP2 P1.pdf'].map(u), ['m9', 'm8', 'm9'])
  // foldernya udah pasti: nama file cuma dipakai buat pertemuannya
  assert.equal(t('PAI pert 3.pdf', x, libur, 'm0'), 'm0 3 folder')
})
test('file yang mirip bisa gantiin yang lama', () => {
  assert.ok(['slide revisi.pdf', 'Slide (1).pdf', 'slide_v2.pdf', 'slide FINAL.pptx'].every(x => mirip('slide.pdf', x)))
  assert.ok(![['IMG_3687.jpg', 'IMG_3688.jpg'], ['BD P3.pdf', 'BD P4.pdf'], ['final.pdf', 'revisi.pdf'], ['slide.pdf', 'slide tambahan.pdf']].some(([a, b]) => mirip(a, b)))
  const b = id => ({ id, nama: id, ukuran: 1, matkul: 'bd', ke: 1, masuk: '' }), x = { ...d, dibuka: 'a', berkas: [b('a'), b('b')], materi: { 'bd:1': { file: ['a', 'b'], pilih: ['a', 'b'] } } }
  const h = gantiBerkas(x, [b('c')], new Map([['a', 'c']]))
  assert.deepEqual([h.berkas.map(y => y.id), h.dibuka, h.materi['bd:1']], [['b', 'c'], 'c', { file: ['c', 'b'], pilih: ['a', 'b'] }]) // pilih tetap yang lama, jadi ketahuan belum ikut
})
test('file terakhir dihapus, bahan belajarnya ikut', () => {
  const b = (id, ke) => ({ id, nama: id, ukuran: 1, matkul: 'bd', ke, masuk: '' }), m = file => ({ file, pilih: file })
  const x = { ...d, berkas: [b('a', 1), b('b', 1), b('c', 2)], materi: { 'bd:1': m(['a']), 'bd:2': m(['c']) } }
  assert.deepEqual(Object.keys({ ...x, ...hapusBerkas(x, 'c') }.materi), ['bd:1'])
  assert.deepEqual(Object.keys({ ...x, ...hapusBerkas(x, 'b') }.materi), ['bd:1', 'bd:2'])
  // sisa yang nggak pernah diringkas nggak boleh nampilin rangkuman file yang udah nggak ada
  assert.ok(materiKe(x, 'bd:1')); assert.equal(materiKe({ ...x, ...hapusBerkas(x, 'a') }, 'bd:1'), undefined)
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

test('libur', () => {
  const g = { ...d, mulai: '2027-02-22', berkas: [] } // genap UNEJ, minggu Lebaran 8 sampai 12 Maret libur penuh
  assert.deepEqual([1, 2, 3, 16].map(n => iso(jadwalKe(g, 2, '07:30', n))), ['2027-02-23', '2027-03-02', '2027-03-16', '2027-06-15'])
  assert.deepEqual(['2027-02-21', '2027-03-03', '2027-03-09', '2027-03-16', '2027-06-21'].map(t => minggu(g, waktu(t))), [0, 2, 2, 3, 17])
  assert.equal(kelasHari(g, waktu('2027-03-09')).length, 0)
  assert.equal(kelasHari(g, waktu('2027-03-16')).length, 2)
  assert.equal(kelasHari(d, waktu('2026-12-29')).length, 0) // semesternya udah lewat
  assert.equal(libur(waktu('2027-03-13'), g), 'Libur seminggu') // Sabtunya ikut
  assert.equal(libur(waktu('2027-03-16'), g), '')
  const sen = { ...bd, hari: 1 } // Senin 15 Maret cuti bersama: nomornya tetap, tapi nggak ditagih
  assert.equal(status(g, sen, 3, waktu('2027-04-01')), 'tanpa')
  assert.equal(status({ ...g, berkas: [{ matkul: 'bd', ke: 3 }] }, sen, 3, waktu('2027-04-01')), 'ada') // ada kelas pengganti
  const k = { ...g, libur: [{ dari: '2027-04-05', sampai: '2027-04-09' }] }
  assert.equal(iso(jadwalKe(k, 2, '07:30', 7)), '2027-04-20')
  assert.equal(iso(jadwalKe({ ...g, libur: [{ dari: '2027-02-22', sampai: '2037-02-22' }] }, 2, '07:30', 16)).length, 10) // salah ketik tahun nggak bikin macet
  assert.deepEqual(['2027-02-21', '2027-02-22', '2027-03-09', '2027-06-21', '2027-06-26'].map(t => liburSemester(g, waktu(t))), [true, false, false, false, true]) // 21 Juni masih masa UAS UNEJ
  assert.equal(liburSemester({ mulai: null }, kini), false)
  assert.deepEqual(['2026-12-18', '2026-12-19', '2026-12-30', '2027-02-22', '2027-06-25', '2027-06-26'].map(t => tawaran(waktu(t))?.nama), ['gasal', 'genap', 'genap', 'genap', 'genap', undefined])
  const gasal = { mulai: '2026-08-18' }, hari = waktu('2026-12-30')
  assert.deepEqual([kelar(gasal, hari), kelar(gasal, waktu('2026-12-18')), kelar(g, hari), kelar({ mulai: null }, hari)], [true, false, false, false])
  assert.deepEqual([masukLagi(gasal, hari), masukLagi(g, hari), masukLagi({ mulai: '2026-08-24' }, hari), masukLagi(g, waktu('2027-06-26')), masukLagi({ mulai: null }, hari)], ['2027-02-22', '2027-02-22', null, null, null])
  const baru = gantiSemester(k, null)
  assert.deepEqual([baru.libur, baru.arsip[0].libur], [undefined, k.libur])
})

test('habis semester ditanya masuk lagi kapan', () => {
  const k = { ...d, mulai: '2026-08-03' }, hari = waktu('2026-12-30') // kampus lain, tanggalnya nggak ada di daftar
  assert.deepEqual([tanyaMasuk(k, waktu('2026-11-20')), tanyaMasuk(k, hari), tanyaMasuk({ ...k, matkul: [] }, hari), tanyaMasuk({ ...k, tanyaLagi: '2027-01-06' }, hari), tanyaMasuk({ ...k, tanyaLagi: '2027-01-06' }, waktu('2027-01-06'))], [null, 'tanggal', null, null, 'tanggal'])
  const b = { ...k, berikut: '2027-02-01' }
  assert.deepEqual(['2026-12-30', '2027-01-31', '2027-02-01'].map(t => [tanyaMasuk(b, waktu(t)), liburSemester(b, waktu(t)), masukLagi(b, waktu(t))]), [[null, true, '2027-02-01'], [null, true, '2027-02-01'], ['mulai', false, '2027-02-01']])
  // semester baru nggak kebawa tanggal lama, dan buka arsip nggak ditanya lagi
  const baru = gantiSemester(b, null), lama = gantiSemester({ ...baru, mulai: '2027-02-01', matkul: [bd] }, baru.arsip[0].id)
  assert.deepEqual([baru.berikut, baru.arsip[0].berikut, lama.berikut, tanyaMasuk({ ...lama, berikut: undefined }, hari)], [undefined, '2027-02-01', '2027-02-01', null])
})
