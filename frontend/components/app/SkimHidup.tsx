'use client'
import { useEffect, useRef, useState } from 'react'
import { tenang } from '@/lib/lempar'
import { maskot, type Pose } from '@/lib/maskot'
import { Skim } from '../Skim'
import { salto } from '../SkimSalto'

// girang: langsung salto begitu muncul.
// Skim yang bisa dipencet: salto sebentar, terus balik ke posenya. Kalau posenya jadi senang, dia salto sendiri.
export function SkimPencet({ pose, girang }: { pose: Pose; girang?: boolean }) {
  const badan = useRef<HTMLSpanElement>(null), lalu = useRef<Pose | null>(girang ? null : pose)
  const [senang, setSenang] = useState(false)
  useEffect(() => {
    if (pose === 'senang' && lalu.current !== pose) salto(badan.current)
    lalu.current = pose
  }, [pose])
  useEffect(() => {
    if (!senang) return
    const t = setTimeout(() => setSenang(false), 1300)
    return () => clearTimeout(t)
  }, [senang])
  return <button type="button" className="sentuh" aria-label="Skim, pencet biar salto" onClick={() => { setSenang(true); salto(badan.current) }}><span ref={badan}><Skim pose={senang ? 'senang' : pose} /></span></button>
}

// Skim ngintip dari pinggir kartu. Dipencet dia lompat terus hilang, muncul lagi waktu menunya dibuka lagi.
export function Intip({ di }: { di?: { gridArea: string } }) {
  const [ada, setAda] = useState(true)
  if (!ada) return null
  return <button type="button" className="intip" style={di} aria-label="Skim lagi ngintip, pencet" onClick={e => { lompat(e.currentTarget.querySelector('svg')!.getBoundingClientRect()); setAda(false) }}><span className="klip"><Skim pose="ngintip" /></span></button>
}

async function lompat(r: DOMRect) {
  if (tenang()) return
  const e = document.createElement('div')
  e.className = 'meloncat'
  e.innerHTML = maskot('senang')
  Object.assign(e.style, { width: r.width + 'px', height: r.width * 194 / 144 + 'px' })
  document.body.append(e)
  const naik = Math.min(150, r.top - 10)
  const t = (dx: number, dy: number, putar: number, besar = 1) => ({ transform: `translate(${r.left + dx}px,${r.top + dy}px) rotate(${putar}deg) scale(${besar})` })
  await e.animate([
    { ...t(0, 0, 0), easing: 'ease-in' },
    { ...t(0, 14, 0, .94), offset: .14, easing: 'cubic-bezier(.2,.7,.4,1)' },
    { ...t(26, -naik, 200), offset: .62, easing: 'ease-in' },
    { ...t(44, -naik + 46, 360), offset: .86 },
    t(46, -naik + 50, 372, 0),
  ], { duration: 760, fill: 'forwards' }).finished
  e.remove()
  // hilangnya jadi cipratan stabilo
  const x = r.left + 46 + r.width / 2, y = r.top - naik + 50 + r.width * .67
  for (let i = 0; i < 9; i++) {
    const c = document.createElement('i'), a = i / 9 * 2 * Math.PI, j = 46 + i % 3 * 18
    c.className = 'cipratan'
    document.body.append(c)
    c.animate([
      { transform: `translate(${x}px,${y}px) scale(1.2)` },
      { transform: `translate(${x + Math.cos(a) * j}px,${y + Math.sin(a) * j}px) scale(0)` },
    ], { duration: 380 + i % 3 * 60, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'forwards' }).finished.then(() => c.remove())
  }
}

// Mata Skim ngikutin kursor
export function lirik(e: PointerEvent) {
  if (tenang()) return
  document.querySelectorAll('.app .maskot .pupil').forEach(p => {
    const putih = p.parentElement!.firstElementChild!, r = putih.getBoundingClientRect()
    const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, jauh = Math.hypot(dx, dy) || 1, m = Math.min(6, jauh / 20)
    p.setAttribute('cx', String(+putih.getAttribute('cx')! + dx / jauh * m))
    p.setAttribute('cy', String(98 + dy / jauh * m))
  })
}

const lompatKecil: Keyframe[] = [{ scale: '1 1', translate: '0 0' }, { scale: '1.08 .88', translate: '0 0', offset: .2 }, { scale: '.95 1.06', translate: '0 -11%', offset: .5 }, { scale: '1.06 .92', translate: '0 0', offset: .8 }, { scale: '1 1', translate: '0 0' }]
const angguk: Keyframe[] = [{ scale: '1 1' }, { scale: '1.05 .92' }, { scale: '1 1' }]
// gerakan pas lagi nganggur: lompat, goyang, joget, ngulet
const iseng: [Keyframe[], number][] = [
  [lompatKecil, 480],
  [[{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '7deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], 800],
  [[{ translate: '0 0' }, { translate: '-5% -3%' }, { translate: '0 0' }, { translate: '5% -3%' }, { translate: '0 0' }], 700],
  [[{ scale: '1 1' }, { scale: '1.1 .86' }, { scale: '.92 1.1' }, { scale: '1.03 .97' }, { scale: '1 1' }], 850],
]
function gerak(s: Element, k: Keyframe[], duration: number, delay = 0) {
  if (!s.getAnimations().some(a => a.id === 'aktif')) s.animate(k, { duration, delay, easing: 'ease-in-out', id: 'aktif' })
}
export const mendarat = (s: Element) => gerak(s, lompatKecil, 480)

// Semua Skim di layar ikut aktif: gantian iseng sendiri, lompat pas ada yang dipencet, ngangguk pas kamu ngetik
export function hidupkan() {
  const skim = () => tenang() || document.hidden ? [] : [...(document.querySelector('dialog[open]') ?? document).querySelectorAll('.app .maskot')]
    .filter(s => { const r = s.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && !s.closest('.b-terbang') })
  const pencet = () => skim().forEach((s, i) => gerak(s, lompatKecil, 420, i * 60))
  const ketik = () => skim().forEach(s => gerak(s, angguk, 260))
  const jam = setInterval(() => {
    const s = skim(), [k, ms] = iseng[Math.floor(Math.random() * iseng.length)]
    if (s.length) gerak(s[Math.floor(Math.random() * s.length)], k, ms)
  }, 1600)
  addEventListener('pointermove', lirik); addEventListener('pointerdown', pencet); addEventListener('input', ketik)
  return () => { clearInterval(jam); removeEventListener('pointermove', lirik); removeEventListener('pointerdown', pencet); removeEventListener('input', ketik) }
}
