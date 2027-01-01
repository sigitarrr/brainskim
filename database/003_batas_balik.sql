-- Batas jatah Skim yang bisa balik. Ditempel di Supabase: SQL Editor, New query, Run. Cukup sekali, habis 002_jatah.sql.
-- Tanpa batas ini, orang yang sengaja bikin jawabannya rusak bisa pakai Skim terus, soalnya jatahnya selalu dibalikin.
begin;

alter table jatah_skim add column balik int not null default 0; -- udah berapa kali dibalikin hari ini

create or replace function pakai_skim(orang uuid, batas int) returns boolean language sql as $$
  with x as (
    insert into jatah_skim as j (pengguna, hari, n) values (orang, (now() at time zone 'Asia/Jakarta')::date, 1)
    on conflict (pengguna) do update set n = case when j.hari = excluded.hari then j.n + 1 else 1 end,
      balik = case when j.hari = excluded.hari then j.balik else 0 end, hari = excluded.hari
      where j.hari <> excluded.hari or j.n < batas
    returning 1
  ) select exists (select 1 from x)
$$;
-- Skim gagal jawab, jadi nggak dihitung. Paling banyak 20 kali sehari, sisanya tetap kehitung.
create or replace function balikin_skim(orang uuid) returns void language sql as $$
  update jatah_skim set n = n - 1, balik = balik + 1
    where pengguna = orang and hari = (now() at time zone 'Asia/Jakarta')::date and n > 0 and balik < 20
$$;

commit;
