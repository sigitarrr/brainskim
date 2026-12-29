import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { ukur } from '@/lib/ukur'
import './globals.css'

const judul = localFont({ src: './font/bricolage-0.woff2', weight: '800', variable: '--judul' })
const isi = localFont({ src: './font/onest-1.woff2', weight: '100 900', variable: '--isi' })

export const metadata: Metadata = {
  title: { default: 'BrainSkim: materi dan deadline kuliah, nggak ada yang kelewat', template: '%s | BrainSkim' },
  description: 'BrainSkim nyimpen file dosen per pertemuan, bikin rangkumannya, dan nunjukin deadline yang paling dekat.',
}
export const viewport: Viewport = { themeColor: '#FAF8F0' }

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="id" className={`${judul.variable} ${isi.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `(u=>{u();addEventListener('resize',u)})(${ukur})` }} /></head>
      <body>{children}</body>
    </html>
  )
}
