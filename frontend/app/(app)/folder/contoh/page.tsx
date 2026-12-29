import type { Metadata } from 'next'
import { ContohMateri } from '@/components/app/ContohMateri'
import './materi.css'

export const metadata: Metadata = { title: 'Contoh materi' }

export default function Page() {
  return <ContohMateri />
}
