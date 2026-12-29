import { Pindah } from '@/components/Pindah'
import { Skim } from '@/components/Skim'

export default function NggakKetemu() {
  return <main className="b-nyasar kotak-kotak"><Skim pose="panik" /><h1>Halamannya nggak ada.</h1><p>Mungkin salah ketik, atau linknya udah lama.</p><Pindah href="/" className="tombol">Balik ke Beranda</Pindah></main>
}
