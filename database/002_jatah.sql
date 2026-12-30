-- Jatah pakai Skim per orang per hari. Ditempel di Supabase: SQL Editor, New query, Run. Cukup sekali.
-- Cuma server yang bisa buka. Orangnya sendiri nggak bisa lihat atau ngubah hitungannya.
begin;

create table jatah_skim (
  pengguna uuid primary key references auth.users on delete cascade,
  hari date not null,
  n int not null
);
alter table jatah_skim enable row level security;
revoke all on jatah_skim from anon, authenticated;
grant all on jatah_skim to service_role;

-- true = boleh, dan langsung kehitung. Ngecek dan ngitungnya sekali jalan, jadi nggak bisa diakalin dengan ngirim barengan.
create function pakai_skim(orang uuid, batas int) returns boolean language sql as $$
  with x as (
    insert into jatah_skim as j values (orang, (now() at time zone 'Asia/Jakarta')::date, 1)
    on conflict (pengguna) do update set n = case when j.hari = excluded.hari then j.n + 1 else 1 end, hari = excluded.hari
      where j.hari <> excluded.hari or j.n < batas
    returning 1
  ) select exists (select 1 from x)
$$;
-- Skim gagal jawab, jadi nggak dihitung
create function balikin_skim(orang uuid) returns void language sql as $$
  update jatah_skim set n = n - 1 where pengguna = orang and hari = (now() at time zone 'Asia/Jakarta')::date and n > 0
$$;
revoke execute on function pakai_skim(uuid, int), balikin_skim(uuid) from public, anon, authenticated;
grant execute on function pakai_skim(uuid, int), balikin_skim(uuid) to service_role;

commit;
