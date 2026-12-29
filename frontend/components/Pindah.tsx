'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import type { ComponentProps } from 'react'
import { lepasHalaman, tenang } from '@/lib/lempar'

const depan = ['/', '/fitur', '/cara-kerja', '/masuk', '/privasi']
let sibuk = false

// Link antarhalaman: kartu halaman lama dilempar dulu, baru pindah. Kartu barunya ditempel oleh Nav.
// Antar menu di dalam aplikasi langsung pindah, kartunya digeser masuk oleh Rangka.
export function Pindah({ href, onClick, ...sisa }: Omit<ComponentProps<typeof Link>, 'href'> & { href: string }) {
  const router = useRouter(), kini = usePathname()
  return <Link href={href} {...sisa} onClick={async e => {
    onClick?.(e)
    if (e.defaultPrevented) return
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || (tenang() && href !== kini)) return
    if (href !== kini && !depan.includes(kini) && !depan.includes(href)) return
    e.preventDefault()
    if (sibuk || href === kini) return
    sibuk = true
    try { await lepasHalaman(kini, href) } finally { sibuk = false }
    router.push(href)
  }} />
}
