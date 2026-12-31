'use client'
import { useEffect, useRef, useState } from 'react'
import { masukTiket } from '@/lib/akun'

// Tombol asli Google: hasil loginnya dikirim langsung ke halaman ini, jadi yang ditulis Google alamat BrainSkim, bukan alamat Supabase.
// Nomor ini memang boleh kelihatan. Yang boleh makai cuma alamat yang didaftarin di Google Cloud.
const NOMOR = '1014255396173-vqpgoqtj4csarj4n8pv0q4btqs8th3pm.apps.googleusercontent.com'
type Google = { initialize(x: object): void; renderButton(e: HTMLElement, x: object): void }
type Terima = (janji: Promise<string | null>) => void
let siap: Promise<Google> | null = null, terima: Terima = () => {}

const siapin = () => siap ??= (async () => {
  await new Promise((ok, gagal) => {
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client?hl=id'; s.onload = ok; s.onerror = gagal
    document.head.append(s); setTimeout(gagal, 6000)
  })
  // Supabase nyocokin kode acak ini, biar bukti login curian nggak bisa dipakai ulang
  const kode = crypto.randomUUID(), sidik = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(kode)))
  const id = (window as unknown as { google: { accounts: { id: Google } } }).google.accounts.id
  id.initialize({
    client_id: NOMOR, nonce: Array.from(sidik, x => x.toString(16).padStart(2, '0')).join(''), use_fedcm_for_button: true,
    callback: (x: { credential: string }) => terima(masukTiket(x.credential, kode)),
  })
  return id
})().catch(e => { siap = null; throw e })

// Kalau tombol Google nggak kebuka (internet lemot, diblokir), yang muncul tombol cadangan lewat jalan lama
export function TombolGoogle({ hasil, cadangan }: { hasil: Terima; cadangan: React.ReactNode }) {
  const tempat = useRef<HTMLDivElement>(null), [gagal, setGagal] = useState(false)
  useEffect(() => { terima = hasil })
  useEffect(() => {
    let batal = false
    siapin().then(g => { const e = tempat.current; if (!batal && e) g.renderButton(e, { theme: 'outline', size: 'large', shape: 'rectangular', text: 'continue_with', locale: 'id', width: Math.min(400, Math.floor(e.clientWidth)) }) }).catch(() => { if (!batal) setGagal(true) })
    return () => { batal = true }
  }, [])
  return gagal ? cadangan : <div className="b-google"><div ref={tempat} /></div>
}
