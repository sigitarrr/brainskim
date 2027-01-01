import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dariTabel, petakan, susun } from './baris.ts'
import { sudahDiingetin } from './email.ts'
import { kirimSemua } from './pengirim.ts'

test('deadline yang diundur diingetin lagi', () => {
  const diingetin = '2027-04-06T11:10:00.000Z'
  assert.deepEqual(sudahDiingetin([{ id: 'a', tgl: '2027-04-08', diingetin }, { id: 'b', tgl: '2027-04-20', diingetin }, { id: 'c', tgl: '2027-04-07', diingetin: null }]), ['a'])
})

test('ngirim ke orang yang tepat, sekali aja', async () => {
  process.env.TZ = 'UTC' // kayak di Vercel
  Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: 'https://db.contoh', SUPABASE_KUNCI_RAHASIA: 'tes', RESEND_API_KEY: 'tes', WEB_ALAMAT: 'https://contoh.id/', EMAIL_DARI: 'BrainSkim <tes@contoh.id>' })
  const orang = (id, x) => ({ id, nama: 'Orang ' + id, kampus: null, semester_buka: 's' + id, setelan: {}, email_nyala: true, ...x })
  const tugas = (id, pengguna, x) => ({ id, pengguna, semester: 's' + pengguna, matkul: 'm' + pengguna, nama: 'Tugas ' + id, tgl: '2027-04-07', jam: '23:59:00', kelompok: false, selesai: null, diingetin: null, ...x })
  const tabel = {
    pengguna: [orang('a'), orang('b'), orang('c'), orang('d'), orang('e', { email_nyala: false }), orang('f')],
    semester: 'abcdef'.split('').map(p => ({ id: 's' + p, pengguna: p, nomor: 4, mulai: '2027-02-22', berikut: null, libur: [], tanpa: [], dibuka: null })),
    matkul: 'abcdef'.split('').map(p => ({ id: 'm' + p, pengguna: p, semester: 's' + p, nama: 'Matkul ' + p, hari: 2, jam: '07:30:00', sampai: null, acara: {} })),
    // a: dapet. b: udah diingetin. c: udah dikumpulin. d: Resend nolak. e: saklarnya mati. f: emailnya belum dipastiin
    tugas: [tugas('1', 'a'), tugas('9', 'a', { semester: 'lama', nama: 'Semester lama' }), tugas('2', 'b', { diingetin: '2027-04-05T11:00:00Z' }), tugas('3', 'c', { selesai: '2027-04-06T00:00:00Z' }), tugas('4', 'd'), tugas('5', 'e'), tugas('6', 'f')],
    berkas: [],
  }
  const kirim = [], asli = globalThis.fetch, galat = console.error, cap = new Set()
  console.error = () => {}
  globalThis.fetch = async (u, o) => {
    const url = new URL(u?.url ?? u), jawab = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json' } })
    if (url.pathname === '/auth/v1/admin/users') return jawab({ users: 'abcdef'.split('').map(id => ({ id, email: id + '@contoh.id', email_confirmed_at: id === 'f' ? null : '2027-01-01' })) })
    if (url.host === 'api.resend.com') {
      const b = JSON.parse(o.body), k = o.headers['Idempotency-Key']
      if (b.to[0] === 'd@contoh.id') return jawab({ name: 'validation_error' }, 403)
      if (!cap.has(k)) kirim.push(b)
      cap.add(k)
      return jawab({ id: 'x' })
    }
    const nama = url.pathname.split('/').pop()
    const cocok = tabel[nama].filter(x => [...url.searchParams].every(([k, v]) => ['select', 'order', 'offset', 'limit'].includes(k) || (v.startsWith('eq.') ? String(x[k]) === v.slice(3) : v === 'is.null' ? x[k] === null : v.startsWith('in.(') ? v.slice(4, -1).split(',').includes(x[k]) : assert.fail(k + v))))
    if (o?.method === 'PATCH') cocok.forEach(x => Object.assign(x, JSON.parse(o.body)))
    return jawab(cocok)
  }
  try {
    // 11.05 UTC tanggal 6 = 18.05 WIB, jadi tanggal 7 itu besok
    const kini = new Date('2027-04-06T11:05:00Z')
    assert.deepEqual(await kirimSemua(kini), { terkirim: 1, kosong: 3, gagal: 1, jatahHabis: false })
    assert.deepEqual(kirim.map(x => [x.to, x.subject]), [[['a@contoh.id'], 'Besok: Tugas 1']])
    assert.ok(kirim[0].html.includes('https://contoh.id/dashboard') && kirim[0].html.includes('Matkul a') && !kirim[0].html.includes('Semester lama'))
    assert.equal(tabel.tugas[0].diingetin, kini.toISOString())
    assert.equal(tabel.tugas.find(x => x.id === '4').diingetin, null) // yang gagal nggak ditandain, jadi masih bisa dicoba lagi
    await kirimSemua(kini)
    assert.equal(kirim.length, 1)
    // 17.30 UTC = udah lewat tengah malam di Jakarta, jadi tugas tanggal 8 itu besok
    tabel.tugas = [tugas('7', 'a', { tgl: '2027-04-08' })]
    await kirimSemua(new Date('2027-04-06T17:30:00Z'))
    assert.equal(kirim[1].subject, 'Besok: Tugas 7')
  } finally { globalThis.fetch = asli; console.error = galat }
})

test('saklar email ikut kesimpan ke akun dan balik lagi', () => {
  const d = { nama: 'A', idSem: 's', mulai: null, matkul: [], tugas: [], berkas: [] }
  for (const mati of [true, undefined]) {
    const b = petakan({ ...d, emailMati: mati }), p = b.get('pengguna')
    assert.equal(p.isi.email_nyala, !mati)
    p.isi = dariTabel('pengguna', p.isi)
    assert.equal(susun(b, null).emailMati, mati)
  }
})
