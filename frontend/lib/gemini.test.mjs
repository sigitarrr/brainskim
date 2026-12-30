import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BATAS, periksa, saring, susun } from './gemini.ts'
import { alasanUsang, bakalDibaca, muat, usang } from './obrol.ts'

const lewat = potong => new Response(new Blob([potong.join('')]).stream().pipeThrough(new TransformStream({ transform(x, c) { for (const b of x) c.enqueue(new Uint8Array([b])) } })).pipeThrough(saring())).text()
const d = x => `event: x\ndata: ${JSON.stringify(x)}\n\n`

test('cuma tulisan jawabannya yang diambil, walau datangnya per huruf', async () => {
  assert.equal(await lewat([d({ event_type: 'step.delta', delta: { type: 'thought_signature', signature: 'x' } }), d({ event_type: 'step.delta', delta: { type: 'text', text: 'Halo é ' } }), d({ event_type: 'step.delta', delta: { type: 'text', text: '👋' } }), 'event: done\ndata: [DONE]\n\n']), 'Halo é 👋')
  await assert.rejects(lewat([d({ event_type: 'error', error: { code: 'gateway_timeout' } })]))
  await assert.rejects(lewat(['data: [DONE]\n']))
})
test('pesan aneh ditolak', () => {
  for (const x of [null, {}, [], [{ dari: 'skim', teks: 'a' }], [{ dari: 'system', teks: 'a' }], [{ dari: 'aku', teks: ' ' }], [{ dari: 'aku', teks: 'a'.repeat(BATAS.teks + 1) }]]) assert.equal(periksa(x), null)
  assert.equal(periksa([{ dari: 'aku', teks: 'hai' }]).length, 1)
})
test('tanpa file tetap jalan, dengan file dilampirkan', () => {
  assert.deepEqual(susun([{ dari: 'aku', teks: 'hai' }], []).input, [{ type: 'text', text: 'hai' }])
  const [, foto, , catatan] = susun([{ dari: 'aku', teks: 'hai' }], [{ nama: 'a.jpg', data: 'eA==' }, { nama: 'b.txt', data: Buffer.from('é').toString('base64') }]).input
  assert.deepEqual([foto.type, foto.mime_type, catatan], ['image', 'image/jpeg', { type: 'text', text: 'é' }])
  assert.equal(susun([{ dari: 'aku', teks: 'hai' }], [{ nama: 'a.pdf', data: 'eA==' }]).input[1].mime_type, 'application/pdf')
})
test('file yang dikirim nggak lewat batas, terbaru duluan', () => {
  const b = (id, ukuran, masuk) => ({ id, ukuran, masuk })
  assert.deepEqual(muat([b('a', 5e6, '1'), b('b', 15e6, '2'), b('c', 1e6, '3')]).map(x => x.id), ['c', 'b'])
})
test('file yang diringkas', () => {
  const b = (id, masuk, ukuran = 1) => ({ id, nama: id, ukuran, matkul: 'bd', ke: 1, masuk }), d = { berkas: [b('b10', '1'), b('b2', '1'), b('a', '2')] }, id = (x, ...l) => bakalDibaca(x, 'bd:1', ...l).map(y => y.id)
  assert.deepEqual(id(d), ['b2', 'b10', 'a']) // yang barengan urut namanya, terus yang nyusul
  assert.deepEqual(id(d, ['b10']), ['b2', 'a'])
  assert.deepEqual(id({ berkas: [d.berkas[0]] }, ['b10']), ['b10']) // tinggal yang nggak dicentang: tetap dibaca
  const m = { file: ['b2', 'a'], pilih: ['b2', 'a'], lewati: ['b10'] }
  assert.equal(usang(d, 'bd:1', m), false); assert.equal(alasanUsang(d, 'bd:1', m), '')
  assert.match(alasanUsang({ berkas: [...d.berkas, b('c', '3')] }, 'bd:1', m), /^1 file belum ikut/)
  assert.match(alasanUsang({ berkas: d.berkas.slice(0, 2) }, 'bd:1', m), /dihapus/)
  assert.match(alasanUsang(d, 'bd:1', { ...m, file: ['b2'] }), /nggak kebuka/)
})
