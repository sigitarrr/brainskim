import type { Metadata } from 'next'
import { Kalender } from '@/components/app/Kalender'

export const metadata: Metadata = { title: 'Kalender' }

export default function Page() {
  return <Kalender />
}
