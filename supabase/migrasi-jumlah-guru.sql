-- Migrasi: menghitung jumlah akun guru yang sudah dibuat, tanpa membuka daftar email atau nama.
-- Jalankan seluruh isi berkas ini di Supabase > SQL Editor (sekali saja).

create or replace function public.jumlah_guru()
returns int
language sql
stable
security definer
set search_path = public, auth
as $$
  select count(*)::int
  from auth.users
  where email like '%@plsv.local';
$$;

-- Hanya angka yang dikembalikan. Halaman buat akun bisa membacanya tanpa masuk.
grant execute on function public.jumlah_guru() to anon, authenticated;
