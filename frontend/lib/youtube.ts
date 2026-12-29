// Link YouTube: cuma ID-nya yang disimpan, isi videonya ditonton langsung sama Gemini
const LINK = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^\s#]*?&)?v=|shorts\/|live\/|embed\/))([\w-]{11})(?![\w-])/gi
export const idYoutube = (teks: string) => [...new Set([...teks.matchAll(LINK)].map(x => x[1]))]
export const sahId = (id: string) => /^[\w-]{11}$/.test(id)
export const linkVideo = (id: string, detik = 0) => `https://www.youtube.com/watch?v=${id}${detik ? `&t=${detik}s` : ''}`
export const sampul = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`
// "1:02:03" atau "03:15" jadi detik
export const detik = (t: string) => t.split(':').reduce((a, x) => a * 60 + Number(x), 0)
