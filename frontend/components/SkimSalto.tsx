'use client'
import { useRef } from 'react'
import { tenang } from '@/lib/lempar'
import { Skim } from './Skim'

export function salto(el: HTMLElement | null) {
  if (!el || el.getAnimations().length || tenang()) return
  el.animate([
    { transform: 'none', easing: 'ease-out' },
    { transform: 'scale(1.12,.8)', offset: .15, easing: 'cubic-bezier(.2,.7,.4,1)' },
    { transform: 'translateY(-95px) rotate(180deg)', offset: .48, easing: 'cubic-bezier(.6,0,.8,.4)' },
    { transform: 'translateY(0) rotate(360deg)', offset: .8, easing: 'ease-out' },
    { transform: 'rotate(360deg) scale(1.14,.8)', offset: .88 },
    { transform: 'rotate(360deg)' },
  ], 900)
}
export function SkimSalto() {
  const badan = useRef<HTMLSpanElement>(null)
  return (
    <button id="maskot" className="lap-saja" onClick={() => salto(badan.current)} aria-label="Skim, pencet biar salto">
      <span ref={badan}><Skim pose="senang" /></span>
    </button>
  )
}
