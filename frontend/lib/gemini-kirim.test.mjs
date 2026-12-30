import test from 'node:test'
import assert from 'node:assert/strict'
import { kirimGemini } from './gemini-kirim.ts'
import { CADANGAN, MODEL, saring } from './gemini.ts'

const huruf = 'data: {"index":1,"delta":{"text":"halo","type":"text"},"event_type":"step.delta"}\n\n'
const error = 'data: {"error":{"code":"service_unavailable"},"event_type":"error"}\n\n'
let jam = Date.now()
Date.now = () => jam
async function coba(...jawab) {
  jam += 6 * 60_000 // lewatin masa istirahat model utama
  return kirim(...jawab)
}
async function kirim(...jawab) {
  const asli = fetch, log = console.error, model = []
  globalThis.fetch = async (_, o) => { model.push(JSON.parse(o.body).model); const [status, isi] = jawab.shift(); return new Response(isi, { status }) }
  console.error = () => {}
  try {
    const r = await kirimGemini({ model: MODEL }, new AbortController().signal, 'ditolak')
    return { model, status: r.status, teks: r.ok ? await new Response(r.body.pipeThrough(saring())).text() : (await r.json()).pesan }
  } finally { globalThis.fetch = asli; console.error = log }
}

test('model utama jawab, cadangan nggak dipanggil', async () => assert.deepEqual(await coba([200, ': keep-alive\n\n' + huruf + huruf]), { model: [MODEL], status: 200, teks: 'halohalo' }))
test('penuh, jatah habis, atau error sebelum ada huruf pindah ke cadangan', async () => {
  for (const awal of [[503, '{}'], [429, '{}'], [200, error], [200, '']]) assert.deepEqual(await coba(awal, [200, huruf]), { model: [MODEL, CADANGAN[0]], status: 200, teks: 'halo' })
})
test('kunci salah atau file ditolak nggak dicoba dua kali', async () => {
  assert.equal((await coba([403, '{}'])).model.length, 1)
  assert.deepEqual(await coba([400, '{}']), { model: [MODEL], status: 502, teks: 'ditolak' })
})
test('semuanya gagal', async () => {
  assert.match((await coba([503, '{}'], [503, '{}'], [200, error])).teks, /sibuk/)
  assert.equal((await coba([503, '{}'], [503, '{}'], [429, '{}'])).status, 429)
})
test('habis penuh, 5 menit langsung ke cadangan', async () => {
  await coba([503, '{}'], [200, huruf])
  assert.deepEqual((await kirim([200, huruf])).model, [CADANGAN[0]])
  assert.deepEqual((await coba([200, huruf])).model, [MODEL])
})
test('putus di tengah jawaban: yang berikutnya pindah model', async () => {
  await assert.rejects(coba([200, new ReadableStream({ async start(c) { for (const x of [huruf, error]) { c.enqueue(new TextEncoder().encode(x)); await new Promise(r => setTimeout(r, 5)) } c.close() } })]))
  assert.deepEqual((await kirim([200, huruf])).model, [CADANGAN[0]])
})
