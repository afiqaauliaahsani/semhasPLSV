-- Skema PLSV: kelas, anggota, dan progres belajar.
-- Jalankan seluruh isi berkas ini di Supabase > SQL Editor.

-- Kelas dibuat oleh guru yang masuk dengan email.
create table if not exists public.kelas (
  id uuid primary key default gen_random_uuid(),
  guru_id uuid not null references auth.users (id) on delete cascade,
  nama text not null check (char_length(nama) between 1 and 60),
  kode text not null unique,
  dibuat_pada timestamptz not null default now()
);

-- Siswa masuk sebagai pengguna anonim. Satu perangkat siswa menjadi anggota satu kelas.
create table if not exists public.anggota (
  user_id uuid primary key references auth.users (id) on delete cascade,
  kelas_id uuid not null references public.kelas (id) on delete cascade,
  nama_panggilan text not null default '' check (char_length(nama_panggilan) <= 40),
  bergabung_pada timestamptz not null default now()
);

-- Progres per topik. Satu baris untuk setiap pasangan siswa dan topik.
create table if not exists public.progres (
  user_id uuid not null references auth.users (id) on delete cascade,
  topik_id text not null check (char_length(topik_id) <= 40),
  materi_dibuka boolean not null default false,
  kuis_selesai boolean not null default false,
  skor_benar int check (skor_benar is null or skor_benar >= 0),
  skor_total int check (skor_total is null or skor_total >= 0),
  bintang int not null default 0 check (bintang between 0 and 3),
  diperbarui_pada timestamptz not null default now(),
  primary key (user_id, topik_id),
  check (skor_benar is null or skor_total is null or skor_benar <= skor_total)
);

-- Pembuat kode acak untuk kelas. Huruf yang mirip dengan angka tidak dipakai.
create or replace function public.buat_kode_kelas()
returns text
language plpgsql
volatile
set search_path = public
as $$
declare
  abjad constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  kandidat text;
begin
  loop
    kandidat := '';
    for i in 1..6 loop
      kandidat := kandidat || substr(abjad, 1 + floor(random() * length(abjad))::int, 1);
    end loop;
    exit when not exists (select 1 from public.kelas k where k.kode = kandidat);
  end loop;
  return kandidat;
end;
$$;

-- Guru membuat kelas baru dan mendapat kode kelas.
create or replace function public.buat_kelas(nama_kelas text)
returns table (id uuid, nama text, kode text)
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null
    or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'Masuk sebagai guru untuk membuat kelas.';
  end if;

  return query
    insert into public.kelas (guru_id, nama, kode)
    values (auth.uid(), trim(nama_kelas), public.buat_kode_kelas())
    returning kelas.id, kelas.nama, kelas.kode;
end;
$$;

-- Siswa bergabung ke kelas dengan kode. Bergabung lagi akan memindahkan keanggotaan.
create or replace function public.gabung_kelas(kode_masuk text, panggilan text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  kelas_tujuan uuid;
begin
  if auth.uid() is null then
    raise exception 'Sesi belum siap. Muat ulang halaman.';
  end if;

  select k.id into kelas_tujuan
  from public.kelas k
  where k.kode = upper(trim(kode_masuk));

  if kelas_tujuan is null then
    raise exception 'Kode kelas tidak ditemukan.';
  end if;

  insert into public.anggota (user_id, kelas_id, nama_panggilan)
  values (auth.uid(), kelas_tujuan, trim(panggilan))
  on conflict (user_id) do update
    set kelas_id = excluded.kelas_id,
        nama_panggilan = excluded.nama_panggilan;

  return kelas_tujuan;
end;
$$;

-- Pengguna yang belum masuk tidak mendapat akses apa pun.
revoke all on public.kelas, public.anggota, public.progres from anon;
revoke execute on function public.buat_kode_kelas() from public, anon, authenticated;
revoke execute on function public.buat_kelas(text) from public, anon;
revoke execute on function public.gabung_kelas(text, text) from public, anon;
grant execute on function public.buat_kelas(text) to authenticated;
grant execute on function public.gabung_kelas(text, text) to authenticated;

alter table public.kelas enable row level security;
alter table public.anggota enable row level security;
alter table public.progres enable row level security;

-- Kelas: hanya guru pemiliknya yang bisa melihat, mengubah, dan menghapus.
create policy "guru melihat kelasnya"
  on public.kelas for select to authenticated
  using (guru_id = auth.uid());

create policy "guru mengubah kelasnya"
  on public.kelas for update to authenticated
  using (guru_id = auth.uid())
  with check (guru_id = auth.uid());

create policy "guru menghapus kelasnya"
  on public.kelas for delete to authenticated
  using (guru_id = auth.uid());

-- Anggota: siswa melihat dirinya sendiri, guru melihat siswa di kelasnya.
create policy "siswa melihat keanggotaannya"
  on public.anggota for select to authenticated
  using (user_id = auth.uid());

create policy "guru melihat siswa di kelasnya"
  on public.anggota for select to authenticated
  using (
    exists (
      select 1 from public.kelas k
      where k.id = anggota.kelas_id and k.guru_id = auth.uid()
    )
  );

-- Progres: siswa mengelola progresnya sendiri setelah menjadi anggota.
create policy "siswa mengelola progresnya"
  on public.progres for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.anggota a where a.user_id = auth.uid())
  );

create policy "guru melihat progres siswa di kelasnya"
  on public.progres for select to authenticated
  using (
    exists (
      select 1
      from public.anggota a
      join public.kelas k on k.id = a.kelas_id
      where a.user_id = progres.user_id and k.guru_id = auth.uid()
    )
  );
