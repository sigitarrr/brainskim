// Buat ngelihat tampilan email waktu ngoding: localhost:3000/contoh-email. Di web yang udah online halaman ini nggak ada.
import type { Data } from '@/lib/data'
import { emailHariIni, susunEmail } from '@/lib/email'
import { waktu } from '@/lib/tanggal'

const t = (id: string, nama: string, matkul: string, tgl: string, kelompok = false) => ({ id, nama, matkul, tgl, jam: '23:59', kelompok, selesai: null })
const DATA: Data = {
  nama: 'Rara', mulai: '2027-02-22', berkas: [],
  matkul: [{ id: 'bd', nama: 'Basis Data', hari: 2, jam: '07:30' }, { id: 'st', nama: 'Statistika', hari: 1, jam: '09:30' }],
  tugas: [t('a', 'Laporan praktikum', 'bd', '2027-04-07'), t('b', 'Kuis regresi', 'st', '2027-04-08'), t('c', 'Makalah kelompok', 'bd', '2027-04-10', true)],
}
const HARI = { rekap: ['2027-04-04', 'Minggu, kalau ada deadline atau materi yang belum masuk'], dekat: ['2027-04-06', 'Sehari sebelum deadline, kalau belum dikumpulin'], masuk: ['2027-02-15', 'Seminggu sebelum semester mulai'] }

export function GET(req: Request) {
  if (process.env.NODE_ENV === 'production') return new Response('Nggak ada', { status: 404 })
  const { origin, searchParams } = new URL(req.url), jenis = searchParams.get('jenis')
  let html
  if (jenis && Object.hasOwn(HARI, jenis)) {
    const kini = waktu(HARI[jenis as keyof typeof HARI][0], '18:00')
    html = susunEmail(emailHariIni(DATA, kini)!, DATA, kini, origin).html
  } else html = `<!doctype html><html lang="id"><meta name="viewport" content="width=device-width"><title>Contoh email</title><body style="margin:0;padding:20px;background:#FAF8F0;font:700 15px Arial;display:flex;flex-wrap:wrap;gap:20px;justify-content:center">${Object.entries(HARI).map(([j, [, x]]) => `<div style="width:400px;max-width:100%"><p style="min-height:36px;margin:0 0 10px">${x}</p><iframe src="/contoh-email?jenis=${j}" title="${j}" style="width:100%;height:900px;border:3px solid #111;border-radius:16px;box-sizing:border-box"></iframe></div>`).join('')}`
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } })
}
