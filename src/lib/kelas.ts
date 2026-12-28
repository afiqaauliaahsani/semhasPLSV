import { supabase } from "./supabase";
import type { ProgressState } from "./progress";
import type { LatihanHistoryEntry } from "./practiceHistory";

export type Peran =
  | { jenis: "tamu" }
  | { jenis: "siswa"; panggilan: string }
  | { jenis: "guru"; email: string };

export interface KelasGuru {
  id: string;
  nama: string;
  kode: string;
}

export function layananTersedia(): boolean {
  return supabase !== null;
}

function klien() {
  if (!supabase) throw new Error("Layanan server belum dikonfigurasi.");
  return supabase;
}

/** Mengenali peran dari sesi yang tersimpan di browser. */
export async function ambilPeran(): Promise<Peran> {
  if (!supabase) return { jenis: "tamu" };
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user) return { jenis: "tamu" };
  if (!user.is_anonymous) return { jenis: "guru", email: user.email ?? "" };

  const { data: anggota } = await supabase
    .from("anggota")
    .select("nama_panggilan")
    .eq("user_id", user.id)
    .maybeSingle();
  return anggota
    ? { jenis: "siswa", panggilan: anggota.nama_panggilan }
    : { jenis: "tamu" };
}

/** Akhiran alamat internal untuk akun guru. Guru masuk memakai nama pengguna, bukan email. */
const DOMAIN_GURU = "plsv.local";
const POLA_USERNAME = /^[a-z0-9._-]{3,30}$/;

/** Nama pengguna yang ditampilkan dari alamat internal akun guru. */
export function namaPenggunaGuru(email: string): string {
  const akhiran = `@${DOMAIN_GURU}`;
  return email.endsWith(akhiran) ? email.slice(0, -akhiran.length) : email;
}

const PESAN_POLA_USERNAME =
  "Nama pengguna hanya huruf kecil, angka, titik, strip, atau garis bawah (3–30 karakter).";

function namaValid(username: string): string {
  const nama = username.trim().toLowerCase();
  if (!POLA_USERNAME.test(nama)) throw new Error(PESAN_POLA_USERNAME);
  return nama;
}

export async function masukGuru(username: string, kataSandi: string): Promise<void> {
  const nama = namaValid(username);
  const { error } = await klien().auth.signInWithPassword({
    email: `${nama}@${DOMAIN_GURU}`,
    password: kataSandi,
  });
  if (error) throw new Error("Nama pengguna atau kata sandi tidak cocok.");
}

/**
 * Membuat akun guru langsung dari web, sehingga guru baru tidak perlu
 * mengubah pengaturan server. Membutuhkan pengaturan "Confirm email" dimatikan di Supabase.
 */
export async function daftarGuru(username: string, kataSandi: string): Promise<void> {
  const nama = namaValid(username);
  if (kataSandi.length < 6) throw new Error("Kata sandi minimal 6 karakter.");
  const { data, error } = await klien().auth.signUp({
    email: `${nama}@${DOMAIN_GURU}`,
    password: kataSandi,
  });
  if (error) {
    if (/already|registered|exists/i.test(error.message)) {
      throw new Error("Nama pengguna sudah dipakai. Coba nama lain.");
    }
    throw new Error("Akun belum bisa dibuat. Coba lagi.");
  }
  if (!data.session) {
    throw new Error(
      "Akun sudah dibuat, tetapi belum bisa langsung masuk. Di Supabase, matikan 'Confirm email' pada Authentication > Providers > Email.",
    );
  }
}

/** Jumlah akun guru yang sudah dibuat. Hanya angka yang dibaca, tanpa nama atau email. */
export async function jumlahGuru(): Promise<number | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("jumlah_guru");
  if (error || typeof data !== "number") return null;
  return data;
}

export async function keluarGuru(): Promise<void> {
  await klien().auth.signOut();
}

export async function daftarKelasSaya(): Promise<KelasGuru[]> {
  const { data, error } = await klien()
    .from("kelas")
    .select("id, nama, kode")
    .order("dibuat_pada");
  if (error) throw new Error("Daftar kelas belum bisa dimuat.");
  return data ?? [];
}

export interface ProgresTopikSiswa {
  mulai: boolean;
  tuntas: boolean;
  bintang: number;
  skorBenar: number | null;
  skorTotal: number | null;
}

/** Satu soal latihan mandiri yang sudah diselesaikan siswa. */
export interface RiwayatLatihanSiswa {
  id: string;
  konteks: string;
  cerita: string;
  variabel: string;
  model: string;
  nilai: string;
  kesimpulan: string;
}

export interface SiswaKelas {
  userId: string;
  nama: string;
  topik: Record<string, ProgresTopikSiswa>;
  latihan: RiwayatLatihanSiswa[];
  /** Nama dari daftar guru yang belum bergabung dengan kode kelas. */
  belumGabung?: boolean;
}

/** Progres seluruh siswa di satu kelas. Akses dibatasi server ke guru pemilik kelas. */
export async function ambilProgresKelas(kelasId: string): Promise<SiswaKelas[]> {
  const client = klien();
  const { data: anggota, error: errAnggota } = await client
    .from("anggota")
    .select("user_id, nama_panggilan")
    .eq("kelas_id", kelasId)
    .order("bergabung_pada");
  if (errAnggota) throw new Error("Daftar siswa belum bisa dimuat.");
  const daftarAnggota = anggota ?? [];

  const { data: rosterBelum, error: errRoster } = await client
    .from("daftar_siswa")
    .select("id, nama")
    .eq("kelas_id", kelasId)
    .is("user_id", null)
    .order("dibuat_pada");
  if (errRoster) throw new Error("Daftar nama siswa belum bisa dimuat.");
  const siswaBelumGabung: SiswaKelas[] = (rosterBelum ?? []).map((d) => ({
    userId: `daftar-${d.id}`,
    nama: d.nama,
    topik: {},
    latihan: [],
    belumGabung: true,
  }));
  if (daftarAnggota.length === 0) return siswaBelumGabung;

  const idSiswa = daftarAnggota.map((a) => a.user_id);
  const { data: progres, error: errProgres } = await client
    .from("progres")
    .select("user_id, topik_id, materi_dibuka, kuis_selesai, bintang, skor_benar, skor_total")
    .in("user_id", idSiswa);
  if (errProgres) throw new Error("Progres siswa belum bisa dimuat.");

  // Riwayat latihan bersifat tambahan: bila gagal dimuat, daftar siswa tetap tampil.
  const { data: latihan } = await client
    .from("latihan_riwayat")
    .select("user_id, entry_id, konteks, cerita, variabel, model, nilai, kesimpulan")
    .in("user_id", idSiswa)
    .order("disimpan_pada", { ascending: false })
    .limit(1000);

  const siswa: SiswaKelas[] = daftarAnggota.map((a) => ({
    userId: a.user_id,
    nama: a.nama_panggilan,
    topik: {},
    latihan: [],
  }));
  const berdasarkanId = new Map(siswa.map((s) => [s.userId, s]));
  for (const baris of progres ?? []) {
    const tujuan = berdasarkanId.get(baris.user_id);
    if (!tujuan) continue;
    tujuan.topik[baris.topik_id] = {
      mulai: baris.materi_dibuka || baris.kuis_selesai,
      tuntas: baris.materi_dibuka && baris.kuis_selesai,
      bintang: baris.bintang,
      skorBenar: baris.skor_benar ?? null,
      skorTotal: baris.skor_total ?? null,
    };
  }
  for (const baris of latihan ?? []) {
    berdasarkanId.get(baris.user_id)?.latihan.push({
      id: baris.entry_id,
      konteks: baris.konteks,
      cerita: baris.cerita,
      variabel: baris.variabel,
      model: baris.model,
      nilai: baris.nilai,
      kesimpulan: baris.kesimpulan,
    });
  }
  return [...siswa, ...siswaBelumGabung];
}

/** Guru menambahkan nama siswa ke kelasnya. Mengembalikan jumlah nama yang baru. */
export async function imporDaftarSiswa(kelasId: string, daftar: string[]): Promise<number> {
  const { data, error } = await klien().rpc("impor_daftar_siswa", {
    kelas_tujuan: kelasId,
    daftar,
  });
  if (error) throw new Error(error.message);
  return typeof data === "number" ? data : 0;
}

export async function buatKelas(nama: string): Promise<KelasGuru> {
  const { data, error } = await klien().rpc("buat_kelas", { nama_kelas: nama });
  if (error) throw new Error(error.message);
  const baris = Array.isArray(data) ? data[0] : data;
  if (!baris) throw new Error("Kelas belum berhasil dibuat.");
  return baris as KelasGuru;
}

/** Siswa bergabung dengan kode kelas. Sesi anonim dibuat bila belum ada. */
export async function gabungKelas(kode: string, panggilan: string): Promise<void> {
  const client = klien();
  const { data } = await client.auth.getSession();
  if (!data.session) {
    const { error } = await client.auth.signInAnonymously();
    if (error) throw new Error("Sesi siswa belum bisa dimulai. Coba lagi.");
  }

  const { error } = await client.rpc("gabung_kelas", {
    kode_masuk: kode,
    panggilan,
  });
  if (error) throw new Error(error.message);
}

/**
 * Mengirim riwayat latihan mandiri ke server (100 soal terakhir). Hanya untuk
 * siswa yang sudah bergabung. Kegagalan diabaikan agar riwayat lokal tetap aman.
 */
export async function simpanLatihanKeServer(
  entries: readonly LatihanHistoryEntry[],
): Promise<void> {
  if (!supabase || entries.length === 0) return;
  try {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user?.is_anonymous) return;

    const baris = entries.slice(0, 100).map((entry) => ({
      user_id: user.id,
      entry_id: entry.id,
      konteks: entry.konteks,
      cerita: entry.cerita,
      variabel: entry.variabel,
      model: entry.model,
      nilai: entry.nilai,
      kesimpulan: entry.kesimpulan,
    }));
    await supabase
      .from("latihan_riwayat")
      .upsert(baris, { onConflict: "user_id,entry_id" });
  } catch {
    // Server tidak terjangkau. Riwayat tetap tersimpan di perangkat.
  }
}

/**
 * Mengirim progres siswa ke server. Hanya berjalan untuk siswa yang sudah
 * bergabung. Kegagalan diabaikan agar progres lokal tetap aman.
 */
export async function simpanProgresKeServer(progress: ProgressState): Promise<void> {
  if (!supabase) return;
  try {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user?.is_anonymous) return;

    const baris = Object.entries(progress.topics).map(([topikId, item]) => ({
      user_id: user.id,
      topik_id: topikId,
      materi_dibuka: item.materiDibuka,
      kuis_selesai: item.kuisSelesai,
      skor_benar: item.skorTerakhir?.benar ?? null,
      skor_total: item.skorTerakhir?.total ?? null,
      bintang: item.bintang,
      diperbarui_pada: new Date().toISOString(),
    }));
    if (baris.length === 0) return;

    await supabase
      .from("progres")
      .upsert(baris, { onConflict: "user_id,topik_id" });
  } catch {
    // Server tidak terjangkau. Progres tetap tersimpan di perangkat.
  }
}
