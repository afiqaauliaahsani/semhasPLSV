-- Migrasi: riwayat latihan mandiri siswa disimpan ke server agar guru bisa melihatnya.
-- Jalankan seluruh isi berkas ini di Supabase > SQL Editor (sekali saja).

create table if not exists public.latihan_riwayat (
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_id text not null check (char_length(entry_id) <= 300),
  konteks text not null check (char_length(konteks) <= 40),
  cerita text not null default '' check (char_length(cerita) <= 2000),
  variabel text not null default '' check (char_length(variabel) <= 500),
  model text not null default '' check (char_length(model) <= 500),
  nilai text not null default '' check (char_length(nilai) <= 200),
  kesimpulan text not null default '' check (char_length(kesimpulan) <= 500),
  disimpan_pada timestamptz not null default now(),
  primary key (user_id, entry_id)
);

revoke all on public.latihan_riwayat from anon;

alter table public.latihan_riwayat enable row level security;

-- Siswa mengelola riwayatnya sendiri setelah menjadi anggota kelas.
create policy "siswa mengelola riwayat latihannya"
  on public.latihan_riwayat for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.anggota a where a.user_id = auth.uid())
  );

-- Guru melihat riwayat latihan siswa di kelasnya.
create policy "guru melihat riwayat latihan siswa di kelasnya"
  on public.latihan_riwayat for select to authenticated
  using (
    exists (
      select 1
      from public.anggota a
      join public.kelas k on k.id = a.kelas_id
      where a.user_id = latihan_riwayat.user_id and k.guru_id = auth.uid()
    )
  );
