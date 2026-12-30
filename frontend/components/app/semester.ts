import { useRouter } from 'next/navigation'
import { belum, gantiSemester, namaSemester, simpan, type Arsip } from '@/lib/data'
import { bukaObrolan, stop } from '@/lib/obrol'
import { masukLagi } from '@/lib/tanggal'
import { useRuang } from './ruang'

// Pindah semester, dipakai di Profil, Dashboard, dan Isi jadwal
export function useSemester() {
  const { data, kini, buka, kabar } = useRuang(), router = useRouter()
  const lagi = masukLagi(data, kini)
  const semester = (a: Arsip | null) => {
    stop()
    const baru = gantiSemester(data, a?.id ?? null)
    try { simpan(a ? baru : { ...baru, mulai: lagi, yakinMulai: lagi ?? undefined }) } catch { return kabar('Nggak kesimpan, tempat di browser ini penuh.') }
    bukaObrolan(null)
    if (a) kabar(`Sekarang kamu buka ${namaSemester(a)}.`); else router.push('/jadwal')
  }
  const sisa = belum(data).length
  const mulaiBaru = () => buka({ jenis: 'yakin', judul: 'Mulai semester baru?', teks: `${sisa ? `Masih ada ${sisa} tugas yang belum dikumpulin, dan itu ikut masuk arsip. ` : ''}${namaSemester(data)} disimpan utuh, bareng semua file dan tugasnya. Bisa kamu buka lagi kapan aja dari Profil.`, tombol: 'Mulai baru', lanjut: () => semester(null) })
  return { semester, mulaiBaru, lagi }
}
