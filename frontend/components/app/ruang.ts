import { createContext, useContext } from 'react'
import type { Berkas, Data, Matkul, Tugas } from '@/lib/data'

export type Jendela =
  | { jenis: 'tugas'; tugas?: Tugas; tgl?: string; matkul?: string }
  | { jenis: 'upload'; file?: File[]; matkul?: string; ke?: number; foto?: boolean }
  | { jenis: 'tanpa'; matkul?: string; ke?: number }
  | { jenis: 'catatan'; matkul: string; ke: number; lama?: Berkas; teks?: string }
  | { jenis: 'folder'; matkul?: Matkul }
  | { jenis: 'profil' }
  | { jenis: 'sambut' }
  | { jenis: 'masuk' }
  | { jenis: 'lagi' }
  | { jenis: 'pertemuan'; matkul: Matkul; ke: number }
  | { jenis: 'yakin'; judul: string; teks: string; tombol: string; pilihan?: [judul: string, teks: string]; lanjut: (mau: boolean) => void }

type Isi = { data: Data; kini: Date; buka: (j: Jendela | null) => void; kabar: (teks: string, batal?: () => void) => void }
export const Ruang = createContext<Isi | null>(null)
export const useRuang = () => useContext(Ruang)!
