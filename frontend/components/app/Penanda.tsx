'use client'
import { useLayoutEffect, useRef } from 'react'
import { tenang } from '@/lib/lempar'

// Kotak warna di belakang pilihan yang aktif, geser dari pilihan lama ke yang baru
export function Penanda({ di }: { di: number }) {
  const el = useRef<HTMLElement>(null), dulu = useRef<{ kini: number; tempat: Record<string, string> } | null>(null)
  useLayoutEffect(() => {
    const e = el.current!, induk = e.parentElement!
    const pasang = () => {
      const a = induk.querySelector<HTMLElement>(':scope>:is([aria-current],[aria-pressed=true])')!, d = dulu.current
      const tempat = { left: `${a.offsetLeft}px`, top: `${a.offsetTop}px`, width: `${a.offsetWidth}px`, height: `${a.offsetHeight}px` }
      Object.assign(e.style, tempat)
      if (d && d.kini !== di && !tenang()) e.animate([d.tempat, tempat], { duration: 340, easing: 'cubic-bezier(.3,.7,.2,1)' })
      dulu.current = { kini: di, tempat }
    }
    pasang()
    const ukur = new ResizeObserver(pasang) // font baru kebaca atau layarnya diubah
    ukur.observe(induk)
    return () => ukur.disconnect()
  }, [di])
  return <i className="b-penanda" ref={el} aria-hidden="true" />
}
