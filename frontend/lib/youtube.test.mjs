import test from 'node:test'
import assert from 'node:assert/strict'
import { detik, idYoutube, linkVideo } from './youtube.ts'
import { susun } from './gemini.ts'

const ID = '9hE5-98ZeCg'
test('semua bentuk link YouTube kebaca', () => {
  for (const x of [`https://www.youtube.com/watch?v=${ID}`, `youtube.com/watch?list=PL1&v=${ID}&t=30s`, `https://youtu.be/${ID}?si=abc`, `https://m.youtube.com/watch?v=${ID}`, `https://www.youtube.com/shorts/${ID}`, `https://youtube.com/live/${ID}?feature=share`, `tolong ringkas https://youtu.be/${ID}, ya`]) assert.deepEqual(idYoutube(x), [ID], x)
  for (const x of ['', 'youtube', 'https://youtube.com/@kanal', 'https://www.youtube.com/playlist?list=PLabcdefghijk', 'https://youtu.be/pendek']) assert.deepEqual(idYoutube(x), [], x)
  assert.equal(idYoutube(`https://youtu.be/${ID} https://youtube.com/watch?v=${ID}`).length, 1)
})
test('menit jadi detik', () => {
  assert.equal(detik('03:15'), 195); assert.equal(detik('1:02:03'), 3723)
  assert.equal(linkVideo(ID, 195), `https://www.youtube.com/watch?v=${ID}&t=195s`)
})
test('video ikut dikirim, dari folder maupun dari link di obrolan', () => {
  const v = x => x.input.filter(i => i.type === 'video')
  const a = susun([{ dari: 'aku', teks: 'ringkas' }], [], [{ id: ID, nama: 'Kuliah 5' }])
  assert.deepEqual(v(a), [{ type: 'video', uri: linkVideo(ID), processing: 'auto' }])
  assert.match(a.input[0].text, /Kuliah 5/); assert.match(a.system_instruction, /dilampirkan/)
  // link lama tetap ikut di pertanyaan lanjutan, yang sama nggak dobel
  const b = susun([{ dari: 'aku', teks: `https://youtu.be/${ID}` }, { dari: 'skim', teks: 'oke' }, { dari: 'aku', teks: 'terus?' }], [], [{ id: ID, nama: 'x' }])
  assert.equal(v(b).length, 1)
  assert.equal(v(susun([{ dari: 'aku', teks: 'halo' }], [])).length, 0)
})
