'use client'
import { useRuang } from './ruang'
import { Intip } from './SkimHidup'

// Kotak upload yang dipencet. Narik file diurus Rangka, jadi bisa dilepas di mana aja.
export function Taruh({ matkul }: { matkul?: string }) {
  const { buka } = useRuang()
  return (
    <div className="taruh">
      <button onClick={() => buka({ jenis: 'upload', matkul })}><span><strong><span className="lap-saja">Tarik</span><span className="hp-saja sejalan">Simpan</span> file dosenmu ke <span className="lap-saja">mana aja</span><span className="hp-saja sejalan">sini</span></strong>PDF, DOCX, PPTX, atau foto. Maksimal 20 MB.</span><b className="tombol">Pilih file</b></button>
      <Intip />
    </div>
  )
}
