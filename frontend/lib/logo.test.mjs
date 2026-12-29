import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bagiLogo, semuaLogo } from './logo.ts'

const bagi = (...nama) => [...nama.keys()].map((_, i) => bagiLogo(nama.map((nama, i) => ({ id: String(i), nama }))).get(String(i)))
const logoUntuk = nama => bagi(nama)[0]

test('logo cocok sama nama matkulnya', () => {
  for (const [nama, logo] of Object.entries({
    'Basis Data': 'tabung', 'Struktur Data': 'kode', 'Keamanan Data dan Informasi': 'gembok', 'Pemrograman Web': 'web', 'Pemrograman Mobile': 'hp', 'Algoritma dan Pemrograman': 'kode',
    'Interaksi Manusia dan Komputer': 'hp', 'Statistika': 'grafik', 'Matematika Diskrit': 'hitung', 'Manajemen Proyek': 'papan', 'Analisis Sistem': 'alur', 'Sistem Operasi': 'chip',
    'Jaringan Komputer': 'jaringan', 'Kewirausahaan': 'toko', 'Etika Profesi': 'timbangan', 'Pendidikan Pancasila': 'bendera', 'Pendidikan Agama Islam': 'lentera', 'Bahasa Inggris': 'obrolan',
    'Metodologi Penelitian': 'kaca', 'Kecerdasan Buatan': 'robot', 'Himpunan': 'orang', 'Pengantar Akuntansi': 'koin', 'Kimia Dasar': 'labu',
  })) assert.equal(logoUntuk(nama), logo, nama)
  assert.equal(logoUntuk('Zzyzx'), logoUntuk(' zzyzx '))
  assert.ok(semuaLogo.includes(logoUntuk('')))
})
test('logo yang udah dipakai nggak dipakai lagi', () => {
  const web = bagi('Pemrograman Web', 'Pemrograman Web Lanjut', 'Praktikum Web', 'Struktur Data')
  assert.equal(web[0], 'web')
  assert.equal(web[3], 'kode') // yang pas nggak keambil sama pengganti
  assert.equal(new Set(web).size, 4)
  assert.equal(new Set(bagi(...Array.from({ length: semuaLogo.length }, () => 'Basis Data'))).size, semuaLogo.length)
  assert.ok(bagi(...Array.from({ length: semuaLogo.length + 3 }, () => 'abc')).every(Boolean)) // habis pun tetap dapat
})
