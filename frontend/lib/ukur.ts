// Satu hitungan ukuran buat semua halaman, biar bar atas nggak berubah besar pas pindah halaman.
// Beranda digambar di panggung 1440x900 (HP 390x844), halaman lain memakai skala yang sama.
// Dijalankan sebagai skrip di <head>, jadi nggak boleh memakai apa pun dari luar badannya.
export function ukur() {
  // syaratnya sama dengan yang di globals.css
  const hp = matchMedia('(max-width:700px),(max-width:1100px) and (orientation:portrait)').matches
  const w = window.innerWidth, t = window.innerHeight, tinggi = hp ? 844 : 900
  const s = Math.min(w / (hp ? 390 : 1440), t / tinggi)
  const gaya = document.documentElement.style
  gaya.setProperty('--s', String(s))
  gaya.setProperty('--W', w / s + 'px')
  gaya.setProperty('--r', String((w / s - 170) / 1240))
  gaya.setProperty('--atas', (t - tinggi * s) / 2 + 'px')
}
