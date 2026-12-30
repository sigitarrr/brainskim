import assert from 'node:assert/strict'
import { test } from 'node:test'
import { laju, potong } from './alir.ts'

test('potong: kata utuh, tanda yang belum lengkap disembunyiin', () => {
  assert.equal(potong('Halo dunia', 7), 'Halo')
  assert.equal(potong('Halo dunia', 10), 'Halo dunia')
  assert.equal(potong('Ini **tebal banget** ya', 12), 'Ini **tebal**')
  assert.equal(potong('Pakai `let a` ya', 10), 'Pakai `let`')
  assert.equal(potong('Isi.\n\n## Judul', 8), 'Isi.')
  assert.equal(potong('Isi.\n- satu', 6), 'Isi.')
  assert.equal(potong('Isi.\nSoal 1: apa', 11), 'Isi.')
  assert.equal(potong('```js\nlet a = 1', 15), '```js\nlet a = 1')
  assert.ok(potong('a'.repeat(90), 60).length === 60) // kata kepanjangan nggak bikin macet
  const t = 'Satu **dua** `tiga`\n\n- empat\n- lima\n\n```js\nx\n```\nSoal: enam?'
  assert.equal(potong(t, t.length), t)
})

// 5 detik gumpalan 300 huruf tiap 0,8 detik: nggak ada lompatan besar, dan habisnya nggak lama sesudah kiriman terakhir
test('laju: halus tapi nggak ketinggalan', () => {
  let ada = 0, n = 0, v = 0, lompat = 0, beres = 0
  for (let ms = 0; ms < 8000 && !beres; ms += 16) {
    if (ms <= 4800 && ms % 800 === 0) ada += 300
    const selesai = ms > 4800
    v = laju(v, ada - n, 16, selesai)
    const m = Math.min(ada, n + v * .016)
    lompat = Math.max(lompat, m - n); n = m
    if (selesai && n >= ada) beres = ms
  }
  assert.ok(lompat < 25, `lompat ${lompat}`)
  assert.ok(beres && beres - 4800 < 900, `beres ${beres}`)
})
