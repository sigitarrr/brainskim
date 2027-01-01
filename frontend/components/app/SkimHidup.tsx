'use client'
import { useEffect, useRef, useState } from 'react'
import { tenang } from '@/lib/lempar'
import { maskot, type Pose } from '@/lib/maskot'
import { Skim } from '../Skim'
import { salto } from '../SkimSalto'

// girang: langsung salto begitu muncul.
// Skim yang bisa dipencet: salto sebentar, terus balik ke posenya. Kalau posenya jadi senang, dia salto sendiri.
// main: nggak diem di tempat, gantian loncat, jalan, baca, rebahan, salto.
const loncat: Keyframe[] = [{ translate: '0 0', scale: '1 1' }, { translate: '0 0', scale: '1.12 .84', offset: .12 }, { translate: '0 -26%', scale: '.95 1.06', offset: .32 }, { translate: '0 0', scale: '1.1 .88', offset: .52 }, { translate: '0 -16%', scale: '.97 1.03', offset: .72 }, { translate: '0 0', scale: '1.05 .94', offset: .9 }, { translate: '0 0', scale: '1 1' }]
const jalan: Keyframe[] = [[0, 0], [-12, -6], [-24, 0], [-36, -6], [-48, 0], [-48, 0], [-36, -6], [-24, 0], [-12, -6], [0, 0]].map(([x, y], i) => ({ translate: `${x}% ${y}%`, rotate: `${y ? i % 4 ? 6 : -6 : 0}deg` }))
const rebahan: Keyframe[] = [{ rotate: '0deg', translate: '0 0' }, { rotate: '-90deg', translate: '-8% 13%', offset: .12 }, { rotate: '-86deg', translate: '-8% 12%', offset: .5 }, { rotate: '-90deg', translate: '-8% 13%', offset: .88 }, { rotate: '0deg', translate: '0 0' }]
const adegan: [Pose, Keyframe[] | null, number][] = [['senang', loncat, 1300], ['baca', null, 2200], ['diam', jalan, 2600], ['senang', null, 1300], ['tidur', rebahan, 4200], ['nandain', loncat, 1300]]

export function SkimPencet({ pose, girang, main }: { pose: Pose; girang?: boolean; main?: boolean }) {
  const badan = useRef<HTMLSpanElement>(null), lalu = useRef<Pose | null>(girang ? null : pose)
  const [senang, setSenang] = useState(false), [gaya, setGaya] = useState<Pose | null>(null)
  useEffect(() => {
    if (!main || tenang()) return
    let i = 0, t = setTimeout(function lanjut() {
      const el = badan.current
      let jeda = 1200
      if (el && !document.hidden && !document.querySelector('dialog[open]') && !el.getAnimations().length) {
        const [p, k, ms] = adegan[i++ % adegan.length]
        setGaya(p)
        if (k) el.animate(k, { duration: ms, easing: 'ease-in-out' }); else if (p === 'senang') salto(el)
        jeda = ms + 900
      }
      t = setTimeout(lanjut, jeda)
    }, 1500)
    return () => clearTimeout(t)
  }, [main])
  useEffect(() => {
    if (pose === 'senang' && lalu.current !== pose) salto(badan.current)
    lalu.current = pose
  }, [pose])
  useEffect(() => {
    if (!senang) return
    const t = setTimeout(() => setSenang(false), 1300)
    return () => clearTimeout(t)
  }, [senang])
  return <button type="button" className="sentuh" aria-label="Skim, pencet biar salto" onClick={() => { setSenang(true); salto(badan.current) }}><span ref={badan}><Skim pose={senang ? 'senang' : gaya ?? pose} /></span></button>
}

// Skim ngintip dari pinggir kartu. Dipencet dia lompat terus hilang, muncul lagi waktu menunya dibuka lagi.
export function Intip({ di }: { di?: { gridArea: string } }) {
  const [ada, setAda] = useState(true)
  if (!ada) return null
  return <button type="button" className="intip" style={di} aria-label="Skim lagi ngintip, pencet" onClick={e => { lompat(e.currentTarget.querySelector('svg')!.getBoundingClientRect()); setAda(false) }}><span className="klip"><Skim pose="ngintip" /></span></button>
}

// Tempat ngintip: tepi atas kartu yang kelihatan di layar dan nggak nutupin tulisan, tombol, atau gambar.
function tempatKosong(dash: HTMLElement, w: number, h: number) {
  const main = dash.closest('main')!, halang: DOMRect[] = [], r = document.createRange()
  const jalan = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
  while (jalan.nextNode()) if (jalan.currentNode.textContent!.trim()) { r.selectNodeContents(jalan.currentNode); halang.push(...r.getClientRects()) }
  main.querySelectorAll('.tombol,.kotak,.papan,input,.jaga,svg').forEach(e => { if (!e.closest('.intip')) halang.push(e.getBoundingClientRect()) })
  const menu = document.querySelector('.samping')?.getBoundingClientRect() // di HP menunya nempel di bawah
  const bawah = menu && menu.top > innerHeight / 2 ? menu.top : innerHeight, asal = dash.getBoundingClientRect(), hasil: { x: number; y: number }[] = []
  dash.querySelectorAll('.kartu,.minggu a,.b-tambah').forEach(k => {
    const { left, right, top } = k.getBoundingClientRect(), y = top - h
    if (y < 4 || top > bawah - 20) return
    for (let x = left + 18; x < right - w - 18; x += 30) if (!halang.some(b => b.width && b.left < x + w + 8 && b.right > x - 8 && b.top < top + 6 && b.bottom > y - 4)) hasil.push({ x: x - asal.left, y: y - asal.top })
  })
  return hasil
}

// Skim kecil di Dashboard: ngintip sebentar, tenggelam, terus nongol di tempat lain. Dipencet langsung kabur.
export function IntipPindah() {
  const akar = useRef<HTMLSpanElement>(null), pindah = useRef<(jeda: number) => void>(undefined)
  const [di, setDi] = useState<{ x: number; y: number; ke: number } | null>(null), [pergi, setPergi] = useState(false)
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>, lama = { x: -999, y: -999 }, ke = 0
    const nongol = () => {
      const { offsetWidth: w, offsetHeight: h } = akar.current!, semua = document.hidden ? [] : tempatKosong(akar.current!.parentElement!, w, h)
      const jauh = semua.filter(s => Math.hypot(s.x - lama.x, s.y - lama.y) > 160), pilih = jauh.length ? jauh : semua
      setPergi(false)
      if (!pilih.length) { setDi(null); t = setTimeout(nongol, 3000); return }
      lama = pilih[Math.floor(Math.random() * pilih.length)]
      setDi({ ...lama, ke: ++ke })
      if (!tenang()) t = setTimeout(turun, 4500)
    }
    const turun = () => { setPergi(true); t = setTimeout(nongol, 900) }
    pindah.current = jeda => { clearTimeout(t); setDi(null); t = setTimeout(nongol, jeda) }
    const ukur = () => pindah.current!(500)
    t = setTimeout(nongol, 1200)
    addEventListener('resize', ukur)
    return () => { clearTimeout(t); removeEventListener('resize', ukur) }
  }, [])
  return <>
    <span ref={akar} className="intip b-kecil" style={{ visibility: 'hidden' }} aria-hidden="true" />
    {di && <button key={di.ke} type="button" tabIndex={-1} className={`intip b-kecil${pergi ? ' b-pergi' : ''}`} style={{ left: di.x, top: di.y }} aria-label="Skim lagi ngintip, pencet" onClick={e => { lompat(e.currentTarget.querySelector('svg')!.getBoundingClientRect()); pindah.current!(1600) }}><span className="klip"><Skim pose="ngintip" /></span></button>}
  </>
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
// gerakan pas lagi nganggur: lompat, goyang, joget, ngulet, muter, lompat dua kali
const iseng: [Keyframe[], number][] = [
  [lompatKecil, 480],
  [[{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '7deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], 800],
  [[{ translate: '0 0' }, { translate: '-5% -3%' }, { translate: '0 0' }, { translate: '5% -3%' }, { translate: '0 0' }], 700],
  [[{ rotate: '0deg', translate: '0 0' }, { rotate: '180deg', translate: '0 -12%' }, { rotate: '360deg', translate: '0 0' }].map(k => ({ ...k, transformOrigin: '50% 50%' })), 700], // bawaannya di kaki, jadi nyungsep ke tombol
  [[...lompatKecil.map(k => ({ scale: k.scale, translate: k.translate })), ...lompatKecil.slice(1).map(k => ({ scale: k.scale, translate: k.translate }))], 900],
  [[{ scale: '1 1' }, { scale: '1.1 .86' }, { scale: '.92 1.1' }, { scale: '1.03 .97' }, { scale: '1 1' }], 850],
]
function gerak(s: Element, k: Keyframe[], duration: number, delay = 0) {
  if (!s.getAnimations().some(a => a.id === 'aktif')) s.animate(k, { duration, delay, easing: 'ease-in-out', id: 'aktif' })
}
export const mendarat = (s: Element) => gerak(s, lompatKecil, 480)

// Semua Skim di layar ikut aktif: gantian iseng sendiri, lompat pas ada yang dipencet, ngangguk pas kamu ngetik
export function hidupkan() {
  const skim = () => tenang() || document.hidden ? [] : [...(document.querySelector('dialog[open]') ?? document).querySelectorAll('.app .maskot')]
    .filter(s => { const r = s.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && !s.closest('.b-terbang,.intip') })
  const pencet = () => skim().forEach((s, i) => gerak(s, lompatKecil, 420, i * 60))
  const ketik = () => skim().forEach(s => gerak(s, angguk, 260))
  const jam = setInterval(() => {
    const s = skim(), [k, ms] = iseng[Math.floor(Math.random() * iseng.length)]
    if (s.length) gerak(s[Math.floor(Math.random() * s.length)], k, ms)
  }, 1600)
  addEventListener('pointermove', lirik); addEventListener('pointerdown', pencet); addEventListener('input', ketik)
  return () => { clearInterval(jam); removeEventListener('pointermove', lirik); removeEventListener('pointerdown', pencet); removeEventListener('input', ketik) }
}
