'use client'
import { useRouter } from 'next/navigation'
import { useRef, useState, type ChangeEvent } from 'react'
import { bongkar, pasangCadangan } from '@/lib/cadangan'
import { bukaObrolan, stop } from '@/lib/obrol'

// yakin: dipakai kalau udah ada isinya, biar nggak ketimpa tanpa sengaja
export function Pulihkan({ className, kabar, yakin }: { className: string; kabar: (teks: string) => void; yakin?: (lanjut: () => void) => void }) {
  const el = useRef<HTMLInputElement>(null), router = useRouter(), [sibuk, setSibuk] = useState(false)
  async function pilih(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f || sibuk) return
    setSibuk(true)
    try {
      const isi = await bongkar(f)
      const lanjut = async () => {
        try { stop(); await pasangCadangan(isi); bukaObrolan(null); kabar('Datamu udah balik.'); router.push('/dashboard') } catch { kabar('Gagal dipulihin, kemungkinan memori browsermu penuh. Data yang lama masih ada.') }
      }
      if (yakin) yakin(lanjut); else await lanjut()
    } catch (x) { kabar((x as Error).message) }
    setSibuk(false)
  }
  return <><button type="button" className={className} disabled={sibuk} onClick={() => el.current!.click()}>{sibuk ? 'Lagi dibuka...' : 'Pulihkan'}</button><input ref={el} type="file" accept=".brainskim" hidden aria-label="File cadangan" onChange={pilih} /></>
}
