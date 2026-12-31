import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dicatat, emailHariIni, susunEmail } from './email.ts'
import { tambah, waktu } from './tanggal.ts'

const t = (id, tgl, x) => ({ id, nama: 'Tugas ' + id, matkul: 'bd', tgl, jam: '23:59', kelompok: false, selesai: null, ...x })
const bd = { id: 'bd', nama: 'Basis Data', hari: 2, jam: '07:30' }
const d = { nama: 'A', mulai: '2027-02-22', matkul: [bd], berkas: Array.from({ length: 16 }, (_, i) => ({ id: 'f' + i, nama: 'x.pdf', ukuran: 1, matkul: 'bd', ke: i + 1, masuk: '' })), tugas: [] }
// jalanin tiap hari jam 18.00, balikin hari yang dapet email
function jalan(d, dari, hari) {
  const sudah = [], hasil = []
  for (let i = 0; i < hari; i++) { const kini = tambah(waktu(dari, '18:00'), i), e = emailHariIni(d, kini, sudah); if (e) { sudah.push(...dicatat(e, kini)); hasil.push([i, e.jenis, ...e.tugas?.map(x => x.id) ?? []]) } }
  return hasil
}
test('email jarang tapi nggak ada deadline yang kelewat', () => {
  const senin = '2027-04-05'
  assert.deepEqual(jalan(d, senin, 14), []) // nggak ada apa-apa = nggak ada email
  assert.deepEqual(jalan({ ...d, tugas: [t('a', '2027-04-07')] }, senin, 7), [[1, 'dekat', 'a']])
  assert.deepEqual(jalan({ ...d, tugas: [t('a', '2027-04-07', { selesai: '2027-04-05T00:00:00Z' })] }, senin, 7), [])
  // deadline tiap hari dua minggu: paling banyak 4 email seminggu, semuanya kesebut sebelum harinya
  const penuh = { ...d, tugas: Array.from({ length: 14 }, (_, i) => t('h' + i, `2027-04-${String(6 + i).padStart(2, '0')}`)) }, h = jalan(penuh, senin, 14)
  assert.ok(h.filter(x => x[0] < 7).length <= 4 && h.filter(x => x[0] >= 7).length <= 4, JSON.stringify(h))
  for (const [i, x] of penuh.tugas.entries()) assert.ok(h.some(([hari, , ...id]) => id.includes(x.id) && i + 1 - hari >= 1 && i + 1 - hari <= 2), x.id)
})
test('rekap dan libur', () => {
  const minggu = waktu('2027-04-04', '18:00')
  assert.deepEqual(emailHariIni({ ...d, berkas: [] }, minggu).bolong.map(x => x.n), [5]) // minggu Lebaran dilewati
  assert.equal(emailHariIni({ ...d, berkas: [] }, waktu('2027-07-04', '18:00')), null) // libur semester nggak nagih materi
  assert.deepEqual([emailHariIni(d, waktu('2027-02-15', '18:00'))?.jenis, emailHariIni({ ...d, mulai: '2026-08-18' }, waktu('2027-02-15', '18:00'))?.mulai, emailHariIni(d, waktu('2027-02-16', '18:00'))], ['masuk', '2027-02-22', null])
})
test('isi email aman', () => {
  const x = { ...d, nama: '<b>', tugas: [t('a', '2027-04-07', { nama: '<img src=x onerror=alert(1)>' })] }, kini = waktu('2027-04-06', '18:00')
  const { html, polos, subjek } = susunEmail(emailHariIni(x, kini), x, kini, 'https://contoh.id')
  assert.ok(!html.includes('<img src=x') && !html.includes('<b>') && html.includes('https://contoh.id/dashboard') && polos.includes('https://contoh.id/dashboard'))
  assert.equal(subjek, 'Besok: <img src=x onerror=alert(1)>') // judul email teks biasa
  assert.ok(html.length < 100_000) // Gmail motong di 102 KB
})
test('kuis nggak dibilang dikumpulin', () => {
  const kini = waktu('2027-04-06', '18:00'), polos = nama => { const x = { ...d, tugas: [t('a', '2027-04-07', { nama, jam: '07:30' })] }; return susunEmail(emailHariIni(x, kini), x, kini, 'https://contoh.id').polos }
  assert.ok(polos('Kuis Basis Data').includes('Kuis Basis Data besok jam 07.30.'))
  assert.ok(polos('Laporan kuisioner').includes('Laporan kuisioner dikumpulin paling telat 07.30.'))
})
