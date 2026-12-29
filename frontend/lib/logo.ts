// Logo tiap matkul dipilih otomatis dari namanya. Yang dicek duluan menang, jadi yang paling khusus ditaruh di atas.
const KATA = [
  ['gembok', /keamanan|security|kripto|forensik/i],
  ['robot', /kecerdasan buatan|artifi|machine|pembelajaran mesin|robot|deep learning|\bai\b/i],
  ['kode', /struktur data|algorit|pemrograman(?! (web|mobile|perangkat bergerak))|coding|java\b|python|rekayasa perangkat|pengujian/i],
  ['web', /\bweb|internet|html|front.?end|back.?end/i],
  ['hp', /mobile|android|\bios\b|bergerak|interaksi|antarmuka|\bui\b|\bux\b/i],
  ['gim', /\bgames?\b|\bgim\b|permainan/i],
  ['jaringan', /jaringan|network|telekom|terdistribusi/i],
  ['awan', /cloud|awan/i],
  ['chip', /sistem operasi|arsitektur komputer|organisasi komputer|mikro|digital|elektro|\biot\b|tertanam/i],
  ['grafik', /statist|probabil|peluang|ekonometri|visualisasi|peramalan/i],
  ['hitung', /matemat|kalkulus|aljabar|diskrit|logika|numerik|geometri|matriks/i],
  ['tabung', /data/i],
  ['koin', /akuntan|keuangan|ekonomi|pajak|bank|investasi|biaya/i],
  ['toko', /usaha|bisnis|pemasaran|marketing|dagang|e-?commerce/i],
  ['kotak', /rantai pasok|logistik|\berp\b|enterprise|inventor|gudang/i],
  ['papan', /manaj|proyek|tata kelola|perencanaan|audit/i],
  ['timbangan', /hukum|etika|profesi|politik/i],
  ['bendera', /pancasila|warga ?negara|\bpkn\b|bela negara|nasional/i],
  ['lentera', /agama|islam|kristen|katolik|hindu|buddha|konghucu|teologi|tauhid|fiqih|quran/i],
  ['obrolan', /bahasa|inggris|english|komunikasi|sastra|public speaking|menulis|toefl/i],
  ['kaca', /penelitian|riset|metod|skripsi|tugas akhir|seminar|karya ilmiah/i],
  ['atom', /fisika|nuklir|mekanika|termodinamika/i],
  ['labu', /kimia|farma|laborator|obat/i],
  ['daun', /biolog|lingkungan|pertanian|\btani|tanam|ekologi|hutan|pangan|botani/i],
  ['hati', /sehat|medis|perawat|dokter|kebidanan|anatomi|gizi|klinis/i],
  ['palet', /desain|design|grafis|multimedia|\bseni\b|animasi|fotografi|gambar|kreatif/i],
  ['bola', /olahraga|jasmani|futsal|basket|voli/i],
  ['orang', /psikolog|sosiolog|sosial|himpunan|organisasi|\bukm\b|kepemimpinan|perilaku|panitia|antropolog|\bkkn\b/i],
  ['bumi', /geograf|geolog|\bgis\b|peta|spasial|global|internasional|pariwisata/i],
  ['tiang', /sejarah|budaya|filsafat|arkeolog|peradaban/i],
  ['gir', /mesin|teknik|industri|manufaktur|otomotif|kontrol/i],
  ['alur', /sistem|analisis|perancangan|proses|model|simulasi/i],
  ['toga', /pendidikan|pengajaran|pedagog|kurikulum|belajar/i],
] as const
const LAIN = ['buku', 'toga', 'lampu', 'pensil'] as const
export type Logo = typeof KATA[number][0] | typeof LAIN[number]
export const semuaLogo: Logo[] = [...new Set<Logo>([...KATA.map(k => k[0]), ...LAIN])]

// Kalau logonya udah kepakai, dicari dulu yang masih satu rumpun
const RUMPUN: Logo[][] = [
  ['kode', 'web', 'hp', 'chip', 'robot', 'awan', 'jaringan', 'gembok', 'gim'], ['tabung', 'grafik', 'hitung', 'kaca'], ['papan', 'alur', 'toko', 'koin', 'kotak'],
  ['atom', 'labu', 'daun', 'hati', 'bumi', 'gir'], ['obrolan', 'orang', 'timbangan', 'bendera', 'lentera', 'tiang', 'palet'],
]
const cocok = (nama: string): Logo[] => KATA.filter(([, r]) => r.test(nama)).map(k => k[0])
// Nama yang nggak dikenal dapat gambar umum, dan nama yang sama selalu mulai dari gambar yang sama
const umum = (nama: string): Logo[] => {
  const n = [...nama.trim().toLowerCase()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 0) % LAIN.length
  return [...LAIN.slice(n), ...LAIN.slice(0, n)]
}

// Satu logo cuma buat satu matkul. Baru boleh dobel kalau semua logo sudah habis kepakai.
export function bagiLogo(matkul: { id: string; nama: string }[]) {
  const hasil = new Map<string, Logo>(), pakai = new Set<Logo>()
  const kasih = (id: string, l: Logo) => { hasil.set(id, l); pakai.add(l) }
  // yang logonya paling pas didahulukan, biar nggak keambil matkul yang cuma cari pengganti
  for (const m of matkul) { const l = cocok(m.nama)[0]; if (l && !pakai.has(l)) kasih(m.id, l) }
  for (const m of matkul) {
    if (hasil.has(m.id)) continue
    const c = cocok(m.nama), pilihan = [...c, ...RUMPUN.filter(r => r.includes(c[0])).flat(), ...umum(m.nama), ...semuaLogo]
    kasih(m.id, pilihan.find(l => !pakai.has(l)) ?? pilihan[0])
  }
  return hasil
}
