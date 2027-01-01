import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pakaiJatah } from './jatah.ts'

Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: 'https://db.contoh', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'tes', SUPABASE_KUNCI_RAHASIA: 'tes' })
const huruf = new TextEncoder()
// Balikin jatah yang kepakai sesudah satu permintaan
async function coba(t, aliran, { sah, batal } = {}) {
  let n = 0
  t.mock.method(globalThis, 'fetch', async u => {
    if (String(u).endsWith('/user')) return Response.json({ id: 'orang-nomor-satu' })
    if (String(u).endsWith('/pakai_skim')) { n++; return Response.json(true) }
    n--
    return new Response(null, { status: 204 })
  })
  const henti = new AbortController()
  const r = await pakaiJatah(new Request('https://contoh.id', { headers: { authorization: 'Bearer x' }, signal: henti.signal }), async () => new Response(new ReadableStream(aliran)), sah)
  if (batal) henti.abort()
  const teks = await r.text().catch(() => 'putus')
  return { n, teks }
}
const utuh = { start(c) { c.enqueue(huruf.encode('ha')); c.enqueue(huruf.encode('lo')); c.close() } }
const putus = { n: 0, pull(c) { if (this.n++) c.error(new Error('gemini')); else c.enqueue(huruf.encode('ha')) } }

test('jawaban utuh kehitung satu', async t => assert.deepEqual(await coba(t, utuh), { n: 1, teks: 'halo' }))
test('isinya nggak kepakai, jatahnya balik', async t => assert.deepEqual(await coba(t, utuh, { sah: x => x !== 'halo' }), { n: 0, teks: 'halo' }))
test('putus di tengah, jatahnya balik', async t => assert.deepEqual(await coba(t, { ...putus }), { n: 0, teks: 'putus' }))
test('dihentiin orangnya tetap kehitung', async t => assert.deepEqual(await coba(t, { ...putus }, { batal: true }), { n: 1, teks: 'putus' }))
