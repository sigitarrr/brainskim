import { useLayoutEffect, useRef } from 'react'
import { tenang } from '@/lib/lempar'

// Ganti bulan = lembar tanggalnya geser: bulan depan masuk dari kanan, bulan lalu dari kiri.
// foto() dipanggil sebelum bulannya diganti, buat nyimpen lembar lama yang bakal geser keluar.
export function useGeserBulan(bulan: Date) {
  const lembar = useRef<HTMLDivElement>(null), lama = useRef<{ el: HTMLElement; bulan: Date; tinggi: number } | null>(null)
  const foto = () => {
    const asli = lembar.current!, el = asli.cloneNode(true) as HTMLElement
    Object.assign(el.style, { left: asli.offsetLeft + 'px', top: asli.offsetTop + 'px', width: asli.offsetWidth + 'px', height: asli.offsetHeight + 'px' })
    el.classList.add('b-lembar-lama')
    el.inert = true
    lama.current = { el, bulan, tinggi: asli.parentElement!.offsetHeight }
  }
  useLayoutEffect(() => {
    const l = lama.current, asli = lembar.current!, kartu = asli.parentElement!
    lama.current = null
    if (!l || +l.bulan === +bulan || tenang()) return
    kartu.querySelectorAll('.b-lembar-lama').forEach(x => x.remove())
    for (const e of [kartu, asli]) e.getAnimations().forEach(a => { if (a.id === 'bulan') a.cancel() })
    const jauh = (kartu.clientWidth) * (bulan > l.bulan ? 1 : -1), cara = { id: 'bulan', duration: 340, easing: 'cubic-bezier(.3,.7,.2,1)' }
    kartu.append(l.el)
    kartu.classList.add('b-geser')
    asli.animate([{ transform: `translateX(${jauh}px)` }, { transform: 'none' }], cara)
    // di HP bulan yang barisnya enam lebih tinggi, jadi kartunya ikut memanjang pelan-pelan
    if (Math.abs(kartu.offsetHeight - l.tinggi) > 1) kartu.animate([{ height: l.tinggi + 'px' }, { height: kartu.offsetHeight + 'px' }], cara)
    l.el.animate([{ transform: 'none' }, { transform: `translateX(${-jauh}px)` }], { ...cara, fill: 'forwards' }).onfinish = () => {
      l.el.remove()
      if (!kartu.querySelector('.b-lembar-lama')) kartu.classList.remove('b-geser')
    }
  }, [bulan])
  return { lembar, foto }
}
