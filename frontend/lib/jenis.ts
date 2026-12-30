// Aturan file: jenis yang boleh, ukuran, dan jatah. Dipakai di browser dan di server.
export const JENIS: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  jpg: 'image/jpeg', // foto papan tulis, selalu dari kecilin()
  txt: 'text/plain;charset=utf-8', // catatan yang diketik di sini
}
const MB = 1024 * 1024
export const JATAH = 200 * MB, MAKS = 20 * MB
export const ukuran = (b: number) => b < MB ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / MB).toFixed(1).replace('.', ',')} MB`
export const jenis = (nama: string) => nama.split('.').pop()!.toLowerCase()
// video YouTube nggak punya akhiran nama, yang disimpan cuma ID-nya
export const macam = (b: { nama: string; yt?: string }) => b.yt ? 'yt' : jenis(b.nama)

export function tolak(f: { name: string; size: number }) {
  if (!Object.hasOwn(JENIS, jenis(f.name))) return `${f.name} nggak bisa. Pakai PDF, DOCX, PPTX, atau foto.`
  if (!f.size) return `${f.name} kosong, coba unduh ulang dari dosennya.`
  if (f.size > MAKS) return `${f.name} lebih dari 20 MB.`
  return null
}
