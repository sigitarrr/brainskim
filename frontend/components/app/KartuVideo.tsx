import { sampul } from '@/lib/youtube'

// Gambar depan video plus judulnya. Dipakai di jendela upload dan di halaman ringkasan.
export function KartuVideo({ id, judul, ket }: { id: string; judul: string; ket?: string }) {
  return <><i className="b-sampul" aria-hidden="true" style={{ backgroundImage: `url(${sampul(id)})` }}><u /></i><span><strong>{judul}</strong>{ket}</span></>
}
