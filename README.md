# 🧠 BrainSkim

Web buat nyimpen materi kuliah per pertemuan, bikin rangkumannya pakai AI, dan ngingetin deadline. Bisa dibuka di HP dan laptop, tanpa instal apa-apa.

**Coba langsung: [brainskim.me](https://brainskim.me)**

[![Halaman depan BrainSkim](frontend/gambar/landing.png)](https://brainskim.me)

## ✨ Fitur

**Materi**
- Folder tiap matkul, dibagi per pertemuan
- Upload PDF, DOCX, PPTX, dan foto, atau tempel link YouTube
- Jadwal kuliah bisa dibaca dari foto

**Skim, teman belajar AI**
- Rangkuman, flashcard, mindmap, dan latihan ujian
- Tanya jawab dari materimu sendiri

**Deadline**
- Dashboard yang nunjukin deadline paling dekat
- Kalender dan daftar tugas
- Email pengingat, bisa dimatiin dari Profil

**Akun**
- Masuk pakai Google, data di HP dan laptop disamain
- Data disimpan di browser dulu, jadi kebukanya cepat

## 🔄 Alur Pakai

```
Isi jadwal  →  Folder matkul jadi  →  Upload materi  →  Rangkuman  →  Flashcard, mindmap, latihan
Tambah tugas  →  Muncul di Dashboard  →  Email sehari sebelum deadline  →  Kumpulkan
```

## 📏 Batasan

| Aturan | Nilai |
|---|---|
| Ukuran satu file | 20 MB |
| Tempat per orang | 200 MB |
| Pakai Skim | 40 kali sehari |
| Email pengingat | Paling banyak satu sehari, antara 18.00 dan 19.00 WIB |
| Rekap mingguan | Tiap Minggu, kalau ada yang perlu diingetin |

Satu pertanyaan, satu rangkuman, atau satu foto jadwal dihitung satu kali pakai Skim.

## 🚀 Cara Menjalankan

Butuh Node.js 20.9 ke atas.

```bash
git clone https://github.com/sigitarrr/brainskim.git
cd brainskim/frontend
npm install
npm run dev
```

Buka http://localhost:3000. Tanpa `.env.local` webnya tetap jalan, tapi tanpa login, Skim, kiriman file ke akun, dan email.

## 🔑 Pengaturan

Biar semua fiturnya nyala, isi `frontend/.env.local`. Nilainya jangan pernah masuk Git.

| Nama | Buat apa |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Login dan data akun |
| `SUPABASE_KUNCI_RAHASIA` | Hitung jatah Skim dan baca jadwal buat email |
| `GEMINI_API_KEY` | Skim |
| `B2_KUNCI_ID`, `B2_KUNCI`, `B2_ALAMAT`, `B2_TEMPAT` | File asli di Backblaze |
| `RESEND_API_KEY`, `EMAIL_DARI`, `WEB_ALAMAT`, `CRON_SECRET` | Email pengingat |

Tabel databasenya dibikin di Supabase pakai file di folder `database`, urut dari 001. Tiap file dijalanin sekali.

Buat login Google di web sendiri, ganti `NOMOR` di `frontend/lib/akun.ts` pakai client ID dari Google Cloud punyamu.

## 📁 Struktur Proyek

```
├── frontend/
│   ├── app/
│   │   ├── (depan)/      # Halaman depan, fitur, cara kerja, masuk, privasi
│   │   ├── (app)/        # Dashboard, folder, kalender, jadwal, Skim, profil
│   │   └── api/          # Skim, file, jadwal, YouTube, email
│   ├── components/       # Tampilan, termasuk Skim si maskot
│   ├── lib/              # Hitungan, simpan data, sambungan ke layanan luar, tes
│   └── gambar/           # Gambar di halaman depan dan README
└── database/             # Tabel dan aturan aksesnya
```

## 🛠️ Teknologi

- [Next.js](https://nextjs.org), React, dan TypeScript: webnya
- [Supabase](https://supabase.com): login dan database
- [Gemini](https://ai.google.dev): otaknya Skim
- [Backblaze B2](https://www.backblaze.com/cloud-storage): tempat file asli
- [Resend](https://resend.com): email pengingat
- [Vercel](https://vercel.com): tempat webnya online

## 🤝 Mau Ikut Bantu?

Laporan bug dan pull request boleh banget. Sebelum ngirim, jalanin ini di folder `frontend`:

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

Nemu celah keamanan? Jangan ditulis di Issues. Kirim ke kontak di [halaman Privasi](https://brainskim.me/privasi).

## 📄 Lisensi

Kodenya pakai [AGPL-3.0](LICENSE). Boleh dipakai dan diubah, tapi kalau versi ubahanmu dipasang online, kodenya wajib dibuka juga ke pemakainya.

Yang nggak ikut lisensi itu: foto di `frontend/gambar/foto-owner.jpg`, nama BrainSkim, dan logonya. Font Bricolage Grotesque dan Onest punya lisensinya sendiri.
