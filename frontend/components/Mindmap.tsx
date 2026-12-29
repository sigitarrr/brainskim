'use client'
import { useState } from 'react'

const cabang = [['Kekuatan', 'Masakan enak'], ['Kelemahan', 'Modal dikit'], ['Peluang', 'Banyak maba'], ['Ancaman', 'Kantin sebelah']]

// Pencet cabangnya, contohnya muncul
export function Mindmap() {
  const [buka, setBuka] = useState<string[]>([])
  return (
    <div className="peta">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 50C36 50 42 18 24 18M50 50C64 50 58 18 76 18M50 50C36 50 42 82 24 82M50 50C64 50 58 82 76 82" /></svg>
      <b>SWOT</b>
      {cabang.map(([nama, contoh]) => {
        const kebuka = buka.includes(nama)
        return <button key={nama} aria-pressed={kebuka} onClick={() => setBuka(kebuka ? buka.filter(x => x !== nama) : [...buka, nama])}>{kebuka ? <><small>{nama}</small>{contoh}</> : nama}</button>
      })}
    </div>
  )
}
