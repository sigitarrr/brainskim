import type { Metadata } from 'next'
import { MyFolder } from '@/components/app/MyFolder'

export const metadata: Metadata = { title: 'My Folder' }

export default function Page() {
  return <MyFolder />
}
