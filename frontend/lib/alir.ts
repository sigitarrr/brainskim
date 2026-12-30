// Gemini ngirim jawabannya per gumpalan. Di sini diatur seberapa cepat ditampilin, biar keluarnya ngalir dan nggak loncat-loncat.

// Huruf per detik. Makin banyak yang numpuk makin ngebut, jadi nggak pernah ketinggalan jauh. Perubahannya dibikin pelan biar nggak nyendat.
export function laju(v: number, sisa: number, ms: number, selesai: boolean) {
  const mau = selesai ? Math.max(sisa / .25, 500) : Math.max(sisa / .7, 60)
  return v + (mau - v) * Math.min(ms / 120, 1)
}

// Teks yang boleh kelihatan sampai huruf ke-n: per kata utuh, dan tanda markdown yang belum lengkap nggak ikut kelihatan
export function potong(teks: string, n: number) {
  let t = teks.slice(0, n)
  if (n < teks.length && !/\s/.test(teks[n])) { const i = t.search(/\S+$/); if (i >= 0 && t.length - i < 30) t = t.slice(0, i) }
  // di dalam kotak kode isinya ditampilin apa adanya
  if (t.split('```').length % 2 === 0) return t.trimEnd()
  // baris terakhir baru ada tandanya, atau baru "Soal" yang bentar lagi jadi kotak hijau
  t = t.trimEnd().replace(/(^|\n)[ \t]*(?:#{1,6}|[-*•]|\d+[.)]?|\*{0,2}Soal(?: \d+)?)$/, '$1').trimEnd()
  const awal = t.lastIndexOf('\n') + 1
  for (const [tanda, pola] of [['**', /\*\*/g], ['`', /`/g]] as const) {
    const baris = t.slice(awal)
    if ((baris.match(pola)?.length ?? 0) % 2) t = baris.endsWith(tanda) ? t.slice(0, -tanda.length).trimEnd() : t + tanda
  }
  return t
}
