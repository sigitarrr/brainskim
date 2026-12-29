import { tenang } from '@/lib/lempar'

// Jendela yang ditutup turun sambil memudar. Yang gerak salinannya, jadi halaman di belakangnya langsung bisa dipakai.
export function jendelaPergi() {
  const asli = document.querySelector<HTMLDialogElement>('dialog.jendela[open]'), app = document.querySelector('.app')
  if (!asli || !app || tenang()) return
  const r = asli.getBoundingClientRect(), tirai = document.createElement('div'), el = document.createElement('div')
  tirai.className = 'b-tirai'
  el.className = 'jendela b-pergi'
  el.innerHTML = asli.innerHTML
  // innerHTML nggak bawa isi ketikan
  const ketik = 'input:not([type=file]),textarea,select', baru = el.querySelectorAll<HTMLInputElement>(ketik)
  asli.querySelectorAll<HTMLInputElement>(ketik).forEach((x, i) => { if (baru[i]) { baru[i].value = x.value; baru[i].checked = x.checked } })
  Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' })
  for (const x of [tirai, el]) { x.inert = true; x.ariaHidden = 'true' }
  app.append(tirai, el)
  const cara: KeyframeAnimationOptions = { duration: 200, easing: 'cubic-bezier(.4,0,.8,.4)', fill: 'forwards' }
  tirai.animate([{ opacity: 1 }, { opacity: 0 }], cara).onfinish = () => tirai.remove()
  el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(26px) scale(.97)' }], cara).onfinish = () => el.remove()
}
