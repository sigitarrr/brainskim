const garis = {
  rumah: 'M4 11 12 4l8 7v9H4Z', folder: 'M3 5h7l2 3h9v11H3Z', kalender: 'M4 6h16v14H4ZM4 11h16M8 3v5M16 3v5', obrol: 'M4 4h16v12H11l-4 4v-4H4Z',
  kecil: 'M4 4h16v16H4ZM9 4v16M16 9l-3 3 3 3', kembali: 'M20 12H5M11 5l-7 7 7 7', naik: 'M12 15V4M7 9l5-5 5 5M4 14v6h16v-6', tambah: 'M12 5v14M5 12h14',
  catat: 'M5 2.500h14v19H5ZM8.500 12l2.500 2.500 4.500-5', jam: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7.500V12l3 2', petir: 'M13 2 5 13.500h6L10 22l9-12h-7Z',
  tutup: 'M6 12h12', kirim: 'M12 20V4M5 11l7-7 7 7', henti: 'M7 7h10v10H7Z',
  orang: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21c1-5 4-7 8-7s7 2 8 7',
  pensil: 'M4 20l1-5L16 4l4 4L9 19ZM13.500 6.500l4 4', foto: 'M3 7h4l2-3h6l2 3h4v13H3ZM12 9.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7Z',
  silang: 'M6 6l12 12M18 6L6 18', hapus: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', cari: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13ZM15.500 15.500 21 21', kiri: 'M15 5l-7 7 7 7', kanan: 'M9 5l7 7-7 7',
}
export function Ikon({ n }: { n: keyof typeof garis }) {
  return <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={garis[n]} /></svg>
}

const K = '#FFD83D', P = '#fff', H = '#3EDC97', M = '#FF5C5C'
// Tiga gambar di Dashboard yang baru daftar
const contoh = {
  folder: <><path d="M22 134V34q0-8 8-8h44l14 18h82q8 0 8 8v82Z" fill={K} /><path d="M22 60H178" /><path d="M44 80H136V98H44Z" fill={P} /><path d="M44 114H136" /></>,
  kalender: <><rect x="26" y="34" width="148" height="100" rx="12" fill={P} /><path d="M26 60V46q0-12 12-12H162q12 0 12 12V60Z" fill={M} /><path d="M64 22V42M136 22V42" /><rect x="46" y="76" width="22" height="18" rx="4" fill={K} /><rect x="89" y="76" width="22" height="18" rx="4" fill={H} /><rect x="132" y="76" width="22" height="18" rx="4" fill={P} /><path d="M46 112H68M89 112H111M132 112H154" /></>,
  email: <><rect x="26" y="44" width="148" height="90" rx="12" fill={P} /><path d="M28 50L100 98L172 50" /><circle cx="168" cy="42" r="21" fill={M} /><path d="M168 31V44M168 52V52.500" /></>,
}
export function Contoh({ n }: { n: keyof typeof contoh }) {
  return <svg className="gbr" viewBox="0 0 200 150" fill="none" stroke="#111" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{contoh[n]}</svg>
}
