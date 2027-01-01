import { useEffect, useSyncExternalStore } from 'react'
import { baca, dengar, penuh } from './data.ts'

// Dipisah dari data.ts biar data.ts bisa dipakai server juga.
// undefined = belum dibaca, null = belum pernah mulai
export const useData = () => useSyncExternalStore(dengar, baca, () => undefined)
// Semua tombol yang nyimpen bisa gagal karena penuh, jadi ditangkap di satu tempat biar nggak ada yang gagal diam-diam
export function usePenuh(f: () => void) {
  useEffect(() => {
    const salah = (e: ErrorEvent | PromiseRejectionEvent) => { if (penuh('reason' in e ? e.reason : e.error)) { e.preventDefault(); f() } }
    addEventListener('error', salah); addEventListener('unhandledrejection', salah)
    return () => { removeEventListener('error', salah); removeEventListener('unhandledrejection', salah) }
  }, [f])
}
