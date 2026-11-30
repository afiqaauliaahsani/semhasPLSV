# Kredit dan Lisensi

Media pembelajaran **PLSV — Media Pembelajaran Interaktif** disusun untuk siswa SMP kelas VII. Dokumen ini mencatat pustaka, alat produksi, dan sumber aset yang dipakai.

## Kode dan pustaka

| Komponen | Versi | Lisensi | Pemakaian |
|---|---:|---|---|
| [React](https://react.dev/) / React DOM | 19.3.1 | MIT | Antarmuka aplikasi. |
| [React Router](https://reactrouter.com/) | 7.18.4 | MIT | Routing `HashRouter`. |
| [KaTeX](https://katex.org/) | 0.19.1 | MIT | Render notasi matematika. Font KaTeX dibundel lokal oleh Vite. |
| [Vite](https://vite.dev/) | 8.3.5 | MIT | Build dan server pengembangan. |
| [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react) | 6.1.2 | MIT | Integrasi React. |
| [TypeScript](https://www.typescriptlang.org/) | 5.9.3 | Apache-2.0 | Pemeriksaan tipe. |
| [Tailwind CSS](https://tailwindcss.com/) / @tailwindcss/vite | 4.3.3 | MIT | Gaya antarmuka. |
| [Vitest](https://vitest.dev/) | 5.0.5 | MIT | Unit dan komponen test. |
| [jsdom](https://github.com/jsdom/jsdom) | 30.1.3 | MIT | Lingkungan DOM untuk test. |
| [Testing Library](https://testing-library.com/) (React, jest-dom, user-event) | 16.3.3 / 7.0.1 / 14.6.8 | MIT | Pengujian komponen dan interaksi. |
| [@types/react, @types/react-dom, @types/katex](https://github.com/DefinitelyTyped/DefinitelyTyped) | sesuai `package-lock.json` | MIT | Definisi tipe. |

Daftar versi lengkap dan pohon dependensi ada di `package-lock.json`.

## Alat produksi media

Aset media dibuat khusus untuk proyek ini dan disertakan sebagai berkas lokal. Tidak ada panggilan TTS atau layanan video saat situs dijalankan.

| Alat / bahan | Lisensi / keterangan | Pemakaian |
|---|---|---|
| [edge-tts](https://github.com/rany2/edge-tts) 7.3.1 | LGPL-3.0 | Menghasilkan narasi Bahasa Indonesia. |
| Voice **Microsoft Edge TTS `id-ID-GadisNeural`** | Layanan/voice Microsoft; hasil sintesis diperlakukan sebagai aset proyek | Suara narasi audio dan video. |
| [FFmpeg](https://ffmpeg.org/) melalui [imageio-ffmpeg](https://github.com/imageio/imageio-ffmpeg) 0.6.0 | imageio-ffmpeg: BSD-2-Clause; FFmpeg mengikuti build (LGPL-2.1+ atau GPL-2+) | Menggabungkan narasi per adegan, menyusun frame animasi menjadi MP4, dan membaca durasi. |
| [Pillow](https://python-pillow.org/) 13.0.0 | MIT-CMU (HPND) | Menggambar karakter, objek, latar, frame animasi, dan poster. |
| **Segoe UI** (font sistem Windows) | Font proprietary Microsoft; **tidak** disertakan sebagai berkas font | Hanya dipakai untuk merender teks ke dalam gambar PNG/MP4. |
| [Python](https://www.python.org/) 3.12 | PSF-2.0 | Menjalankan skrip produksi media. |

Catatan: lisensi hasil suara TTS dapat tunduk pada ketentuan layanan Microsoft. Sebelum publikasi komersial, pemilik proyek sebaiknya meninjau ketentuan tersebut. Untuk publikasi pembelajaran nonkomersial, kredit ini dapat dilampirkan sebagaimana adanya.

## Aset visual dan konten

- **Ikon antarmuka**: SVG inline orisinal di `src/components/ui/Icon.tsx`; tidak memakai pustaka ikon eksternal.
- **Ilustrasi dan animasi kartun**: dibuat khusus oleh `scripts/cartoon_art.py`, `scripts/cartoon_scenes.py`, dan `scripts/generate_media.py` menggunakan bentuk, warna, karakter, dan teks orisinal. Tidak memakai gambar stok atau aset dari internet.
- **Naskah narasi, materi, soal kuis, template cerita, hint, dan pembahasan**: konten orisinal yang disusun untuk proyek ini.
- **Desain antarmuka**: orisinal, dibangun dengan Tailwind CSS.
- **Font aplikasi web**: system UI stack (font perangkat pengguna); tidak mengunduh font eksternal.
- **Font matematika**: berkas font KaTeX yang dibundel oleh Vite.

## Acuan konten

- Standar kompetensi PLSV kelas VII dan modul ajar guru yang dilampirkan pada proyek.
- Buku matematika SMP kelas VII (Gakko Tosho/Kemdikbud) yang ditautkan sebagai rujukan. Saat penyusunan, tautan PDF tersebut tidak dapat diakses karena tantangan Cloudflare, sehingga rujukan halaman spesifik tidak dicantumkan; materi ditulis ulang secara orisinal dan dibatasi pada cakupan PLSV.

## Status konten

- Materi lima topik: `final`.
- Kuis lima topik (25 soal) dan template Latihan Mandiri: `draft`, menunggu validasi ahli. Rincian ada di `NOTES.md`.
- Media: empat set metadata berstatus `final`, dipakai ulang untuk lima topik; narasi, chapter, checkpoint, dan visual dapat diregenerasi dengan `scripts/generate_media.py`.

## Ucapan terima kasih

Terima kasih kepada ekosistem open source React, Vite, Tailwind CSS, KaTeX, React Router, Vitest, Testing Library, Pillow, FFmpeg, dan edge-tts yang membuat media ini dapat dibangun serta dijalankan sepenuhnya secara lokal.
