'use client'
import { useData } from '@/lib/useData'
import { Pindah } from './Pindah'

// Yang udah pernah mulai di browser ini langsung ditawarin lanjut, nggak disuruh masuk lagi
export function TombolMulai({ className = 'tombol', baru = 'Mulai sekarang', lanjut = 'Lanjut ke Dashboard', pencet }: { className?: string; baru?: string; lanjut?: string; pencet?: (ke: string) => void }) {
  const ada = !!useData(), ke = ada ? '/dashboard' : '/masuk'
  return <Pindah href={ke} className={className} onClick={() => pencet?.(ke)}>{ada ? lanjut : baru}</Pindah>
}
