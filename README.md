# PLSV — Media Pembelajaran Interaktif

Media pembelajaran statis untuk **Persamaan Linear Satu Variabel (PLSV)** kelas VII SMP. Materi disusun dalam lima topik berurutan, dilengkapi eksplorasi interaktif, simulasi Timbangan Digital, Latihan Mandiri dengan soal yang dibangkitkan otomatis, kuis dengan umpan balik langsung, dan gamifikasi ringan (bintang dan progres).

Aplikasi berjalan sepenuhnya di browser. Tidak ada backend, login, atau pengumpulan data pribadi. Progres belajar hanya disimpan di `localStorage` perangkat.

Media ini dibatasi pada **PLSV**. Pertidaksamaan linear satu variabel (PtLSV), garis bilangan pertidaksamaan, dan SPLDV tidak dibahas. Contoh, konteks, dan tujuan pembelajaran mengikuti bagian PLSV pada modul ajar guru.

## Fitur

- **Beranda fokus** dengan satu CTA **Mulai Belajar**, tantangan mini `x + 3 = 7` berumpan balik, maskot pensil beranimasi, dan dialog petunjuk tiga langkah. Tidak ada kartu topik atau paragraf panjang di Beranda.
- **Daftar Topik berbentuk kartu**: grid satu kolom di ponsel dan dua kolom di layar lebar, judul pendek, tagline satu baris, status **Belum / Lanjut / Selesai**, bintang, dan stiker konsep. Topik berikutnya ditandai **Mulai di sini** atau **Lanjut**; detail panjang tetap tersedia lewat nama aksesibel kartu. Total bintang seluruh topik adalah 15 (3 per topik).
- **5 topik berurutan**
  1. Kenali variabel — Variabel · koefisien · konstanta
  2. Rapikan bentuk — Bentuk aljabar dan suku sejenis
  3. Timbang persamaan — Makna tanda sama dengan dan ekuivalensi
  4. Selesaikan PLSV — Sifat persamaan dan operasi invers
  5. Cerita jadi model — Dari soal cerita ke persamaan
- **Materi ringkas, terbaca, dan interaktif**: hero kertas singkat, **Baca singkat** yang menampilkan satu bagian materi per layar dengan paragraf asli, animasi teks bertahap, judul bergaris tangan, rumus yang muncul menyusul, serta navigasi bagian; **Kartu kilat** berisi enam kartu per topik (30 kartu) dengan lima jenis interaksi (pilih jawaban, ketuk bagian, susun langkah, timbangan mini, dan urutkan langkah), **Zona coba** yang menonjol, video animasi yang terlihat, audio narasi di balik lipatan, CTA kuis ringkas, serta **Catatan lengkap** berisi tujuan dan seluruh uraian asli yang dapat dibuka. Penanda selesai kartu hanya berlaku untuk sesi halaman; progres kurikulum tetap disimpan di `localStorage`.
- **Video animasi kartun** lima adegan per topik, lengkap dengan chapter, cek pemahaman di tengah video, pembahasan, caption, poster, dan transkrip. Video dapat diulang, dilewati, atau dimulai dari bagian tertentu.
- **Audio narasi** berbahasa Indonesia dengan ukuran file dan durasi yang tertera. Semua pemutar memakai `preload="none"`.
- **Eksplorasi interaktif**:
  - Topik 1: Labeli Bagian Persamaan (drag-and-drop)
  - Topik 2: Pasangkan Bentuk Aljabar (drag-and-drop)
  - Topik 3: Timbangan Digital untuk menjaga kesetaraan (simulasi operasi dua ruas)
  - Topik 4: Timbangan untuk Menyelesaikan `3x - 4 = 11`
  - Topik 5: Rakit Model Matematika dari cerita (drag-and-drop)
- **Latihan Mandiri**: pemilih konteks berupa delapan kartu dunia berwarna dengan ikon beranimasi dan cuplikan singkat, tombol **Kejutkan aku** untuk memilih cerita acak, serta peta **Cara main** empat langkah yang dapat diketuk. Soal dibangkitkan dari 24 template cerita (8 konteks × 3 struktur) dengan angka acak, sehingga jumlah soal tidak dibatasi dan tidak ada hitungan tetap di antarmuka. Layar pengerjaan memakai kartu cerita dengan angka disorot, penanda pertanyaan, jalur empat langkah, baki potongan jawaban, hint bertingkat yang dapat dilipat, dan **Timbangan Digital** opsional. Setiap soal yang selesai masuk ke **riwayat latihan** lokal berisi variabel, model, nilai, dan kesimpulan, lalu dapat dibuka kembali atau dihapus.
- **Kuis**: 5 soal per topik, umpan balik dan pembahasan langsung, dapat diulang tanpa batas. Bintang diambil dari skor terbaik: 3 bintang ≥ 90%, 2 bintang ≥ 70%, 1 bintang ≥ 50%.
- **Petunjuk Penggunaan linear**: satu kolom berisi pembuka **Buka Topik 1 dulu** dengan tombol **Buka Daftar Topik** dan **Latihan Mandiri**, lalu lima langkah bernomor yang menyebut tombol yang akan dipakai (**Baca singkat**, **CC**/**Transkrip**/**Audio**, **Kartu kilat**/**Zona coba**, **Kerjakan Kuis**, dan **Hint**). Di bawahnya ada kartu progres `localStorage` dengan tombol hapus berkonfirmasi serta kredit yang dilipat; tidak ada demo interaktif, sehingga halaman dibaca lurus dari atas ke bawah.
- **Gamifikasi ringan**: bintang, penanda progres, dan perayaan hasil. Tidak ada peringkat, poin, atau streak.
- **Aksesibilitas**: navigasi keyboard, target sentuh besar, alternatif tap-untuk-memilih pada drag-and-drop, teks status `aria-live`, caption, transkrip, dan tautan bagian dalam halaman yang tetap aman untuk rute `HashRouter`.
- **Responsif**: diuji pada lebar 320 px, 360 px, hingga desktop tanpa gulir horizontal; modal cek pemahaman video dan dialog petunjuk memakai lapisan selebar viewport agar soal, langkah, dan tombol tetap terbaca di layar kecil.

## Teknologi

React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7 (`HashRouter`), dan KaTeX. Pengujian memakai Vitest dan Testing Library. Rincian lisensi ada di [CREDITS.md](CREDITS.md).

## Menjalankan proyek

Prasyarat: Node.js 22.12+ (diuji pada Node 24.18.0) dan npm.

```bash
npm install
npm run dev
```

Buka alamat yang ditampilkan Vite (biasanya `http://localhost:5173`).

### Skrip

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Server pengembangan Vite. |
| `npm run build` | Pemeriksaan TypeScript lalu build produksi ke `dist/`. |
| `npm run preview` | Menyajikan hasil build secara lokal. |
| `npm test` | Menjalankan seluruh unit/komponen test satu kali. |
| `npm run test:watch` | Test dalam mode watch. |
| `npm run check` | TypeScript + seluruh test + build produksi. |

## Deploy statis

Hasil build ada di `dist/`. Konfigurasi Vite memakai `base: './'`, sehingga aset dimuat secara relatif dan situs dapat ditempatkan di **subfolder** mana pun tanpa perubahan kode. Routing memakai `HashRouter` (URL seperti `.../#/topik/topik-1/materi`), jadi server tidak perlu aturan rewrite.

Langkah umum:

1. Jalankan `npm run build`.
2. Unggah **isi** folder `dist/` ke folder tujuan di hosting statis, misalnya `https://contoh.id/media/plsv/`.
3. Pastikan folder `media/` ikut terunggah.

Contoh untuk GitHub Pages: letakkan isi `dist/` di branch `gh-pages` atau folder yang dipakai Pages. Tidak ada URL absolut ke domain luar; seluruh aset aplikasi dan media bersifat lokal.

## Struktur proyek

```text
src/
  components/
    activities/     eksplorasi drag-and-drop dan Timbangan
    balance/        simulator Timbangan Digital
    help/           panduan lima langkah dan privasi progres
    home/           tantangan mini dan dialog petunjuk Beranda
    layout/         kerangka halaman dan navigasi
    material/       Baca singkat, Kartu kilat, dan lima papan interaksi Materi
    math/           renderer KaTeX
    media/          pemutar audio/video, caption, transkrip
    practice/       pemilih konteks, sesi soal, ringkasan, dan riwayat Latihan Mandiri
    topics/         kartu topik, tema kertas, dan stiker konsep
    ui/             tombol, kartu, modal, umpan balik, ikon
  content/
    topics.json     materi, eksplorasi, metadata media
    lessonCards.ts  definisi 30 kartu kilat Halaman Materi (6 per topik)
    topikRingkas.ts judul pendek dan tagline topik
    templates.json  24 template Latihan Mandiri (8 konteks)
    quiz/           soal kuis per topik
  hooks/            progres React dan riwayat Latihan
  lib/              generator soal, pemeriksa jawaban, ekuivalensi, format, riwayat latihan, dan gulir bagian
  pages/            Beranda, Topik, Materi, Kuis, Latihan, Petunjuk
scripts/
  generate_media.py  produksi audio/video/poster/caption + metadata
  cartoon_art.py     bentuk dasar, karakter, dan latar kartun
  cartoon_scenes.py  naskah dan animasi 20 adegan
public/
  media/topik-1..4/   empat set media, dipakai ulang untuk lima topik
```

## Konten dan media

- Materi, eksplorasi, dan metadata media: `src/content/topics.json`.
- Template Latihan Mandiri: `src/content/templates.json`.
- Soal kuis: `src/content/quiz/topik-1.json` … `topik-5.json` (5 soal per topik).
- Status konten: materi berstatus `final`; kuis dan template Latihan masih `draft` sampai divalidasi ahli. Lihat [NOTES.md](NOTES.md) bagian status konten.

### Regenerasi media

Aset media sudah disertakan di `public/media/`. Untuk membuat ulang (misalnya setelah mengubah narasi atau animasi di `scripts/cartoon_scenes.py`):

```bash
python -m pip install --user edge-tts imageio-ffmpeg pillow
python scripts/generate_media.py
# atau satu topik saja:
python scripts/generate_media.py --topic topik-1
```

Skrip akan:

- membuat lima narasi per topik, menggabungkannya menjadi `audio.mp3`, lalu menyesuaikan waktu caption;
- menggambar frame animasi 854×480 pada 24 fps dan mengirimkannya langsung ke FFmpeg;
- membuat `video.mp4`, `captions.vtt`, dan `poster.png`;
- menulis chapter dan checkpoint ke `src/content/topics.json`, lalu memperbarui durasi, ukuran file, dan transkrip.

Voice yang dipakai adalah `id-ID-GadisNeural` dari Microsoft Edge TTS, sehingga regenerasi memerlukan koneksi internet. FFmpeg diambil dari `imageio-ffmpeg`; Pillow menggambar seluruh ilustrasi. Tidak ada gambar stok atau aset dari CDN.

Media saat ini berdurasi 66–78 detik per set, dengan audio 514–609 KB dan video 863–996 KB. Total seluruh aset media (audio, video, poster, caption) 6.057.386 B atau sekitar 6,06 MB. Lima topik memakai empat set media: Topik 3 dan 4 berbagi `topik-3/`, sedangkan Topik 5 memakai ulang `topik-4/` agar narasi cerita tetap selaras.

## Penyimpanan progres

Progres disimpan di `localStorage` dengan key `plsv-progress-v1`:

- status topik diturunkan dari dua penanda: **Belum** (belum ada aktivitas), **Lanjut** (materi sudah dibuka atau kuis sudah dikerjakan, tetapi belum keduanya), dan **Selesai** (materi dibuka **dan** kuis diselesaikan minimal sekali);
- materi dianggap terbuka setelah halaman materi dikunjungi;
- skor kuis tidak mengunci topik berikutnya;
- bintang menyimpan nilai terbaik, bukan percobaan terakhir;
- Latihan Mandiri bersifat formatif dan tidak mengubah progres topik.

Progres dapat dihapus lewat halaman **Petunjuk → Progres di perangkat ini → Hapus Progres**. Semua akses `localStorage` dibungkus `try/catch`; jika penyimpanan diblokir atau data rusak, halaman tetap tampil dengan progres kosong dan status **Belum**.

Riwayat penyelesaian Latihan Mandiri disimpan terpisah di key `plsv-latihan-riwayat-v1`:

- soal dicatat sekali setelah empat langkah selesai, dengan urutan terbaru di atas;
- entri memuat konteks, cerita, variabel, model, nilai, dan kesimpulan;
- tidak ada timestamp, nama, atau data pribadi;
- riwayat dapat dibuka kembali atau dihapus dari halaman Latihan;
- **Atur Ulang Progres** hanya menghapus progres topik, bukan riwayat latihan.

## Pengujian dan verifikasi

- `npm test`: 92 test lulus dalam 12 berkas (generator, pemeriksa jawaban, ekuivalensi, progres, riwayat latihan, komponen aktivitas, simulator timbangan, alur Latihan, Beranda, Daftar Topik, Halaman Materi, dan Petunjuk Penggunaan).
- `npm run check`: TypeScript, test, dan build produksi lulus.
- Uji manual: 320, 360 px, dan desktop; tidak ada gulir horizontal; drag mouse dan sentuh berfungsi; alternatif tap dan keyboard tersedia; audio/video/caption/poster termuat lokal.
- Uji pemilih **Latihan Mandiri**: pada 320/360/640/1280 px tidak ada gulir horizontal; hero menyusut dari susunan satu kolom di ponsel menjadi dua kolom di 640 px, kartu dunia tersusun 2 kolom di ponsel dan 4 kolom di 1280 px. Kartu berukuran 142–301 px dengan target minimal 142×152 px; seluruh label dan cuplikan tetap utuh. Badge **Soal tanpa batas** dan ikon tak hingga tampil di hero serta setiap kartu; tidak ada lagi teks **3 cerita** atau **3 variasi**. Animasi masuk bertahap, reaksi hover/fokus (kartu terangkat 4 px, ikon bergoyang, panah terisi), dan mode gerak berkurang yang instan sudah diuji. Tab mencapai tombol acak, kartu, dan chip langkah dengan cincin fokus 3 px; Spasi mengaktifkan chip langkah. Tombol **Kejutkan aku** memilih cerita acak dan langsung membuka soal; chip **Cara main** mengganti satu baris penjelasan tanpa memuat ulang halaman. Riwayat kosong menampilkan ajakan singkat; setelah ada penyelesaian, entri terbaru tampil lebih dulu.
- Uji **sesi Latihan Mandiri**: pada 320/360/1280 px tidak ada gulir horizontal. Bilah sesi setinggi 44 px dengan target ikon minimal 44×44 px; kicker disembunyikan di bawah 360 px agar nama konteks dan nomor soal tetap utuh. Kartu cerita menyorot angka, **Tandai pertanyaan** menggarisbawahi kalimat tanya, dan jalur empat langkah menampilkan status selesai/aktif/terkunci. Tidak ada lagi paragraf instruksi panjang, catatan kaki template, atau teks **Nilai x** sebelum langkah 3; jumlah kata badan sesi turun menjadi sekitar 100–122 kata termasuk navigasi. Hint dapat dibuka (1/2 → 2/2) dan ditutup, baki huruf/angka/operator menyusun jawaban, dan **Timbangan Digital** hanya muncul saat dibuka. Setelah jawaban benar, fokus berpindah ke **Lanjut**; semua tombol/kolom isian minimal 44 px; tidak ada kebocoran nilai `x` sebelum langkah penyelesaian.
- Uji **ringkasan dan riwayat**: menyelesaikan cerita menampilkan **Cerita selesai!**, empat baris jawaban, dan **Tersimpan di riwayat · 1 soal**. Entri bertahan setelah muat ulang, dapat dibuka untuk melihat variabel/model/nilai/kesimpulan, mendukung **Lihat semua** saat lebih dari lima entri, dan dapat dihapus lewat konfirmasi **Ya, hapus**. Riwayat 320 px tidak menimbulkan gulir horizontal; target hapus, ringkas, dan buka-tutup minimal 44 px; mode gerak berkurang dan konsol bersih.
- Uji Halaman Materi: 30 kartu pada lima topik (6 per topik) diselesaikan satu per satu; penanda selesai dan titik progres terisi; tombol **Coba sendiri** menggulir ke **Zona coba** tanpa mengubah rute; pindah topik mengembalikan dek ke kartu pertama. Pada 320, 360, 640, dan 1280 px tidak ada gulir horizontal, termasuk saat **Catatan lengkap** dan audio dibuka. Seluruh tombol kecil di halaman ini berukuran minimal 44 px; Tab mencapai dek, kartu, dan aktivitas dengan cincin fokus 3 px; Enter pada **Berikutnya** memajukan kartu; mode gerak berkurang mematikan animasi.
- Uji **Baca singkat**: satu bagian tampil pada satu waktu dengan seluruh paragraf dan rumus aslinya; tombol **Berikutnya**/ **Sebelumnya** memindahkan bagian, titik progres dan penghitung ikut berubah, lalu **Coba kartu** menggulir ke `#kartu-kilat` tanpa berpindah rute. Kelima topik memiliki 6 bagian; pindah topik mengembalikan bacaan ke bagian pertama. Pada 320/360/640 px bacaan satu kolom, pada 1280 px dua kolom dengan lebar baris nyaman; tidak ada gulir horizontal halaman. Animasi judul, garis bawah, paragraf bertahap, dan rumus berjalan, lalu menjadi instan pada `prefers-reduced-motion: reduce`. Tab mencapai tombol bacaan dengan cincin fokus 3 px, Spasi/Enter mengaktifkannya, dan teks `aria-live` diperbarui.
- Uji checkpoint video: kelima topik menjeda video pada 62,4 dtk (Topik 1), 42,2 dtk (Topik 2), 29,7 dtk (Topik 3), 52 dtk (Topik 4), dan 39,5 dtk (Topik 5). Modal selebar viewport tampil utuh di 360 px dan 1280 px, mengunci gulir latar, memindahkan serta menjebak fokus, menerima jawaban salah → **Coba lagi** → jawaban benar → **Lanjutkan video**, dan menyediakan **Lewati cek** tanpa memicu ulang checkpoint.
- Uji pemutar: poster tampil sebelum pemutaran, `preload="none"` tidak mengunduh video sebelum diputar, tombol chapter bekerja sebelum pemutaran pertama, caption WebVTT tampil sesuai waktu, dan permintaan MP4 memakai byte range (206) dari server statis.
- Uji Beranda: pada 320, 360, dan 1280 px tidak ada gulir horizontal; CTA dan seluruh pilihan jawaban dapat diketuk. Jawaban salah `2` menampilkan **Belum tepat. Coba lagi.**, jawaban benar `4` menampilkan **Tepat! x = 4.**, mengunci pilihan, dan memicu lompatan maskot. Dialog petunjuk terkunci gulirnya, menjebak Tab/Shift+Tab, ditutup dengan Escape, dan mengembalikan fokus ke tombol **Petunjuk Penggunaan**.
- Uji Daftar Topik: pada 320, 360, 640, dan 1280 px tidak ada gulir horizontal; grid berubah dari satu menjadi dua kolom di 640 px. Status **Belum**, **Lanjut**, dan **Selesai**, jumlah bintang, serta penanda topik berikutnya tampil sesuai progres kosong, sebagian, dan semua selesai. Klik kartu membuka materi yang benar, kembali mempertahankan progres, dan CTA **Coba** membuka Latihan. Fokus keyboard mencapai kartu dengan cincin fokus 3 px; mode gerak berkurang mematikan animasi masuk dan mengambang.
- Uji **Petunjuk Penggunaan**: pada 320/360/640/768/1280 px `scrollWidth` sama dengan `clientWidth` dan tidak ada elemen keluar viewport. Lima langkah bernomor tampil berurutan dengan judul dan label halaman yang tepat; tautan **Buka Daftar Topik**, **Latihan Mandiri**, dan **Kembali ke Beranda** mengarah ke `#/topik`, `#/latihan`, dan `#/`; kredit tertutup secara default dan terbuka saat ringkasannya diklik. **Hapus Progres** membuka modal konfirmasi, menjebak fokus, mengembalikan fokus ke tombol asal setelah **Batal**, lalu menghapus `plsv-progress-v1` setelah **Ya, Hapus** dan memperbarui bilah progres ke 0/15. Kelima target halaman minimal 44×44 px; cincin fokus 3 px terlihat pada kedua CTA, ringkasan kredit, dan navigasi; mode gerak berkurang menghasilkan durasi animasi/transisi 1e-06 dtk dan `scroll-behavior: auto`; konsol dan exception kosong. Tinggi halaman 2.322 px di 320 px dan 1.557 px di desktop.
- Build produksi diuji dari subfolder untuk memastikan aset relatif dan route hash bekerja. Tautan **Coba kartu**, **Coba sendiri**, dan **Lewati ke konten** memakai penggulir bagian yang mencegah perubahan hash rute; tanpa penanganan ini, `#kartu-kilat` dibaca `HashRouter` sebagai halaman tidak ditemukan. Tidak ada permintaan ke domain eksternal dan tidak ada error di konsol browser.

Catatan: Vite menampilkan peringatan ukuran chunk utama (> 500 kB, 758,3 kB / 220,8 kB gzip; CSS 145,4 kB / 28,3 kB gzip) karena KaTeX dan seluruh konten dibundel. Ini bukan kegagalan build; untuk media pembelajaran offline, bundel tunggal tersebut masih wajar.

## Lisensi dan kredit

Kode aplikasi dan konten orisinal proyek ini. Pustaka pihak ketiga, voice TTS, FFmpeg, dan font yang dipakai saat produksi media dicatat di [CREDITS.md](CREDITS.md).
