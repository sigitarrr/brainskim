import type { Metadata } from 'next'
import { IsiJadwal } from '@/components/app/IsiJadwal'

export const metadata: Metadata = { title: 'Isi jadwal' }

export default function Page() {
  return <IsiJadwal />
}
