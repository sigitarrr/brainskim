// Lempar tempel: kartu lama dilempar keluar, kartu baru ditempel seperti stiker, isinya nyusul.
// Dipakai di halaman depan: geser layar di Beranda, pindah menu, dan ganti fitur.
type Daftar = Iterable<Element>
const jalan = (e: Element, gerak: Keyframe[], duration: number, delay: number, easing = 'linear') =>
  e.animate(gerak, { duration, delay, easing, fill: 'both' })
const beres = (a: Animation[]) => Promise.all(a.map(x => x.finished))

export const tenang = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export async function lepas(kartu: Daftar, maju: boolean) {
  const a = [...kartu].map((e, i) => jalan(e, [
    { transform: 'none' },
    { transform: `translate(${i % 2 ? 70 : -70}px,calc(${maju ? -1 : 1} * max(1150px,115vh))) rotate(${i % 2 ? 14 : -11}deg)` },
  ], 320, Math.min(i, 4) * 35, 'cubic-bezier(.55,-.12,.85,.35)'))
  await beres(a)
  return a
}

export async function tempel(kartu: Daftar, isi: Daftar = []) {
  const satu = (e: Element, i: number, jeda: number, besar: number, ms: number) => jalan(e, [
    { opacity: 0, transform: `scale(${besar}) rotate(${i % 2 ? 3 : -3}deg)`, easing: 'cubic-bezier(.5,0,.9,.5)' },
    { opacity: 1, offset: .3 },
    { transform: 'scale(.985)', offset: .65, easing: 'ease-out' },
    { opacity: 1, transform: 'none' },
  ], ms, jeda)
  const a = [
    ...[...kartu].map((e, i) => satu(e, i, i * 55, 1.16, 330)),
    ...[...isi].map((e, i) => satu(e, i, 170 + i * 45, 1.3, 280)),
  ]
  await beres(a)
  a.forEach(x => x.cancel())
}

const cari = (e: ParentNode, q: string) => e.querySelectorAll(q)

export async function gantiLayar(lama: HTMLElement, baru: HTMLElement, maju: boolean, pindah: () => void) {
  const a = await lepas(cari(lama, '[data-k]'), maju)
  // data-tampil menandai layar yang baru dibuka, dipakai animasi kecil di dalam kartunya
  delete lama.dataset.tampil
  baru.dataset.tampil = ''
  pindah()
  a.forEach(x => x.cancel())
  await tempel(cari(baru, '[data-k]'), cari(baru, '[data-isi]'))
}

const halaman = ['/', '/fitur', '/cara-kerja', '/masuk', '/privasi', '/jadwal', '/dashboard', '/folder', '/kalender', '/skim', '/profil']
// isi folder dihitung sedikit lebih jauh dari daftarnya, jadi kembali = lempar ke arah sebaliknya
const urut = (p: string) => halaman.findLastIndex(h => p.startsWith(h)) + p.split('/').length / 9
const wadah = ['.hal.aktif', '.halaman', '.app main']
const kartuHalaman = () => cari(document, wadah.map(w => w + ' [data-k]').join())
export const lepasHalaman = (dari: string, ke: string) => lepas(kartuHalaman(), urut(ke) > urut(dari))
export const tempelHalaman = () => tempel(kartuHalaman(), cari(document, wadah.map(w => w + ' [data-isi]').join()))

// Di dalam aplikasi menunya sering dipencet, jadi gerakannya pendek: kartu geser masuk berurutan, total di bawah 0,45 detik
export function geserHalaman(dari: string, ke: string) {
  const maju = urut(ke) >= urut(dari) ? 1 : -1
  const jarak = matchMedia('(max-width:700px),(max-width:1100px) and (orientation:portrait)').matches ? `${maju * 36}px 0` : `0 ${maju * 30}px`
  cari(document, '.app main :is([data-k],.papan)').forEach((e, i) => e.animate(
    [{ translate: jarak, opacity: 0 }, { translate: '0 0', opacity: 1 }],
    { duration: 230, delay: Math.min(i, 7) * 26, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' }))
}
