# NOTES — Keputusan, Aset, dan Status Proyek

Status: **implementasi selesai dan terverifikasi**  
Tanggal: 3 November 2026  
Acuan: `SPEC_MEDIA_PLSV.md`

Dokumen ini merangkum keputusan yang dipakai pada implementasi akhir. Catatan perencanaan awal yang sudah tidak berlaku (misalnya aset media belum tersedia) telah dihapus. Tindak lanjut yang masih terbuka ada di bagian 10.

---

## 1. Keputusan teknologi

| Hal | Keputusan |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 8, `base: './'` |
| CSS | Tailwind CSS 4 |
| Routing | React Router 7 `HashRouter` |
| Matematika | KaTeX lokal (tanpa CDN) |
| Ikon | SVG inline orisinal |
| Font aplikasi | System UI stack; tidak mengunduh font eksternal |
| State/progres | React Context + `localStorage` |
| Pengujian | Vitest + Testing Library + jsdom |
| Backend | Tidak ada |
| Analytics/PWA/dark mode | Tidak ada |

`base: './'` dan `HashRouter` dipilih agar hasil build dapat diunggah ke subfolder hosting statis (misalnya GitHub Pages) tanpa rewrite server dan tanpa URL aset absolut.

---

## 2. Alur produk final

1. Lima topik tetap berurutan: **Kenali variabel** (variabel/koefisien/konstanta); **Rapikan bentuk** (bentuk aljabar dan suku sejenis); **Timbang persamaan** (makna tanda sama dengan dan ekuivalensi); **Selesaikan PLSV** (sifat persamaan dan operasi invers); **Cerita jadi model** (dari soal cerita ke persamaan). Topik 3 dan 4 memisahkan makna kesetaraan dari prosedur penyelesaian agar siswa memahami alasan setiap langkah.
2. Halaman Petunjuk berupa halaman penuh (`/petunjuk`) karena memuat panduan lima langkah dan tombol **Hapus Progres**.
3. Tombol kembali menuju induk logis halaman, bukan `history.back()`:
   - Materi → Daftar Topik
   - Kuis → Materi
   - Latihan → Daftar Topik
   - Petunjuk → Beranda
4. **Beranda** adalah layar pembuka yang fokus: judul singkat, satu CTA **Mulai Belajar**, tantangan mini `x + 3 = 7` dengan umpan balik langsung dan maskot pensil, serta dialog petunjuk tiga langkah. Tidak ada kartu topik, bilah progres, atau paragraf panjang di Beranda; kartu topik dan progres tetap ada di halaman **Daftar Topik**. Halaman Daftar Topik memakai grid kartu pastel (1 kolom di ponsel, 2 kolom mulai 640 px) dengan judul pendek, tagline satu baris, status, bintang, dan stiker konsep; judul lengkap tetap tersedia di `aria-label`. Tantangan mini hanya pemanasan formatif dan tidak mengubah progres.
5. Navigasi desktop memakai header; navigasi mobile memakai bilah bawah **Beranda** dan **Latihan** dengan status aktif yang tepat.
6. **Topik selesai** = materi pernah dibuka **dan** kuis topik pernah diselesaikan minimal sekali. Skor tidak menentukan selesai dan tidak mengunci topik berikutnya.
7. Progres disimpan di `localStorage` dengan key `plsv-progress-v1`; riwayat penyelesaian Latihan Mandiri memakai key `plsv-latihan-riwayat-v1`. Tidak ada nama, email, ID, atau timestamp pribadi. Reset progres dilakukan lewat konfirmasi di halaman Petunjuk; riwayat latihan memiliki tombol hapus sendiri di halaman Latihan.
8. Latihan Mandiri dapat dibuka kapan saja. Jika ada topik yang belum selesai, dialog peringatan muncul lebih dulu dengan pilihan **Kembali ke Topik** dan **Lanjutkan Tetap**. Tidak ada penguncian.
9. Latihan Mandiri bersifat formatif: tidak memberi skor, tidak memengaruhi bintang, dan tidak menambah syarat ketuntasan topik.
10. **Halaman Materi** dibuat ringkas, terbaca, dan interaktif: hero kertas singkat, **Baca singkat** enam bagian per topik dengan paragraf penjelas asli beranimasi, enam **Kartu kilat** per topik (30 kartu), **Zona coba** yang menonjol, video animasi yang langsung terlihat, audio di balik lipatan, CTA kuis ringkas, dan **Catatan lengkap** berisi tujuan serta seluruh uraian asli yang dapat dibuka. Penanda selesai kartu hanya berlaku untuk sesi halaman; progres kurikulum tetap disimpan di `localStorage`.
11. **Status topik** memakai tiga nilai eksplisit: **Belum** (belum ada aktivitas), **Lanjut** (materi sudah dibuka atau kuis sudah dikerjakan, tetapi belum keduanya), dan **Selesai** (materi dibuka dan kuis selesai). Status diturunkan dari data tersimpan, dinormalkan saat dimuat, dan tetap dapat ditampilkan saat `localStorage` diblokir.

### Petunjuk Penggunaan linear

Halaman Petunjuk tidak lagi berupa demo interaktif. Isinya sekarang satu kolom panduan yang dibaca berurutan:

- **Pembuka** **Buka Topik 1 dulu** dengan dua CTA, **Buka Daftar Topik** dan **Latihan Mandiri**.
- **Lima langkah bernomor**: pilih topik, baca/tonton/dengar, coba aktivitas, kerjakan kuis, latih dengan cerita baru. Setiap langkah menyebut tombol yang dipakai (**Baca singkat**, **CC**, **Transkrip**, **Audio**, **Kartu kilat**, **Zona coba**, **Kerjakan Kuis**, **Hint**) dan label halaman asalnya; ikon diganti angka agar urutan langsung terbaca.
- **Progres dan privasi**: kartu `useProgress` dengan bilah bintang/15, empat angka, penjelasan `localStorage`, dan **Hapus Progres** berkonfirmasi. Reset hanya menghapus `plsv-progress-v1`, bukan riwayat Latihan. Jika penyimpanan diblokir, kartu menampilkan progres kosong tanpa menghentikan halaman.
- **Kredit** dilipat dalam `<details>`; tautan **Kembali ke Beranda** menutup halaman.

Tidak ada lab, pemutar contoh, atau peta langkah yang dapat diketuk. Halaman dibatasi `max-w-3xl`, memakai gaya kertas/doodle, target minimal 44 px, cincin fokus 3 px, dan mode gerak berkurang.

---

## 3. Aktivitas eksplorasi per topik

Timbangan Digital dipakai di eksplorasi Topik 3 dan 4 serta langkah 3 Latihan Mandiri. Topik 1, 2, dan 5 memakai drag-and-drop.

| Topik | Aktivitas | Interaksi |
|---|---|---|
| 1 | **Labeli Bagian Persamaan** | Menempatkan label variabel/koefisien/konstanta pada bagian `2x + 7 = 15`. |
| 2 | **Pasangkan Bentuk Aljabar** | Memasangkan bentuk seperti `3x + 2x` dengan hasil `5x`. |
| 3 | **Timbangan Digital** | Menjaga kesetaraan `2x + 7 = 15` dengan operasi pada kedua ruas atau satu ruas. |
| 4 | **Timbangan untuk Menyelesaikan** | Menyelesaikan `3x - 4 = 11` langkah demi langkah sambil melihat kesetaraan tiap baris. |
| 5 | **Rakit Model Matematika** | Menyusun `4x + 2000 = 26000` dari cerita Rina; tersedia pengecoh. |

Semua aktivitas formatif, memiliki tombol **Cek Jawaban**, umpan balik per bagian, dan **Ulangi/Coba Lagi**. Tidak ada aktivitas yang mengunci kuis atau progres topik.

### Drag-and-drop yang ramah sentuh

Implementasi memakai pointer events kustom (`src/components/activities/dragDrop.tsx`), bukan HTML5 drag-and-drop. Tiga jalur interaksi tersedia:

- seret dengan mouse;
- seret dengan jari pada layar sentuh;
- ketuk label untuk memilih, lalu ketuk target untuk menempatkan;
- dukungan keyboard pada tombol sumber/target.

Target drop berukuran minimal 44×44 px, memiliki `aria-label`, dan status pilihan disampaikan lewat `aria-live`. Uji manual memastikan drag mouse, drag sentuh, dan tap-select bekerja.

### Baca singkat Halaman Materi

Sebelum kartu, halaman materi menampilkan **Baca singkat** (`src/components/material/MateriReader.tsx`). Setiap topik memiliki enam `materi.bagian`; setiap layar memuat tepat satu bagian beserta seluruh paragraf dan rumus aslinya, jadi teks penjelas tidak hilang dan tidak perlu dibuka dari lipatan. Penghitung dan titik progres menunjukkan posisi bagian; **Sebelumnya** dan **Berikutnya** memindahkan bagian, lalu **Coba kartu** mengarah ke dek.

- Teks disajikan sebagai bacaan, bukan dinding teks: paragraf utama lebih besar, jarak baris 1,65–1,7, dan baris kanan dibatasi oleh kolom baca. Di ponsel bacaan satu kolom; mulai 768 px judul berada di kolom kiri dan paragraf di kolom kanan (kurang lebih 584 px pada 1280 px) agar panjang baris tetap nyaman.
- Animasi masuk dibuat bertahap: judul naik, garis bawah bergambar seperti tangan, paragraf muncul berurutan setiap 110 ms, lalu kotak rumus menyusul. Titik progres memanjang saat aktif. Semuanya berhenti seketika pada `prefers-reduced-motion: reduce`.
- Setiap perubahan bagian diumumkan lewat satu wilayah `aria-live` halus yang menyebut nomor dan judul bagian. Tombol memiliki target 44 px dan cincin fokus global 3 px. Komponen di-*key* berdasarkan `topik.id` sehingga pindah topik kembali ke bagian 1.
- CTA dan tautan lompat bagian memakai `src/lib/scroll.ts`, yang memanggil `scrollIntoView` dan mencegah navigasi hash mentah. Ini penting karena `HashRouter` memakai hash untuk rute: `href="#kartu-kilat"` tanpa penanganan akan berubah menjadi halaman tidak ditemukan. Penanganan yang sama dipakai **Coba sendiri** di dek dan **Lewati ke konten**.

### Kartu kilat Halaman Materi

Halaman Materi memakai dek enam kartu per topik (`src/content/lessonCards.ts`), 30 kartu total, dengan lima jenis interaksi:

| Jenis | Contoh |
|---|---|
| Pilih jawaban | Total harga 3 buku, koefisien `x`, model dari cerita |
| Ketuk bagian | Menamai variabel, koefisien, dan konstanta pada `3x + 4000` |
| Susun langkah | Menyelesaikan `2x + 7 = 15` langkah demi langkah |
| Timbangan mini | Membandingkan operasi pada kedua ruas dan satu ruas |
| Urutkan langkah | Variabel → model → selesaikan → periksa (khusus Topik 5) |

Setiap kartu memberi umpan balik langsung dan dapat diulang. Titik progres dan label **Selesai** hanya menandai kartu yang sudah dicoba pada sesi halaman; tidak mengubah bintang atau status topik. Dek di-*key* berdasarkan `topik.id` agar pindah topik selalu kembali ke kartu pertama. Uraian lengkap tetap tersedia di lipatan **Catatan lengkap**.

---

## 4. Latihan Mandiri

- **8 konteks cerita**: Olahraga, Makanan, Permainan, Musik, Belanja, Sekolah, Transportasi, Lingkungan.
- **Template cerita + angka acak**: 3 struktur per konteks (24 template) dipadukan dengan angka yang dibangkitkan ulang. Jumlah soal tidak dibatasi dan antarmuka tidak menampilkan hitungan tetap; soal baru tidak mengulang template/token sebelumnya.
- Model selalu `ax + b = c`, dengan `a ≠ 0`, `x` bilangan bulat, dan nilai kontekstual yang wajar (misalnya kelipatan harga).
- Empat langkah berurutan:
  1. menentukan variabel dan artinya;
  2. menyusun model matematika;
  3. menyelesaikan persamaan (boleh memakai Timbangan Digital);
  4. menarik kesimpulan dengan nilai dan satuan.
- **Pemilih konteks** (`src/components/practice/ContextPicker.tsx`) dibuat seperti papan cerita: hero kertas ringkas, delapan kartu dunia berwarna dengan ikon besar dan cuplikan 2–3 kata, serta animasi masuk bertahap. Badge **Soal tanpa batas** dan ikon tak hingga menggantikan label **3 cerita**/**3 variasi**; tidak ada jumlah soal tetap di mana pun.
- Setiap kartu bereaksi saat hover/fokus: terangkat 4 px, border mengikuti warna dunia, ikon bergoyang, panah terisi, dan ikon hantu di sudut menguat. Tombol **Kejutkan aku** mengocok tumpukan kartu selama 620 ms lalu memilih konteks acak; pada `prefers-reduced-motion: reduce` konteks langsung dipilih tanpa animasi. Semua kontrol tetap berupa `button` native dengan target minimal 44 px.
- **Cara main** menggantikan empat butir teks dan paragraf panjang: empat chip langkah yang dapat diketuk (Pilih cerita → Misalkan x → Selesaikan → Simpulkan), satu baris penjelasan aktif dalam `aria-live`, dan tiga fakta singkat (**Hint bertingkat**, **Umpan balik langsung**, **Bebas mencoba**). Chip memakai `aria-pressed`; panah dan warna aktif menunjukkan langkah yang sedang dijelaskan.
- **Sesi soal** (`PracticeSession.tsx`) memakai bilah atas ringkas (ganti dunia, konteks, nomor soal, soal baru), kartu cerita dengan angka disorot dan tombol **Tandai pertanyaan**, jalur empat langkah, serta kartu kerja berisi judul singkat, satu baris petunjuk, dan baki interaktif: huruf `x` untuk variabel, potongan model (`x`, angka, `+`, `=`), serta potongan kesimpulan (`Jadi,`, nilai, satuan). Instruksi paragraf panjang, catatan template, dan catatan kaki dihapus.
- Langkah berikutnya terbuka setelah jawaban langkah saat ini benar. Salah menjawab tidak menghukum; siswa dapat mencoba lagi tanpa batas.
- Hint bertingkat hanya berisi pertanyaan pengarah, bukan jawaban akhir. Panel hint dapat ditutup, menampilkan 1/2 lalu 2/2, dengan titik kemajuan.
- Umpan balik muncul langsung dengan pesan singkat; pembahasan lengkap dari langkah yang benar tampil pada ringkasan dan riwayat.
- **Soal baru** membuat variasi baru dan menaikkan nomor soal; **Ganti dunia** kembali ke pemilih. Tidak ada nilai `x` yang ditampilkan sebelum langkah 3.
- **Ringkasan selesai** (`PracticeFinish.tsx`) menampilkan piala, empat baris jawaban (variabel, model, nilai, kesimpulan), tombol **Soal baru**, **Pilih dunia**, dan **Riwayat**, serta penanda **Tersimpan di riwayat · n soal**.
- **Riwayat latihan** (`PracticeHistory.tsx` + `usePracticeHistory.ts`) menyimpan soal yang sudah menyelesaikan empat langkah di `localStorage`, terbaru di atas, tanpa timestamp. Setiap entri dapat dibuka untuk melihat variabel, model, nilai, dan kesimpulan; daftar mendukung **Lihat semua** dan penghapusan dengan konfirmasi.
- Pemeriksa model menerima ruas kiri/kanan bertukar, urutan suku, spasi, `×`/`*`, dan titik ribuan Indonesia. Model yang hanya merupakan kelipatan persamaan lain ditolak karena tidak sesuai cerita.
- Pemeriksa variabel dan kesimpulan memakai kata kunci wajib + alternatif, serta memeriksa nilai `x` dan satuan pada kesimpulan.
- Setelah jawaban benar, fokus berpindah ke **Lanjut**; perpindahan langkah memfokuskan judul langkah baru tanpa mengubah rute.

---

## 5. Kuis dan gamifikasi

- **5 soal per topik** (25 soal untuk lima topik), campuran pilihan ganda dan isian angka.
- Umpan balik dan pembahasan muncul langsung setelah **Periksa Jawaban**; jawaban tidak dapat diubah pada percobaan itu.
- Kuis dapat diulang tanpa batas. Urutan soal dan opsi diacak per percobaan.
- Skor akhir ditampilkan sebagai `benar/total`; bintang dihitung dari **skor terbaik**:
  - 3 bintang: ≥ 90%
  - 2 bintang: ≥ 70%
  - 1 bintang: ≥ 50%
  - 0 bintang: < 50%
- Bintang yang sudah diperoleh tidak turun bila percobaan berikutnya lebih rendah.
- Gamifikasi ringan: bintang, penanda progres, penanda topik selesai, dan perayaan hasil. **Tidak ada** leaderboard, poin, badge, atau streak.
- Tidak ada gating: topik berikutnya tetap dapat dibuka meskipun skor rendah atau kuis belum dikerjakan.

---

## 6. Simulasi Timbangan Digital

- Status seimbang/miring dihitung dari **ekuivalensi aljabar** terhadap persamaan awal, bukan sekadar riwayat tombol.
- Operasi pada satu ruas umumnya membuat timbangan miring. Bila operasi yang sama diterapkan pada ruas lain sehingga persamaan kembali ekuivalen, timbangan kembali seimbang.
- UI menyediakan target **Kedua ruas / Ruas kiri / Ruas kanan** agar kasus satu ruas dapat didemonstrasikan.
- Operasi: tambah, kurang, kali, bagi. Pembagian dengan nol dan perkalian dengan nol diblokir. Operasi yang tidak mengubah persamaan (misalnya tambah 0 atau kali 1) diberi pesan khusus.
- Pembagian yang menghasilkan pecahan dan nilai negatif **diizinkan**; ditampilkan dengan KaTeX dan label yang jelas.
- Tersedia **Batalkan langkah** dan **Kembalikan ke awal**.
- Di Latihan Mandiri langkah 3, nilai `x` yang ditemukan timbangan mengisi kolom jawaban; siswa tetap menekan **Periksa Jawaban**. Bila timbangan miring, pengecekan dinonaktifkan sampai persamaan dikembalikan.
- Animasi menghormati `prefers-reduced-motion`; status juga disampaikan lewat teks dan `aria-live`.

---

## 7. Media dan aset

Setiap set media memiliki aset lokal di `public/media/topik-N/`. Lima topik memakai empat set: Topik 1 → `topik-1/`, Topik 2 → `topik-2/`, Topik 3 dan 4 → `topik-3/`, Topik 5 → `topik-4/`.

- `audio.mp3` — gabungan narasi Bahasa Indonesia;
- `video.mp4` — animasi kartun lima adegan, 854×480, 24 fps;
- `poster.png` — poster dari adegan kedua;
- `captions.vtt` — caption WebVTT yang sudah disesuaikan dengan timeline.

| Topik | Audio | Video | Poster | Caption |
|---|---:|---:|---:|---:|
| 1 | 77,9 dtk · 623.220 B | 77,8 dtk · 1.019.424 B | 23.667 B | 1.361 B |
| 2 | 69,8 dtk · 558.436 B | 69,7 dtk · 900.831 B | 23.596 B | 1.096 B |
| 3 | 69,8 dtk · 558.645 B | 69,8 dtk · 894.313 B | 20.114 B | 1.103 B |
| 4 | 65,7 dtk · 525.626 B | 65,6 dtk · 883.306 B | 21.570 B | 1.078 B |

Total aset media sekitar 6,06 MB (6.057.386 B). Setiap video memiliki lima chapter dan satu checkpoint setelah adegan ketiga atau keempat. Checkpoint menjeda video, memberi satu soal pilihan ganda, menampilkan pembahasan bila benar, dan menyediakan tombol coba lagi, lewati, serta lanjutkan. Modal checkpoint memakai lapisan selebar viewport (bukan kotak video), mengunci gulir latar, dan menjebak fokus di dalam dialog agar tetap terbaca dan dapat dioperasikan dengan keyboard di layar 360 px.

Ketentuan yang dipenuhi:

- Semua pemutar memakai `preload="none"`; tidak ada autoplay.
- Video memakai `playsInline`, caption Bahasa Indonesia, poster, dan transkrip.
- Ukuran file dan durasi ditampilkan dari metadata di `topics.json`.
- Seluruh aset dimuat dari path relatif melalui `assetUrl()`; tidak ada CDN atau domain eksternal.
- Video dibuat khusus untuk proyek ini: narasi per adegan dengan edge-tts voice `id-ID-GadisNeural`, ilustrasi dan frame animasi dengan Pillow, lalu MP4 H.264 dengan FFmpeg dari imageio-ffmpeg.
- `scripts/cartoon_art.py` menyimpan bentuk dasar dan karakter; `scripts/cartoon_scenes.py` menyimpan naskah, animasi 20 adegan, chapter, dan checkpoint; `scripts/generate_media.py` menangani TTS, caption, video, dan metadata.

Rincian lisensi dan alat produksi ada di `CREDITS.md`.

---

## 8. Lingkungan dan verifikasi

- Node.js v24.18.0, npm 11.16.0.
- Python 3.12.10; `edge-tts 7.3.1`, `imageio-ffmpeg 0.6.0`, `pillow 13.0.0`.
- `npm test`: **92 test lulus** dalam 12 berkas.
- `npm run check`: TypeScript, test, dan build produksi lulus.
- Uji visual: 320, 360, 640, dan 1280 px; tidak ada gulir horizontal pada Beranda, Daftar Topik, halaman materi, pemutar, maupun modal checkpoint.
- Uji Beranda: hero 328×622 px di 360 px dan 992×560 px di 1280 px. Mini challenge 294×283 px di 360 px; seluruh tombol jawaban menerima klik/tap karena maskot pensil memakai `pointer-events-none`. Jawaban salah `2` menampilkan **Belum tepat. Coba lagi.** dan animasi goyang; jawaban benar `4` menampilkan **Tepat! x = 4.**, mengunci semua pilihan, dan memicu lompatan maskot serta tiga kilau.
- Uji dialog petunjuk: 336×466 px di 360 px dan 448×455 px di 1280 px; satu CTA **Mulai Belajar** selebar kartu, tanpa teks terpotong. Gulir latar terkunci, fokus awal berada di **Tutup petunjuk**, Tab/Shift+Tab berputar di dalam dialog, Escape menutup, dan fokus kembali ke tombol **Petunjuk Penggunaan**.
- Uji Daftar Topik: grid 1 kolom pada 320/360 px dan 2 kolom pada 640/1280 px. Progres kosong menampilkan **Mulai di sini** pada Topik 1 dengan lima status **Belum**; progres sebagian menampilkan **Selesai**, **Lanjut**, dan **Belum** sesuai urutan; semua selesai menampilkan lima **Selesai** serta pesan perayaan. Jumlah bintang pada kartu dan strip progres sesuai data tersimpan. Kartu setinggi 220–246 px, CTA Latihan 44 px, tidak ada gulir horizontal. Fokus keyboard mencapai kartu dengan cincin 3 px; mode gerak berkurang mematikan animasi masuk dan mengambang.
- Uji Halaman Materi: seluruh 30 kartu pada lima topik diselesaikan lewat interaksi halaman (pilih jawaban, ketuk bagian, susun langkah, timbangan mini, urutkan langkah); setiap kartu menampilkan **Selesai!**, label **Selesai**, dan mengisi titik progres. Tombol **Coba sendiri** mengarah ke `#zona-coba`; tautan kuis dan topik berikutnya benar. Pindah topik mengembalikan dek ke kartu 1/6 (regresi ditemukan saat QA dan diperbaiki dengan `key={topik.id}`).
- Uji **Baca singkat**: kelima topik memiliki 6 bagian dan diuji pada 320, 360, 640, dan 1280 px. Bacaan menampilkan paragraf asli lengkap; penghitung berubah dari 1/6 ke 6/6; **Sebelumnya** nonaktif pada bagian pertama; **Coba kartu** tersedia pada bagian terakhir. Seluruh tombol 44 px atau lebih; pada 320 px label **Coba kartu** tetap satu baris. Animasi `reader-title-in` 0,48 dtk, `reader-line-in` 0,52 dtk, `reader-formula-in` 0,54 dtk, dan garis bawah 0,7 dtk berjalan, lalu berdurasi 1e-06 dtk dengan opasitas akhir 1 saat mode gerak berkurang. Tab mencapai **Berikutnya** dengan cincin fokus 3 px; Spasi memajukan bagian dan fokus tetap di tombol; `aria-live` berubah menjadi **Bagian 2 dari 6: Kedua ruas harus seimbang**. Pindah topik mereset bacaan ke bagian pertama.
- Uji tautan bagian: sebelum perbaikan, klik `#kartu-kilat` mengubah hash rute dan menampilkan halaman tidak ditemukan. Setelah memakai `scrollToSection`/`handleSectionLink`, **Coba kartu** tetap di `#/topik/topik-1/materi`, menggulir tajuk kartu ke 96 px dari atas, dan mempertahankan fokus pada tajuk. **Coba sendiri** pada kartu 4/4 tetap di rute materi dan menggulir **Zona coba** ke 96 px; **Lewati ke konten** memindahkan fokus ke `main`, tanpa mengubah rute.
- Uji tata letak Halaman Materi: 320, 360, 640, dan 1280 px; `scrollWidth` sama dengan `clientWidth` di semua lebar, termasuk saat audio, **Catatan lengkap**, dan **Baca singkat** terbuka. Pada 320 px, catatan (286 px) dan rumus panjang memakai gulir horizontal di dalam kotaknya, bukan pada halaman. Seluruh tombol kecil, chip, dan target aktivitas minimal 44 px; Tab mencapai dek dengan cincin fokus 3 px dan Enter pada **Berikutnya** memajukan kartu. Mode `prefers-reduced-motion: reduce` menghasilkan durasi animasi/transisi 1e-06 dtk dan `scroll-behavior: auto`.
- Uji interaksi: dialog Latihan, pemilihan konteks, empat langkah, hint, Timbangan Digital hingga `x = 13`, ringkasan, Soal baru, Ganti dunia; kuis umpan balik langsung, skor 4/5 → 2 bintang, pengulangan 5/5 → 3 bintang; drag mouse dan sentuh; tap-select dan keyboard.
- Uji pemilih **Latihan Mandiri**: pada 320, 360, 640, dan 1280 px `scrollWidth` sama dengan `clientWidth`. Kartu dunia berukuran 142×152 px di 320 px, 162×152 px di 360 px, 301×155 px di 640 px, dan 242×154 px di 1280 px; tersusun 2 kolom di ponsel dan 4 kolom di 1280 px, tanpa label terpotong. Statistik hero menampilkan **8 dunia**, **Soal tanpa batas**, dan **4 langkah**; badge tak hingga tampil di setiap kartu dan tidak ada lagi teks **3 cerita**/**3 variasi** di halaman. Tombol **Kejutkan aku** membuka soal acak; chip **Cara main** mengganti satu baris penjelasan dan mengatur `aria-pressed`. Hover mengangkat kartu, mengganti border, memutar ikon, dan mengisi panah; Tab mencapai kartu dengan cincin fokus 3 px dan Spasi membuka soal. Mode gerak berkurang menghasilkan durasi 1e-06 dtk dan `scroll-behavior: auto`.
- Uji **sesi Latihan Mandiri**: pada 320/360/1280 px tidak ada gulir horizontal; bilah sesi berukuran 288×44, 328×44, dan 992×44 px. Kicker konteks disembunyikan di 320 px agar nama konteks dan nomor soal tetap utuh; tidak ada tombol atau kolom isian di bawah 44 px. Kartu cerita menyorot angka, **Tandai pertanyaan** menggarisbawahi kalimat tanya, dan jalur empat langkah menampilkan status selesai/aktif/terkunci. Tidak ada paragraf instruksi panjang, catatan template, atau teks **Nilai x** sebelum langkah 3; badan sesi sekitar 100–122 kata termasuk navigasi. Hint dapat dibuka (1/2 → 2/2) dan ditutup, baki `x`/angka/operator menyusun jawaban, dan **Timbangan Digital** hanya muncul saat dibuka. Setelah jawaban benar fokus berpindah ke **Lanjut**; tidak ada kebocoran nilai `x` sebelum langkah penyelesaian.
- Uji **ringkasan dan riwayat**: menyelesaikan cerita menampilkan **Cerita selesai!**, empat baris jawaban, dan **Tersimpan di riwayat · 1 soal**. Entri tersimpan di `plsv-latihan-riwayat-v1`, bertahan setelah muat ulang, dapat dibuka untuk melihat variabel/model/nilai/kesimpulan, dan dapat dihapus lewat konfirmasi **Ya, hapus** hingga tersisa keadaan kosong. Daftar 7 entri menampilkan lima lebih dulu, **Lihat semua (7)** membuka seluruhnya tanpa gulir horizontal di 320 px; target hapus, ringkas, dan buka-tutup minimal 44 px. Mode gerak berkurang dan konsol bersih.
- Uji checkpoint video: Topik 1 (62,4 dtk), Topik 2 (42,2 dtk), Topik 3 (29,7 dtk), Topik 4 (52 dtk), dan Topik 5 (39,5 dtk) menjeda video dan menampilkan modal. Di 360×900 modal berukuran 360×900 dengan kartu 336 px; di 1280×900 kartu 512 px. Alur salah → **Coba lagi** → benar → **Lanjutkan video** diuji pada Topik 1 dan 3; **Lewati cek** diuji pada Topik 2 dan 4. Gulir latar terkunci saat modal terbuka dan pulih setelah ditutup. Fokus berpindah ke opsi pertama, lalu ke **Coba lagi** atau **Lanjutkan video**; Tab dan Shift+Tab berputar di dalam modal. Video melanjutkan dari waktu checkpoint tanpa memicu ulang.
- Uji pemutar: poster tampil sebelum pemutaran; `preload="none"` tidak meminta MP4 sebelum diputar; tombol chapter bekerja sebelum pemutaran pertama; caption WebVTT (12–17 cue per topik) tampil sesuai waktu. Permintaan MP4 memakai byte range `206`.
- Uji media: endpoint audio/video/poster/caption merespons dengan content type benar; tidak ada permintaan ke domain eksternal; konsol browser bersih.
- Uji **Petunjuk Penggunaan**: pada 320/360/640/768/1280 px `scrollWidth` sama dengan `clientWidth` dan tidak ada elemen yang melewati viewport. Lima langkah bernomor tampil berurutan dengan judul dan label halaman yang benar; CTA mengarah ke `#/topik` dan `#/latihan`, tautan bawah ke `#/`. Kredit tertutup secara default dan terbuka saat ringkasan diklik. **Hapus Progres** membuka modal konfirmasi, menjebak fokus, mengembalikan fokus ke tombol asal setelah **Batal**, dan menghapus `plsv-progress-v1` setelah **Ya, Hapus** hingga bilah kembali ke 0/15. Kelima target halaman minimal 44×44 px (tombol modal juga 44 px setelah animasi selesai); cincin fokus 3 px terlihat pada kedua CTA, ringkasan kredit, dan navigasi; mode `prefers-reduced-motion: reduce` menghasilkan durasi 1e-06 dtk dan `scroll-behavior: auto`; konsol dan exception kosong. Tinggi halaman 2.322 px di 320 px dan 1.557 px di desktop.
- Build produksi diuji dari subfolder; aset relatif, route hash, dan media termuat.

Peringatan build yang diketahui: chunk utama > 500 kB (758,3 kB / 220,8 kB gzip; CSS 145,4 kB / 28,3 kB gzip) karena KaTeX dan seluruh konten dibundel. Build tetap berhasil; untuk media offline satu bundel dinilai dapat diterima. Jika perlu, optimasi lanjutan dapat memecah chunk atau memuat KaTeX secara dinamis.

---

## 9. Deviasi dan keputusan yang disetujui

1. **Topik 1 memakai drag-and-drop label**, bukan kolom isian seperti contoh di spec bagian 3.3. Ini sesuai permintaan pemilik proyek; tombol **Cek Jawaban** tetap ada.
2. **Timbangan Digital tidak dipakai sebagai aktivitas generik semua topik**, melainkan hanya Topik 3 dan langkah 3 Latihan. Topik 1, 2, dan 4 mendapat aktivitas yang sesuai konsepnya.
3. **Gamifikasi ringan** ditambahkan atas permintaan pemilik: bintang, progres, dan perayaan. Tidak ada leaderboard/poin/streak agar tetap selaras dengan semangat spec.
4. **Latihan Mandiri memakai mastery gating antar langkah** (langkah berikutnya setelah jawaban benar). Ini keputusan pedagogis, bukan penguncian topik.
5. **Kuis berisi 5 soal per topik** meskipun spec hanya menyebut "beberapa soal".
6. **Caption WebVTT** ditambahkan meskipun spec hanya mewajibkan transkrip audio, sebagai nilai tambah aksesibilitas.
7. **Media dihasilkan dengan TTS Microsoft Edge** karena lingkungan awal tidak memiliki voice Indonesia offline. Aset final sudah disertakan; regenerasi memerlukan internet.
8. **Latihan Mandiri tidak membatasi jumlah cerita**: 24 template dipadukan dengan angka acak, dan antarmuka menyebut **Soal tanpa batas** alih-alih jumlah tetap. **Riwayat latihan** ditambahkan atas permintaan pemilik, disimpan lokal tanpa timestamp atau data pribadi, dan terpisah dari reset progres topik.

---

## 10. Status konten dan tindak lanjut

| Konten | Status | Catatan |
|---|---|---|
| Materi 5 topik (`topics.json`) | `final` | 6 bagian per topik; siap dipakai, validasi ahli tetap disarankan. |
| Media 4 set | `final` | Audio, video, poster, caption, transkrip lengkap; dipakai ulang untuk lima topik. |
| Kuis 5 topik | `draft` | 25 soal; menunggu validasi ahli. |
| Template Latihan (24) | `draft` | 8 konteks × 3; menunggu validasi ahli. |

Tindak lanjut yang disarankan:

- [ ] Validasi ahli materi lima topik, aktivitas, 25 soal kuis, dan 24 template cerita.
- [ ] Pastikan tidak ada irisan dengan instrumen pretest/posttest penelitian.
- [ ] Ubah `meta.status` kuis dan template dari `draft` menjadi `final` setelah validasi.
- [ ] Tinjau ketentuan penggunaan voice TTS Microsoft sebelum publikasi komersial.
- [ ] Jika dideploy, unggah isi `dist/` beserta folder `media/` dan uji sekali lagi di URL subfolder yang sebenarnya.

---

## 11. Struktur dokumentasi

- `README.md` — cara menjalankan, build, deploy, dan regenerasi media.
- `CREDITS.md` — lisensi pustaka, alat produksi, voice, dan aset.
- `NOTES.md` — dokumen ini: keputusan final, status, dan tindak lanjut.
- `RENCANA_IMPLEMENTASI.md` — rencana kerja awal (arsip historis; sebagian status di dalamnya sudah tidak berlaku).
