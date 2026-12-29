import type { Metadata } from 'next'
import { SkimAI } from '@/components/app/SkimAI'

export const metadata: Metadata = { title: 'Skim AI' }

export default function Page() {
  return <SkimAI />
}
