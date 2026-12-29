// Isi file dosen disimpan di IndexedDB, keterangannya (nama, pertemuan) ikut data biasa.
export const JENIS: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  jpg: 'image/jpeg', // foto papan tulis, selalu dari kecilin()
  txt: 'text/plain;charset=utf-8', // catatan yang diketik di sini
}
const MB = 1024 * 1024
export const JATAH = 500 * MB
export const ukuran = (b: number) => b < MB ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / MB).toFixed(1).replace('.', ',')} MB`
export const jenis = (nama: string) => nama.split('.').pop()!.toLowerCase()
// video YouTube nggak punya akhiran nama, yang disimpan cuma ID-nya
export const macam = (b: { nama: string; yt?: string }) => b.yt ? 'yt' : jenis(b.nama)

export function tolak(f: { name: string; size: number }) {
  if (!Object.hasOwn(JENIS, jenis(f.name))) return `${f.name} nggak bisa. Pakai PDF, DOCX, PPTX, atau foto.`
  if (!f.size) return `${f.name} kosong, coba unduh ulang dari dosennya.`
  if (f.size > 20 * MB) return `${f.name} lebih dari 20 MB.`
  return null
}

export // Foto dikecilin dulu di browser: kirimnya cepat, dan info lokasi di dalam fotonya ikut hilang
async function kecilin(f: File): Promise<Blob> {
  if (f.type === 'application/pdf') return f
  const g = await createImageBitmap(f), s = Math.min(1, 2400 / Math.max(g.width, g.height)), k = document.createElement('canvas')
  k.width = Math.round(g.width * s)
  k.height = Math.round(g.height * s)
  const c = k.getContext('2d')!
  c.fillStyle = '#fff' // PNG yang bening jangan jadi hitam
  c.fillRect(0, 0, k.width, k.height)
  c.drawImage(g, 0, 0, k.width, k.height)
  g.close()
  return new Promise((ok, gagal) => k.toBlob(b => b ? ok(b) : gagal(new Error()), 'image/jpeg', .88))
}
// Foto apa aja jadi JPG kecil. Yang nggak kebaca dibiarin, nanti ditolak pakai pesan yang jelas.
export const siapkan = (file: File[]) => Promise.all(file.map(async f => f.type.startsWith('image/')
  ? await kecilin(f).then(b => new File([b], `${f.name.replace(/\.\w+$/, '')}.jpg`, { type: 'image/jpeg' }), () => f) : f))

async function kerja<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T> | void) {
  const db = await new Promise<IDBDatabase>((ok, gagal) => {
    const r = indexedDB.open('brainskim', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('berkas')
    r.onsuccess = () => ok(r.result)
    r.onerror = () => gagal(r.error)
  })
  try {
    const t = db.transaction('berkas', mode), r = f(t.objectStore('berkas'))
    await new Promise<void>((ok, gagal) => { t.oncomplete = () => ok(); t.onerror = t.onabort = () => gagal(t.error) })
    return r?.result
  } finally { db.close() }
}
export const taruh = (isi: [id: string, file: Blob][]) => kerja('readwrite', s => { isi.forEach(([id, f]) => s.put(f, id)) })
export const ambil = (id: string) => kerja<Blob | undefined>('readonly', s => s.get(id))
export const buang = (id: string[]) => kerja('readwrite', s => { id.forEach(x => s.delete(x)) })
export const kosongkan = () => kerja('readwrite', s => { s.clear() })

// PDF dan foto dibuka di tab baru, sisanya diunduh. Balikin false kalau filenya sudah nggak ada di browser.
export async function bukaFile(id: string, nama: string, hal = '') {
  const tab = ['pdf', 'jpg'].includes(jenis(nama)) ? window.open('') : null // dibuka sebelum await biar nggak diblokir
  const f = await ambil(id).catch(() => undefined)
  if (!f) { tab?.close(); return false }
  // jenisnya dari akhiran nama, bukan dari file, supaya isi HTML nggak pernah dijalankan
  const url = URL.createObjectURL(new Blob([f], { type: JENIS[jenis(nama)] }))
  if (tab) tab.location.href = hal && jenis(nama) === 'pdf' ? `${url}#page=${hal}` : url
  else Object.assign(document.createElement('a'), { href: url, download: nama }).click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return true
}
