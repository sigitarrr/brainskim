import { tenang } from '@/lib/lempar'

// Pesan yang baru dikirim naik dari kotak ketikan ke tempatnya di obrolan. Yang terbang salinannya, aslinya nunggu.
export function terbang(pesan: HTMLElement, daftar: HTMLElement, kotak: HTMLElement) {
  if (tenang()) return
  const cara = { duration: 320, easing: 'cubic-bezier(.3,.7,.2,1)' }
  // Skim nyusul begitu pesannya sampai
  pesan.nextElementSibling?.animate([{ opacity: 0, transform: 'translateY(10px) scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 180, delay: 240, easing: cara.easing, fill: 'backwards' })
  const ke = pesan.getBoundingClientRect(), dari = kotak.getBoundingClientRect(), d = daftar.getBoundingClientRect()
  // kepanjangan buat diterbangin: cukup naik sedikit
  if (ke.height > d.height * .6 || ke.top < d.top - 1) { pesan.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], cara); return }
  const el = pesan.cloneNode(true) as HTMLElement, gaya = getComputedStyle(pesan)
  for (const x of ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'padding', 'border', 'borderRadius', 'background', 'color', 'whiteSpace', 'overflowWrap', 'boxSizing'] as const) el.style[x] = gaya[x]
  el.className = 'b-naik'
  el.setAttribute('aria-hidden', 'true')
  Object.assign(el.style, { left: ke.left + 'px', top: ke.top + 'px', width: ke.width + 'px', height: ke.height + 'px' })
  document.body.append(el)
  pesan.animate([{ opacity: 0 }, { opacity: 0 }], cara.duration)
  el.animate([{ transform: `translate(${dari.left - ke.left}px,${dari.bottom - ke.bottom}px)` }, { transform: 'none' }], cara).finished.catch(() => {}).then(() => el.remove())
}
