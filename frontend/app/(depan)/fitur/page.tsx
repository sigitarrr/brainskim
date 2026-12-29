import type { Metadata } from 'next'
import { Fitur } from '@/components/Fitur'

export const metadata: Metadata = { title: 'Fitur' }

export default function Page() {
  return <div className="halaman kotak-kotak"><main><Fitur /></main></div>
}
