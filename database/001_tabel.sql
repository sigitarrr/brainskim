-- Tabel BrainSkim. Ditempel di Supabase: SQL Editor, New query, Run. Cukup sekali.
-- Tiap baris punya kolom "pengguna". Aturan di bawah bikin orang cuma bisa baca dan ubah barisnya sendiri.
-- File asli dosen nggak disimpan di sini, tapi di Backblaze B2, alamatnya "pengguna/id". Di sini cuma keterangannya.
begin;

create table pengguna (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  nama text not null check (length(nama) between 1 and 20),
  kampus text check (length(kampus) <= 60),
  semester_buka text,            -- semester yang lagi dibuka
  setelan jsonb not null default '{}' check (length(setelan::text) <= 2000),
  email_nyala boolean not null default true,
  dibuat timestamptz not null default now()
);

create table semester (
  pengguna uuid not null default auth.uid() references pengguna on delete cascade,
  id text not null check (length(id) <= 60),
  nomor int check (nomor between 1 and 14),
  mulai date,
  berikut date,                  -- tanggal masuk semester depan
  libur jsonb not null default '[]' check (length(libur::text) <= 5000),
  tanpa jsonb not null default '[]' check (length(tanpa::text) <= 50000), -- pertemuan yang dosennya nggak ngasih materi
  dibuka text,                   -- file terakhir dibaca
  primary key (pengguna, id)
);

create table matkul (
  pengguna uuid not null default auth.uid(),
  id text not null check (length(id) <= 60),
  semester text not null,
  nama text not null check (length(nama) between 1 and 40),
  hari int check (hari between 1 and 7), -- kosong = tanpa jadwal
  jam time not null,
  sampai time,
  acara jsonb not null default '{}' check (length(acara::text) <= 1000), -- pertemuan yang jadi kuis, UTS, atau UAS
  primary key (pengguna, id),
  foreign key (pengguna, semester) references semester on delete cascade
);
create index on matkul (pengguna, semester);

create table tugas (
  pengguna uuid not null default auth.uid(),
  id text not null check (length(id) <= 60),
  semester text not null,
  matkul text,
  nama text not null check (length(nama) between 1 and 200),
  tgl date not null,
  jam time not null default '23:59',
  kelompok boolean not null default false,
  selesai timestamptz,
  diingetin timestamptz,         -- diisi server habis masuk email, biar nggak diulang
  primary key (pengguna, id),
  foreign key (pengguna, semester) references semester on delete cascade,
  foreign key (pengguna, matkul) references matkul on delete set null (matkul)
);
create index on tugas (pengguna, semester);
create index on tugas (pengguna, matkul);
create index on tugas (tgl) where selesai is null; -- dipakai pengirim email

create table berkas (
  pengguna uuid not null default auth.uid(),
  id text not null check (length(id) <= 60),
  matkul text not null,
  ke int not null check (ke between 0 and 16),
  nama text not null check (length(nama) between 1 and 300),
  ukuran bigint not null check (ukuran >= 0),
  masuk timestamptz not null default now(),
  drive text check (length(drive) <= 200), -- sisa rencana lama, nggak dipakai
  yt text check (length(yt) = 11),         -- kalau isinya video YouTube
  primary key (pengguna, id),
  foreign key (pengguna, matkul) references matkul on delete cascade
);
create index on berkas (pengguna, matkul);

-- hasil Skim: rangkuman, flashcard, mindmap, dan soal satu pertemuan
create table materi (
  pengguna uuid not null default auth.uid(),
  matkul text not null,
  ke int not null check (ke between 0 and 16),
  isi jsonb not null check (length(isi::text) <= 200000),
  primary key (pengguna, matkul, ke),
  foreign key (pengguna, matkul) references matkul on delete cascade
);

create table obrolan (
  pengguna uuid not null default auth.uid() references pengguna on delete cascade,
  id text not null check (length(id) <= 60),
  semester text,                 -- kosong = obrolan umum, kelihatan di semua semester
  judul text not null check (length(judul) <= 200),
  matkul text,
  kapan timestamptz not null default now(),
  pesan jsonb not null check (length(pesan::text) <= 500000),
  primary key (pengguna, id),
  foreign key (pengguna, semester) references semester on delete cascade
);
create index on obrolan (pengguna, semester);

-- Kuncinya: tiap orang cuma lihat punya sendiri, yang belum login nggak bisa apa-apa
do $$
declare t text;
begin
  foreach t in array array['pengguna', 'semester', 'matkul', 'tugas', 'berkas', 'materi', 'obrolan'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "punya sendiri" on %I for all to authenticated using ((select auth.uid()) = %2$I) with check ((select auth.uid()) = %2$I)', t, case t when 'pengguna' then 'id' else 'pengguna' end);
    execute format('revoke all on %I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on %I to authenticated', t);
    execute format('grant all on %I to service_role', t);
  end loop;
end $$;

commit;
