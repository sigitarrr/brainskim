import type { Metadata } from 'next'
import { Ringkasan } from '@/components/app/Ringkasan'
import '../../contoh/materi.css'

export const metadata: Metadata = { title: 'Belajar' }

export default async function Page({ params }: PageProps<'/folder/[id]/[ke]'>) {
  const { id, ke } = await params
  return <Ringkasan id={id} ke={Number(ke)} />
}
