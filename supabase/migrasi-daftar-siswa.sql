-- Daftar siswa per kelas: guru menambahkan nama siswa tanpa menunggu siswa bergabung.
-- Jalankan seluruh isi berkas ini di Supabase > SQL Editor, setelah schema.sql.

-- Satu baris untuk setiap nama yang didaftarkan guru di sebuah kelas.
-- user_id terisi setelah siswa bergabung dengan kode kelas dan nama yang sama.
create table if not exists public.daftar_siswa (
  id uuid primary key default gen_random_uuid(),
  kelas_id uuid not null references public.kelas (id) on delete cascade,
  nama text not null check (char_length(nama) between 1 and 40),
  user_id uuid references auth.users (id) on delete set null,
  dibuat_pada timestamptz not null default now(),
  unique (kelas_id, nama)
);

-- Satu perangkat siswa hanya terhubung ke satu nama dalam daftar.
create unique index if not exists daftar_siswa_user_unik
  on public.daftar_siswa (user_id) where user_id is not null;

-- Guru menambahkan daftar nama untuk kelas miliknya.
create or replace function public.impor_daftar_siswa(kelas_tujuan uuid, daftar text[])
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  nama_siswa text;
  jumlah integer := 0;
begin
  if auth.uid() is null
    or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'Masuk sebagai guru untuk menambah siswa.';
  end if;

  if not exists (
    select 1 from public.kelas k
    where k.id = kelas_tujuan and k.guru_id = auth.uid()
  ) then
    raise exception 'Kelas tidak ditemukan.';
  end if;

  foreach nama_siswa in array daftar loop
    nama_siswa := trim(nama_siswa);
    if char_length(nama_siswa) between 1 and 40 then
      insert into public.daftar_siswa (kelas_id, nama)
      values (kelas_tujuan, nama_siswa)
      on conflict (kelas_id, nama) do nothing;
      if found then
        jumlah := jumlah + 1;
      end if;
    end if;
  end loop;

  return jumlah;
end;
$$;

-- Gabung kelas sekarang juga menghubungkan siswa ke nama yang sudah didaftarkan guru.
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

  -- Lepas dari nama lama, lalu hubungkan ke nama yang cocok di kelas ini.
  update public.daftar_siswa set user_id = null where user_id = auth.uid();
  update public.daftar_siswa ds
    set user_id = auth.uid()
    where ds.kelas_id = kelas_tujuan
      and ds.user_id is null
      and lower(ds.nama) = lower(trim(panggilan));

  return kelas_tujuan;
end;
$$;

revoke all on public.daftar_siswa from anon;
revoke execute on function public.impor_daftar_siswa(uuid, text[]) from public, anon;
grant execute on function public.impor_daftar_siswa(uuid, text[]) to authenticated;

alter table public.daftar_siswa enable row level security;

-- Guru mengelola daftar siswa di kelasnya sendiri.
create policy "guru mengelola daftar siswa kelasnya"
  on public.daftar_siswa for all to authenticated
  using (
    exists (
      select 1 from public.kelas k
      where k.id = daftar_siswa.kelas_id and k.guru_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.kelas k
      where k.id = daftar_siswa.kelas_id and k.guru_id = auth.uid()
    )
  );

-- Siswa hanya melihat barisnya sendiri.
create policy "siswa melihat namanya di daftar"
  on public.daftar_siswa for select to authenticated
  using (user_id = auth.uid());
