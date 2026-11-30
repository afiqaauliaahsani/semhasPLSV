# Rancangan Peran Guru dan Siswa

Dokumen ini merangkum rencana menambah peran guru dan siswa pada media PLSV. Pembimbing sudah menyetujui arah pengembangan ini. Rincian teknis bisa berubah setelah dua keputusan pada bagian 5 diambil.

## 1. Peran pengguna

**Siswa**
- Masuk dengan kode kelas dan nama panggilan. Tidak memakai email atau kata sandi.
- Melihat peta level, progres sendiri, dan skor kuis.
- Hanya bisa melihat datanya sendiri.

**Guru**
- Masuk dengan akun yang dibuat admin atau peneliti.
- Membuat kelas dan membagikan kode kelas kepada siswa.
- Melihat dasbor kelas dan menulis soal kuis.

**Admin**
- Mengelola akun guru dan menyetujui soal sebelum tayang. Pada masa uji coba, peran ini dipegang peneliti.

## 2. Alur bertahap

**Fase 1: Ringkasan dan ekspor tanpa server (selesai)**
Siswa dapat mengunduh progresnya dari halaman Petunjuk ke satu berkas JSON, dengan nama panggilan opsional. Guru membaca berkas itu untuk melihat level siswa. Fase ini menguji kebutuhan guru sebelum sistem dibangun penuh.

**Fase 2: Akun dan penyimpanan server**
Progres disimpan di server agar bisa dibaca dari perangkat mana pun. Pembangunan memakai layanan hosted yang sudah menyediakan autentikasi dan aturan akses per data.

**Fase 3: Dasbor guru**
Menampilkan daftar siswa per kelas dengan level aktif, jumlah bintang, skor kuis terakhir, dan waktu terakhir belajar. Guru bisa menyaring siswa yang belum naik level.

**Fase 4: Editor soal**
Guru membuat soal dengan struktur yang sama seperti berkas soal yang sudah ada di `src/content/quiz/`. Setiap soal berstatus draf sampai disetujui admin, lalu tayang di kuis topiknya.

## 3. Model data

- **kelas**: id, nama, kode, guru_id
- **siswa**: id, kelas_id, nama_panggilan
- **progres**: siswa_id, topik_id, materi_dibuka, kuis_selesai, skor_benar, skor_total, bintang, diperbarui_pada
- **soal**: id, topik_id, pembuat_id, pertanyaan, pilihan, kunci, pembahasan, status (draf atau tayang)

## 4. Privasi siswa

Siswa SMP masih di bawah umur, sehingga diperlukan hal berikut sebelum uji coba.

- Persetujuan tertulis dari sekolah dan orang tua.
- Data yang disimpan hanya nama panggilan, kode kelas, dan progres belajar. Nama lengkap, email, dan nomor telepon tidak dikumpulkan.
- Siswa atau orang tua dapat meminta data dihapus. Guru dapat mengeluarkan siswa dari kelas.
- Akses data dibatasi. Guru hanya melihat siswa di kelasnya sendiri.
- Setiap sekolah yang ikut memberi persetujuan sendiri sebelum siswanya bergabung. Persetujuan dicatat per sekolah.

## 5. Beberapa sekolah

Sistem dibuat untuk banyak sekolah sejak awal.

- Setiap sekolah mendaftarkan akun guru sendiri. Guru membuat kelas dan mendapat kode baru.
- Kode kelas dibuat acak dan dijamin unik di seluruh sistem. Guru bisa membuat ulang kode jika bocor.
- Guru hanya melihat kelasnya sendiri. Data antarsekolah tidak saling terlihat.
- Pada uji coba, peneliti berperan sebagai admin untuk semua sekolah. Jika sekolah ingin mengatur gurunya sendiri, diperlukan tabel sekolah dan admin sekolah.

## 6. Keputusan yang masih terbuka

1. **Cara masuk siswa.** Rekomendasi: kode kelas dan nama panggilan. Alternatifnya akun individu, yang lebih berat untuk siswa SMP.
2. **Layanan server.** Rekomendasi: Supabase, yang gratis untuk skala uji coba. Alternatifnya server sekolah, yang butuh pengelola teknis.
3. **Jumlah kelas dan siswa** pada uji coba.
4. **Persetujuan soal.** Rekomendasi: soal guru harus disetujui admin sebelum tayang.
5. **Admin per sekolah.** Apakah sekolah perlu admin sendiri, atau cukup peneliti sebagai admin untuk semua sekolah.
