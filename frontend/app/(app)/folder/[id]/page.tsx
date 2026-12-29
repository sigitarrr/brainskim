import type { Metadata } from 'next'
import { IsiFolder } from '@/components/app/IsiFolder'

export const metadata: Metadata = { title: 'Folder' }

export default async function Page({ params }: PageProps<'/folder/[id]'>) {
  return <IsiFolder id={(await params).id} />
}
