import type { Metadata } from 'next'
import { Rangka } from '@/components/app/Rangka'
import './app.css'

export const metadata: Metadata = { robots: { index: false } }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Rangka>{children}</Rangka>
}
