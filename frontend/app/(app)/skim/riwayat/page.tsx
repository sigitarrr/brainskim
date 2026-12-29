import type { Metadata } from 'next'
import { SkimAI } from '@/components/app/SkimAI'

export const metadata: Metadata = { title: 'Riwayat obrolan' }

export default function Page() {
  return <SkimAI riwayat />
}
