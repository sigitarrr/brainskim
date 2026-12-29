'use client'
import { usePathname } from 'next/navigation'
import { useLayoutEffect, useRef, useState } from 'react'
import { tempelHalaman, tenang } from '@/lib/lempar'
import { Pindah } from './Pindah'
import { Logo } from './Skim'
import { TombolMulai } from './TombolMulai'

const menu = [['/', 'Beranda'], ['/fitur', 'Fitur'], ['/cara-kerja', 'Cara kerja']] as const

// Dipasang sekali di layout, jadi nggak ikut keganti waktu pindah halaman
export function Nav() {
  const kini = usePathname()
  const [tadi, setTadi] = useState(kini)
  const [tuju, setTuju] = useState<string | null>(null)
  if (tadi !== kini) { setTadi(kini); setTuju(null) }
  const aktif = tuju ?? kini

  const laci = useRef<HTMLDivElement>(null), bar = useRef<HTMLElement>(null), penanda = useRef<HTMLSpanElement>(null)
  const halaman = useRef(kini)

  useLayoutEffect(() => {
    if (halaman.current === kini) return
    halaman.current = kini
    if (!tenang()) tempelHalaman()
  }, [kini])

  // Bulatan kuning ngalir ke menu yang dipilih. Pakai persen, jadi aman walau bar atasnya diskalakan.
  useLayoutEffect(() => {
    const b = bar.current!, p = penanda.current!
    const taruh = () => {
      const t = b.querySelector(`[data-ke="${aktif}"]`)?.getBoundingClientRect(), k = b.getBoundingClientRect()
      p.style.opacity = t ? '1' : '0'
      if (!t || !k.width) return
      p.style.left = (t.left - k.left) / k.width * 100 + '%'
      p.style.width = t.width / k.width * 100 + '%'
    }
    taruh()
    const lihat = new ResizeObserver(taruh)
    lihat.observe(b)
    const siap = requestAnimationFrame(() => b.classList.add('siap'))
    return () => { lihat.disconnect(); cancelAnimationFrame(siap) }
  }, [aktif])

  const pencet = (ke: string) => {
    laci.current?.hidePopover()
    if (ke === kini) { if (ke === '/') dispatchEvent(new Event('ke-awal')) }
    else setTuju(ke)
  }
  const tautan = menu.map(([ke, nama]) => (
    <Pindah key={ke} href={ke} className="tautan" data-ke={ke} aria-current={aktif === ke ? 'page' : undefined} onClick={() => pencet(ke)}>{nama}</Pindah>
  ))
  return (
    <header className="nav">
      <Pindah href="/" className="merek" onClick={() => pencet('/')}><Logo />BrainSkim</Pindah>
      <nav className="lap-saja" aria-label="Menu utama" ref={bar}><span className="penanda" ref={penanda} />{tautan}</nav>
      <TombolMulai baru="Masuk" lanjut="Dashboard" pencet={pencet} />
      <button className="burger hp-saja" popoverTarget="laci" aria-label="Buka menu">
        <svg width="22" height="18" viewBox="0 0 22 18" stroke="#111" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M2 2H20M2 9H20M2 16H20" /></svg>
      </button>
      <div id="laci" popover="auto" ref={laci}>
        <nav aria-label="Menu utama">{tautan}</nav>
        <TombolMulai pencet={pencet} />
      </div>
    </header>
  )
}
