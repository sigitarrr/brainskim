# BrainSkim

Web buat nyimpen materi kuliah per pertemuan, bikin rangkumannya pakai AI, dan ngingetin deadline. Coba langsung di https://brainskim.me.

![Dashboard BrainSkim](frontend/gambar/dashboard-laptop.png)

## Isinya

- Folder tiap matkul, dibagi per pertemuan. Jadwalnya bisa dibaca dari foto.
- Skim, teman belajar AI: rangkuman, flashcard, mindmap, latihan ujian, dan tanya jawab dari materimu sendiri.
- Kalender, daftar tugas, dan email pengingat deadline.
- Data disimpan di browser dulu, terus disamain ke akun biar kebuka di HP dan laptop.

Dibikin pakai Next.js, Supabase, Gemini, Backblaze B2, dan Resend.

## Jalanin di laptop

```
cd frontend
npm install
npm run dev
```

Buka http://localhost:3000. Tanpa `.env.local` webnya tetap jalan, tapi tanpa login, Skim, kiriman file ke akun, dan email.

## Isi `frontend/.env.local`

Nilainya jangan pernah masuk Git. Di web yang online, semuanya diisi di Vercel.

| Nama | Buat apa |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Login dan data akun |
| `SUPABASE_KUNCI_RAHASIA` | Hitung jatah Skim dan baca jadwal buat email |
| `GEMINI_API_KEY` | Skim |
| `B2_KUNCI_ID`, `B2_KUNCI`, `B2_ALAMAT`, `B2_TEMPAT` | File asli di Backblaze |
| `RESEND_API_KEY`, `EMAIL_DARI`, `WEB_ALAMAT`, `CRON_SECRET` | Email pengingat |

Tabelnya dibikin di Supabase pakai file di folder `database`, urut dari 001. Tiap file dijalanin sekali.

Buat login Google di web sendiri, ganti `NOMOR` di `frontend/lib/akun.ts` pakai client ID dari Google Cloud punyamu.

## Isi folder

- `frontend/app`: halaman dan API
- `frontend/components`: tampilan
- `frontend/lib`: hitungan, simpan data, dan sambungan ke layanan luar
- `database`: tabel dan aturan aksesnya

## Mau ikut bantu?

Laporan bug dan pull request boleh banget. Sebelum ngirim, jalanin ini di folder `frontend`:

```
npm test
npx tsc --noEmit
npm run lint
npm run build
```

Nemu celah keamanan? Jangan ditulis di Issues. Kirim ke kontak di https://brainskim.me/privasi.

Push ke `main` langsung naik ke brainskim.me.

## Lisensi

Kodenya pakai [AGPL-3.0](LICENSE). Boleh dipakai dan diubah, tapi kalau versi ubahanmu dipasang online, kodenya wajib dibuka juga ke pemakainya.

Yang nggak ikut lisensi itu: foto di `frontend/gambar/foto-owner.jpg`, nama BrainSkim, dan logonya. Font Bricolage Grotesque dan Onest punya lisensinya sendiri.
