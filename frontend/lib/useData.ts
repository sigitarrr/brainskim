import { useSyncExternalStore } from 'react'
import { baca, dengar } from './data.ts'

// Dipisah dari data.ts biar data.ts bisa dipakai server juga.
// undefined = belum dibaca, null = belum pernah mulai
export const useData = () => useSyncExternalStore(dengar, baca, () => undefined)
