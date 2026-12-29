import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bacaJadwal, gabung, susunFoto } from './jadwal.ts'
import { rapikan } from './data.ts'

const baca = x => bacaJadwal(JSON.stringify({ matkul: x }))
test('hasil foto dicek satu-satu', () => {
  assert.equal(bacaJadwal('bukan json'), null)
  assert.equal(bacaJadwal('null'), null)
  assert.equal(bacaJadwal('{"matkul":3}'), null)
  assert.deepEqual(baca([null, 3, { nama: ' ' }, { nama: ' Basis  Data ', hari: 'Selasa', jam: '7.30' }]), { matkul: [{ nama: 'Basis Data', hari: 2, jam: '07:30' }], ragu: [] })
  assert.deepEqual(baca([{ nama: 'A', hari: 'Senin', jam: '07.30', sampai: '10.00' }, { nama: 'B', hari: 'Senin', jam: '13:00', sampai: '09:00' }]).matkul.map(m => m.sampai), ['10:00', undefined])
  // yang nggak kebaca ditandain, yang dobel persis dibuang, yang namanya sama harinya beda dikasih nomor
  const h = baca([{ nama: 'A', hari: 'Senin', jam: '99' }, { nama: 'B', hari: 'Hari', jam: '09:00' }, { nama: 'C', hari: 'Rabu', jam: '10:00' }, { nama: 'c', hari: 'Rabu', jam: '10:00' }, { nama: 'C', hari: 'Kamis', jam: '10:00' }])
  assert.deepEqual(h.matkul.map(m => [m.nama, m.hari]), [['A', 1], ['B', null], ['C', 3], ['C 2', 4]])
  assert.deepEqual(h.ragu, ['A', 'B'])
  assert.equal(baca(Array.from({ length: 50 }, (_, i) => ({ nama: 'x'.repeat(60) + i, hari: 'Senin', jam: `${i % 24}:00` }))).matkul.every(m => m.nama.length <= 40), true)
})
test('digabung tanpa ganti id folder lama', () => {
  const r = gabung([{ id: '1', nama: 'Basis Data', hari: 1, jam: '07:30' }, { id: '2', nama: '', hari: 1, jam: '07:30' }, { id: '3', nama: 'Himpunan', hari: null, jam: '07:30' }], [{ nama: 'basis data', hari: 2, jam: '09:00' }, { nama: 'Web', hari: 3, jam: '13:00' }], () => 'baru')
  assert.deepEqual(r.map(m => [m.id, m.hari, m.jam]), [['1', 2, '09:00'], ['3', null, '07:30'], ['baru', 3, '13:00']])
})
test('foto dan PDF beda jenis kirimannya', () => {
  assert.deepEqual(['image/png', 'application/pdf'].map(m => susunFoto('x', m).input[0].type), ['image', 'document'])
})
test('file folder tanpa jadwal ikut pindah waktu foldernya dikasih hari', () => {
  const b = (id, matkul, ke) => ({ id, nama: 'x.pdf', ukuran: 1, matkul, ke, masuk: '' })
  const d = { nama: 'A', mulai: '2026-08-24', tugas: [], matkul: [{ id: 'a', nama: 'A', hari: 2, jam: '07:30' }, { id: 'o', nama: 'O', hari: null, jam: '07:30' }], berkas: [b('1', 'a', 0), b('2', 'a', 3), b('3', 'o', 0)] }
  assert.deepEqual(rapikan(d, new Date(2026, 9, 6, 11)).berkas.map(x => x.ke), [7, 3, 0])
})
