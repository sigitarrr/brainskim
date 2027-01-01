# BrainSkim

Web buat nyimpen materi kuliah per pertemuan, bikin rangkumannya pakai AI, dan ngingetin deadline. Alamatnya https://brainskim.me.

## Jalanin di laptop

```
npm install
npm run dev
```

Buka http://localhost:3000. Tanpa `.env.local` webnya tetap jalan, tapi tanpa login, Skim, kiriman file ke akun, dan email.

## Isi `.env.local`

Nilainya jangan pernah masuk Git. Di web yang online, semuanya diisi di Vercel.

| Nama | Buat apa |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Login dan data akun |
| `SUPABASE_KUNCI_RAHASIA` | Hitung jatah Skim dan baca jadwal buat email |
| `GEMINI_API_KEY` | Skim |
| `B2_KUNCI_ID`, `B2_KUNCI`, `B2_ALAMAT`, `B2_TEMPAT` | File asli di Backblaze |
| `RESEND_API_KEY`, `EMAIL_DARI`, `WEB_ALAMAT`, `CRON_SECRET` | Email pengingat |

Tabelnya dibikin sekali di Supabase pakai file di `../database`, urut dari 001.

## Isi folder

- `app`: halaman dan API
- `components`: tampilan
- `lib`: hitungan, simpan data, dan sambungan ke layanan luar

## Sebelum di-push

```
npm test
npx tsc --noEmit
npm run lint
npm run build
```

Push ke `main` langsung naik ke brainskim.me.
