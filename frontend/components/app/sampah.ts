import { tenang } from '@/lib/lempar'

const tong = `<svg viewBox="0 0 84 100" width="84" height="100" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 30H70L64 92Q63 96 59 96H25Q21 96 20 92Z" fill="#fff"/><path d="M32 46L34 80M52 46L50 80"/><g class="tutup"><path d="M8 28V22Q8 18 12 18H72Q76 18 76 22V28Z" fill="#FF5C5C"/><path d="M33 17V9H51V17"/></g></svg>`

// Yang dihapus diremes jadi bola kertas, terus dilempar ke tong sampah. Tanpa asal: kertasnya dari tengah layar (habis dari jendela).
// Datanya udah kehapus duluan, jadi ini cuma tontonan dan nggak nahan apa-apa.
export function sampah(asal?: HTMLElement) {
  if (tenang()) return
  const r = asal?.getBoundingClientRect() ?? { left: innerWidth / 2 - 110, top: innerHeight / 2 - 80, width: 220, height: 64 }
  const kertas = document.createElement('div'), t = document.createElement('div'), B = 46
  kertas.className = 'b-kertas'
  t.className = 'b-tong'
  kertas.textContent = asal?.querySelector('strong')?.textContent ?? ''
  const lipatan = document.createElement('i')
  lipatan.innerHTML = '<svg viewBox="0 0 46 46" fill="none" stroke="#111" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17L18 21L15 31M18 21L29 12L27 5M29 12L37 21L30 30L33 38M30 30L20 37"/></svg>'
  kertas.append(lipatan)
  if (asal) kertas.style.background = getComputedStyle(asal).backgroundColor
  t.innerHTML = tong
  for (const x of [kertas, t]) x.ariaHidden = 'true'
  const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2
  const xt = Math.min(Math.max(x0 + 110, 60), innerWidth - 60), yt = Math.min(Math.max(y0 + 90, 130), innerHeight - 220) // yt: bibir tongnya
  Object.assign(t.style, { left: xt - 42 + 'px', top: yt - 30 + 'px' })
  document.body.append(kertas, t)
  const hapus = () => { kertas.remove(); t.remove() }

  kertas.animate([
    { width: r.width + 'px', height: r.height + 'px', borderRadius: '.8rem', color: '#111' },
    { width: r.width * .55 + 'px', height: r.height * 1.05 + 'px', borderRadius: '40% 24% 46% 20%', color: 'transparent', offset: .55 },
    { width: B + 'px', height: B + 'px', borderRadius: '46% 54% 42% 58% / 56% 44% 60% 40%', color: 'transparent' },
  ], { duration: 260, easing: 'ease-in', fill: 'forwards' })
  lipatan.animate([{ opacity: 0 }, { opacity: 0, offset: .6 }, { opacity: 1 }], { duration: 260, fill: 'forwards' })
  // lemparan: naik dulu, baru jatuh ke dalam tong
  const puncak = Math.min(y0, yt) - 90, n = 16, a = Math.sqrt(y0 - puncak), b = Math.sqrt(yt + 34 - puncak)
  const lempar = kertas.animate([...Array(n + 1)].map((_, i) => {
    const p = i / n, s = -a + (a + b) * p
    return { transform: `translate(${x0 + (xt - x0) * p}px,${puncak + s * s}px) translate(-50%,-50%) rotate(${p * 420}deg) scale(${p > .8 ? 1 - (p - .8) * 1.6 : 1})` }
  }), { duration: 520, delay: 230, fill: 'both' })
  t.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: .7 }, { transform: 'scale(1)' }], { duration: 230, easing: 'ease-out' })
  t.querySelector('.tutup')!.animate([{ transform: 'none' }, { transform: 'rotate(-68deg)', offset: .16 }, { transform: 'rotate(-68deg)', offset: .82 }, { transform: 'none' }], { duration: 640, delay: 170 })
  lempar.finished.then(() => {
    kertas.remove()
    t.animate([{ transform: 'none' }, { transform: 'scale(1.1,.88)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], { duration: 320 })
    return t.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(24px) scale(.6)', opacity: 0 }], { duration: 200, delay: 460, easing: 'ease-in', fill: 'forwards' }).finished
  }).catch(() => {}).then(hapus)
}

// Panggil sebelum daftarnya berubah. Sisanya geser ngisi tempat yang kosong, nggak loncat.
export function rapatkan(daftar: HTMLElement | null) {
  if (!daftar || tenang()) return
  const lama = [...daftar.querySelectorAll<HTMLElement>('h3,li')].map(e => [e, e.getBoundingClientRect().top] as const)
  requestAnimationFrame(() => lama.forEach(([e, y]) => {
    const beda = e.isConnected ? y - e.getBoundingClientRect().top : 0
    if (Math.abs(beda) > 1) e.animate([{ transform: `translateY(${beda}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,.7,.2,1)' })
  }))
}
