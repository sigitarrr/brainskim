// Email pengingat: kapan dikirim dan tampilannya. Yang ngirim lib/pengirim.ts.
import { batas, belum, belumMasuk, type Data, type Matkul, type Tugas } from './data.ts'
import { beda, HARI, hariKe, liburSemester, masukLagi, pendek, titik, waktu } from './tanggal.ts'

// Dicek sekali sehari jam 18.00, paling banyak satu email.
// Jamnya ikut jam server. lib/pengirim.ts yang mastiin itu Asia/Jakarta.
// rekap: Minggu, isinya seminggu ke depan. dekat: ada yang dikumpulin besok, lusa sekalian disebut. masuk: seminggu sebelum kuliah lagi.
export type Email = { jenis: 'dekat' | 'rekap'; tugas: Tugas[]; bolong: { m: Matkul; n: number }[] } | { jenis: 'masuk'; mulai: string }

// sudah: id tugas yang udah disebut di email H-1 atau H-2, biar nggak diulang besoknya
export function emailHariIni(d: Data, kini: Date, sudah: string[] = []): Email | null {
  const lagi = masukLagi(d, kini)
  if (lagi && beda(waktu(lagi), kini) === 7) return { jenis: 'masuk', mulai: lagi }
  const antara = (n: number) => belum(d).filter(t => { const s = beda(batas(t), kini); return s >= 1 && s <= n })
  if (hariKe(kini) === 7) {
    const tugas = antara(7), bolong = liburSemester(d, kini) ? [] : belumMasuk(d, kini)
    return tugas.length || bolong.length ? { jenis: 'rekap', tugas, bolong } : null
  }
  const tugas = antara(2).filter(t => !sudah.includes(t.id))
  return tugas.some(t => beda(batas(t), kini) === 1) ? { jenis: 'dekat', tugas, bolong: [] } : null
}
// tugas yang habis email ini nggak perlu diingetin lagi
export const dicatat = (e: Email, kini: Date) => e.jenis === 'masuk' ? [] : e.tugas.filter(t => beda(batas(t), kini) <= 2).map(t => t.id)
// Yang deadline-nya diundur jauh habis masuk email dianggap belum pernah, biar diingetin lagi
export const sudahDiingetin = (t: { id: string; tgl: string; diingetin: string | null }[]) => t.filter(x => x.diingetin && beda(waktu(x.tgl), new Date(x.diingetin)) <= 2).map(x => x.id)

const aman = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const T = '#111111', BESAR = `font-family:'Arial Black',Arial,sans-serif;font-weight:900`, ISI = 'font-family:Arial,Helvetica,sans-serif'
const TIMBUL = `border:3px solid ${T};border-right-width:7px;border-bottom-width:7px` // Gmail nggak nampilin box-shadow
const kotak = (isi: string, warna = '#FFFFFF', jarak = '22px') => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;margin-bottom:16px"><tr><td bgcolor="${warna}" style="background:${warna};${TIMBUL};border-radius:20px;padding:${jarak}">${isi}</td></tr></table>`
// Tombol utamanya di kotak paling atas, tebal kayak bisa ditekan, warnanya beda dari kotaknya
const tombol = (ke: string, teks: string, warna: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate"><tr><td align="center" bgcolor="${warna}" style="background:${warna};border:3px solid ${T};border-right-width:7px;border-bottom-width:9px;border-radius:18px"><a href="${ke}" style="display:block;padding:19px 10px;${BESAR};font-size:21px;line-height:25px;color:${T};text-decoration:none">${teks}</a></td></tr></table>`
const baris = (b: { angka: string; warna: string; judul: string; teks: string; ke: string }, i: number) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate${i ? ';margin-top:14px' : ''}"><tr><td width="52" valign="top"><table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:separate"><tr><td width="46" height="46" align="center" bgcolor="${b.warna}" style="background:${b.warna};width:46px;height:46px;border:3px solid ${T};border-radius:12px;${BESAR};font-size:20px;color:${T}">${b.angka}</td></tr></table></td><td style="padding-left:14px;${ISI};font-size:15px;line-height:21px;color:${T}"><a href="${b.ke}" style="color:${T};text-decoration:none"><strong style="font-size:17px">${aman(b.judul)}</strong><br>${aman(b.teks)}</a></td></tr></table>`

// alamat: web BrainSkim tanpa garis miring di belakang. Gambar dan tombolnya butuh alamat lengkap.
export function susunEmail(e: Email, d: Data, kini: Date, alamat: string) {
  const nama = (t: Tugas) => d.matkul.find(m => m.id === t.matkul)?.nama ?? 'Di luar matkul'
  const kapan = (t: Tugas) => { const n = beda(batas(t), kini); return `${n === 1 ? 'besok' : n === 2 ? 'lusa' : HARI[hariKe(batas(t)) - 1]} ${titik(t.jam)}` }
  let subjek, besar, teks, warna, warnaTombol, semangat, ajakan, ke = '/dashboard', isi: { judul: string; b: Parameters<typeof baris>[0][] }[] = []
  if (e.jenis === 'masuk') {
    const hari = `${HARI[hariKe(waktu(e.mulai)) - 1]}, ${pendek(waktu(e.mulai))}`
    subjek = `Kuliah lagi ${hari}`; besar = 'Kuliah lagi!'; warna = '#3EDC97'; warnaTombol = '#FFD83D'; semangat = ['Semester baru, mulai dari yang rapi.']
    const baru = d.mulai !== e.mulai || !d.matkul.length
    teks = baru ? `Mulai ${hari}. Isi jadwal dulu, nanti foldernya jadi sendiri.` : `Mulai ${hari}. Jadwalmu udah siap.`
    ajakan = baru ? 'Siapin semester baru' : 'Lihat jadwal'
    ke = d.mulai !== e.mulai ? '/dashboard' : baru ? '/jadwal' : '/kalender'
  } else {
    const besok = e.tugas.filter(t => beda(batas(t), kini) === 1), n = e.tugas.length
    if (e.jenis === 'dekat') {
      subjek = besok.length === 1 ? `Besok: ${besok[0].nama}` : `Besok ada ${besok.length} deadline`; besar = 'Besok!'; warna = '#FF5C5C'; warnaTombol = '#FFD83D'
      semangat = ['Sikat malam ini, besok tinggal santai.', 'Cicil 25 menit dulu aja, sisanya bakal kerasa enteng.', 'Dikit lagi kelar. Tutup TikTok-nya, buka tugasnya.']
      teks = besok.length === 1 ? `${besok[0].nama} ${/^(kuis|quiz|uts|uas|ujian)\b/i.test(besok[0].nama) ? 'besok jam' : 'dikumpulin paling telat'} ${titik(besok[0].jam)}.` : `${besok.length} tugas harus dikumpulin.`
      ajakan = 'Gas kerjain sekarang'
    } else {
      subjek = n ? `Minggu ini ada ${n} deadline` : `${e.bolong.length} materi belum masuk`; besar = 'Minggu ini'; warna = '#FFD83D'; warnaTombol = '#3EDC97'
      semangat = ['Mulai dari yang paling dekat, sisanya nyusul.', 'Beresin satu hari ini, minggumu langsung lega.']
      teks = n ? `Ada ${n} deadline.${besok.length ? ' Yang paling dekat besok.' : ''}` : 'Nggak ada deadline, tapi ada materi yang belum masuk.'
      ajakan = 'Atur mingguku'
    }
    isi = [
      { judul: 'Deadline', b: e.tugas.slice(0, 5).map(t => ({ angka: String(batas(t).getDate()), warna: beda(batas(t), kini) === 1 ? '#FF5C5C' : beda(batas(t), kini) <= 3 ? '#FFD83D' : '#3EDC97', judul: t.nama, teks: `${nama(t)}, ${kapan(t)}${t.kelompok ? ', kelompok' : ''}`, ke: `${alamat}/kalender` })) },
      { judul: 'Belum masuk', b: e.bolong.slice(0, 3).map(({ m, n }) => ({ angka: String(n), warna: '#FFFFFF', judul: m.nama, teks: `Materi pertemuan ${n}`, ke: `${alamat}/folder/${encodeURIComponent(m.id)}/${n}` })) },
    ].filter(x => x.b.length)
  }
  const sisa = e.jenis === 'masuk' ? 0 : Math.max(e.tugas.length - 5, 0)
  const pintas = [['/folder', 'Upload materi'], ['/skim', 'Tanya Skim']].map(([k, t], i) => `<td width="50%" style="padding-${i ? 'left' : 'right'}:7px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate"><tr><td align="center" bgcolor="#FFFFFF" style="background:#FFFFFF;border:3px solid ${T};border-right-width:5px;border-bottom-width:5px;border-radius:14px"><a href="${alamat}${k}" style="display:block;padding:13px 4px;${ISI};font-size:15px;font-weight:bold;color:${T};text-decoration:none">${t}</a></td></tr></table></td>`).join('')
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${aman(subjek)}</title></head>
<body style="margin:0;padding:0;background:#FAF8F0"><div style="display:none;max-height:0;overflow:hidden">${aman(teks)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#FAF8F0" style="background:#FAF8F0"><tr><td align="center" style="padding:24px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;text-align:left"><tr><td>
<a href="${alamat}/dashboard" style="text-decoration:none;color:${T};${BESAR};font-size:22px"><img src="${alamat}/email/logo.png" width="30" height="38" alt="" style="vertical-align:middle;border:0;margin-right:10px">BrainSkim</a>
<div style="height:18px;line-height:18px">&nbsp;</div>
${kotak(`<img src="${alamat}/email/${e.jenis}.gif" width="526" alt="${besar}" style="display:block;width:100%;height:auto;border:0;border-radius:16px 16px 0 0;${BESAR};font-size:46px;line-height:80px;text-align:center;color:${T}">
<div style="padding:4px 22px 22px;${ISI};color:${T}"><div style="font-size:19px;line-height:27px"><strong>Halo ${aman(d.nama)}!</strong> ${aman(teks)}</div><div style="font-size:16px;line-height:23px;padding:6px 0 18px">${semangat[kini.getDate() % semangat.length]}</div>${tombol(alamat + ke, ajakan, warnaTombol)}</div>`, warna, '0')}
${isi.map(x => kotak(`<div style="${BESAR};font-size:20px;line-height:24px;color:${T};padding-bottom:16px">${x.judul}</div>${x.b.map(baris).join('')}${x.judul === 'Deadline' && sisa ? `<div style="${ISI};font-size:15px;color:${T};padding-top:14px">Masih ada ${sisa} lagi di Kalender.</div>` : ''}`)).join('\n')}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${pintas}</tr></table>
<p style="${ISI};font-size:13px;line-height:20px;color:${T};margin:22px 0 0">Dikirim cuma kalau ada yang penting, paling banyak satu email sehari. <a href="${alamat}/profil" style="color:${T};font-weight:bold">Matiin dari Profil</a></p>
</td></tr></table></td></tr></table></body></html>`
  const polos = [`Halo ${d.nama}. ${teks}`, ...isi.map(x => `${x.judul}:\n${x.b.map(b => `- ${b.judul} (${b.teks})`).join('\n')}`), `${ajakan}: ${alamat}${ke}`, `Matiin email: ${alamat}/profil`].join('\n\n')
  return { subjek, html, polos }
}
