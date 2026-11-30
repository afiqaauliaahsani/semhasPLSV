# User Flow Media PLSV

Dokumen ini memetakan jalur belajar siswa dari halaman pertama sampai latihan mandiri, dan mencatat bagaimana setiap halaman mengikuti jalur tersebut.

## Peta halaman

| Rute | Halaman | Fungsi utama |
| --- | --- | --- |
| `/` | Beranda | Mulai belajar, tantangan mini, dan dialog Petunjuk |
| `/topik` | Daftar Topik | Peta level berurutan. Hanya satu level aktif, level berikutnya terbuka setelah level sebelumnya tuntas |
| `/topik/:id/materi` | Materi | Video, enam bagian Baca singkat dengan tantangan cepat, Zona coba, dan tautan ke kuis |
| `/topik/:id/kuis` | Kuis | Lima soal per topik, pembahasan setiap jawaban, dan bintang |
| `/latihan` | Latihan Mandiri | Soal cerita acak dengan empat langkah dan hint bertingkat |
| `/petunjuk` | Petunjuk | Panduan lima langkah dan kredit |

## Alur utama

```
Beranda
  └─ Mulai Belajar ─► Daftar Topik
                         └─ pilih Topik N ─► Materi N
                                               1. Tonton video (CC, Transkrip)
                                               2. Baca singkat (bagian demi bagian)
                                               3. Zona coba ─► Ronde kilat (5 soal acak)
                                               4. Cek cepat (Kartu kilat)
                                               5. Mulai kuis ─► Kuis N
                                                                  ├─ Ulangi kuis
                                                                  ├─ Kembali ke Materi
                                                                  └─ Topik N+1 (atau Latihan jika Topik 5)
                                               ─► Latihan Mandiri (setelah semua topik)
```

Topik dianggap tuntas setelah materinya dibuka dan kuisnya dikerjakan. Level yang belum terbuka tampil terkunci dan tidak bisa dibuka, termasuk lewat alamat langsung. Level yang sudah tuntas bisa dibuka lagi untuk diulang.

## Jalur di setiap halaman

- **Beranda:** tombol Mulai Belajar menuju Daftar Topik. Tombol Petunjuk membuka dialog panduan.
- **Daftar Topik:** satu kartu level besar menampilkan misi dan tombol Mulai atau Lanjutkan level. Level lain tampil sebagai jalur bulat, dengan gembok untuk yang belum terbuka. Setelah semua level tuntas, muncul kartu kemenangan dan tombol Latihan Mandiri.
- **Materi:** satu langkah tampil per layar, dengan tombol Sebelumnya dan Berikutnya. Urutannya: video, enam bagian Baca singkat, Zona coba, lalu kuis. Kuis juga dipakai untuk mengulang materi. Di langkah terakhir ada tombol Mulai kuis dan tautan ke topik berikutnya.
- **Kuis:** setelah selesai, siswa bisa mengulang, kembali ke Materi, atau lanjut ke topik berikutnya.
- **Latihan Mandiri:** siswa memilih satu dari delapan dunia cerita, lalu mengikuti empat langkah dengan hint bertingkat.

## Navigasi

- **Layar lebar:** menu atas berisi Beranda, Daftar Topik, Latihan, dan Petunjuk.
- **Layar ponsel:** menu bawah berisi Kembali, Beranda, Topik, dan Latihan.

## Perubahan terakhir: peta level

- Daftar Topik berubah dari daftar panjang menjadi satu level aktif dengan jalur level di atasnya.
- Level berikutnya terbuka setelah level sebelumnya tuntas. Materi dan kuis level terkunci menampilkan pesan terkunci.
- Level yang sudah tuntas tetap bisa diulang.

## Ketidaksesuaian yang sudah diperbaiki

| Temuan | Perbaikan |
| --- | --- |
| Petunjuk menyebut tombol Audio, padahal bagian audio sudah dihapus dari Materi | Langkah 2 diubah menjadi video lalu Baca singkat, sesuai urutan Materi |
| Petunjuk tidak menyebut Ronde kilat | Langkah 3 menjelaskan Ronde kilat dan pengulangan soal yang salah |
| Di ponsel tidak ada tombol Daftar Topik, padahal Petunjuk menyuruh siswa mulai dari sana | Menu bawah ditambah tombol Topik |

## Catatan yang belum dikerjakan

- Video dan audio topik 1 masih membacakan teks lama.
- Skor Ronde kilat tidak disimpan setelah halaman dimuat ulang.
- Tampilan topik 2 sampai 5 belum dicek di browser.
