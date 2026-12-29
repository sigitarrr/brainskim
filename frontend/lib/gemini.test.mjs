import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BATAS, periksa, saring, susun } from './gemini.ts'
import { muat } from './obrol.ts'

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
