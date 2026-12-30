// Jalan ke Backblaze B2, tempat file asli disimpan. Cuma dipakai di server, kuncinya nggak pernah sampai ke browser.
// Browser dikasih link sementara yang cuma berlaku buat satu file, jadi filenya nggak lewat server kita.
import { createHash, createHmac } from 'node:crypto'

const e = (s: string) => encodeURIComponent(s).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase())
const tanda = (k: string | Buffer, s: string) => createHmac('sha256', k).update(s).digest()
export const adaB2 = () => ['B2_KUNCI_ID', 'B2_KUNCI', 'B2_ALAMAT', 'B2_TEMPAT'].every(k => process.env[k])

// Link bertanda tangan (AWS Signature V4). ukuran: B2 nolak kalau yang dikirim besarnya beda dari yang udah disetujuin.
export function link(cara: 'GET' | 'PUT' | 'DELETE', nama = '', { ukuran, cari = {}, detik = 600, kini = new Date() }: { ukuran?: number; cari?: Record<string, string>; detik?: number; kini?: Date } = {}) {
  const { B2_KUNCI_ID: id, B2_KUNCI: rahasia, B2_ALAMAT: alamat, B2_TEMPAT: tempat } = process.env as Record<string, string>
  const waktu = kini.toISOString().replace(/[-:]|\.\d{3}/g, ''), hari = waktu.slice(0, 8), daerah = alamat.split('.')[1], lingkup = `${hari}/${daerah}/s3/aws4_request`
  const kepala = ukuran === undefined ? 'host' : 'content-length;host', jalan = `/${tempat}${nama && '/' + nama.split('/').map(e).join('/')}`
  const isi = Object.entries({ ...cari, 'X-Amz-Algorithm': 'AWS4-HMAC-SHA256', 'X-Amz-Credential': `${id}/${lingkup}`, 'X-Amz-Date': waktu, 'X-Amz-Expires': String(detik), 'X-Amz-SignedHeaders': kepala })
    .map(([k, v]) => `${e(k)}=${e(v)}`).sort().join('&')
  const minta = [cara, jalan, isi, ...(ukuran === undefined ? [] : [`content-length:${ukuran}`]), `host:${alamat}`, '', kepala, 'UNSIGNED-PAYLOAD'].join('\n')
  const kunci = [hari, daerah, 's3', 'aws4_request'].reduce<string | Buffer>((k, s) => tanda(k, s), 'AWS4' + rahasia)
  const cap = tanda(kunci, ['AWS4-HMAC-SHA256', waktu, lingkup, createHash('sha256').update(minta).digest('hex')].join('\n')).toString('hex')
  return `https://${alamat}${jalan}?${isi}&X-Amz-Signature=${cap}`
}

export async function daftar(awalan: string) {
  const hasil: Record<string, number> = {}
  for (let lanjut = ''; ;) {
    const r = await fetch(link('GET', '', { cari: { 'list-type': '2', prefix: awalan, ...(lanjut && { 'continuation-token': lanjut }) } }), { cache: 'no-store' }), x = await r.text()
    if (!r.ok) throw new Error(`B2 ${r.status} ${/<Code>(.*?)</.exec(x)?.[1]}`)
    for (const [, c] of x.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) hasil[/<Key>(.*?)</.exec(c)![1]] = Number(/<Size>(\d+)/.exec(c)![1])
    lanjut = (/<NextContinuationToken>(.*?)</.exec(x)?.[1] ?? '').replaceAll('&amp;', '&')
    if (!lanjut) return hasil
  }
}
export async function hapus(nama: string[]) {
  for (let i = 0; i < nama.length; i += 10) for (const r of await Promise.all(nama.slice(i, i + 10).map(n => fetch(link('DELETE', n), { method: 'DELETE' })))) if (!r.ok && r.status !== 404) throw new Error(`B2 ${r.status}`)
}
