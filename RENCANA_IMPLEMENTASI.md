# RENCANA IMPLEMENTASI — Media Pembelajaran PLSV

Status: draf perencanaan, belum ada kode
Acuan: `SPEC_MEDIA_PLSV.md` dan `NOTES.md`

---

## 1. Pemahaman inti

Produk adalah media drill mandiri untuk PLSV kelas VII, berjalan sepenuhnya di browser sebagai situs statis. Tidak ada login, backend, database, analytics, atau data pribadi. Satu-satunya data yang disimpan adalah progres belajar di `localStorage` perangkat.

Alur wajib:

```
Home → Daftar Topik → [Materi → Aktivitas Eksplorasi → Kuis] × 4 topik → Latihan Mandiri
```

Empat topik: (1) variabel/konstanta/koefisien, (2) bentuk aljabar dan penyederhanaan, (3) konsep PLSV/ekuivalensi/penyelesaian, (4) masalah kontekstual. Latihan Mandiri memakai 8 konteks, generator `ax + b = c`, 4 langkah, hint, dan umpan balik.

### Batas cakupan

**Termasuk:** 4 topik, materi multimodal, eksplorasi per topik, kuis per topik, Simulasi Timbangan Digital, generator soal, Latihan Mandiri, progres lokal, Petunjuk, CREDITS.

**Tidak termasuk:** PtLSV, SPLDV, login, server, dashboard guru, pretest/posttest, analytics, PWA/offline, dark mode, gamifikasi, unggah jawaban, fitur sosial.

Jika muncul ide di luar daftar ini, ide dicatat di NOTES, tidak diimplementasikan.

---

## 2. Keterlacakan kebutuhan

| Spec | Artefak utama | Bukti/verifikasi |
|---|---|---|
| 3.1 Home | `HomePage`, `AppShell` | Test render + manual 360 px |
| 3.2 Daftar Topik | `TopicsPage`, `topics.json`, `ProgressContext` | Urutan 4 topik, badge selesai, dialog Latihan |
| 3.3 Materi | `MaterialPage`, `MediaPlayer`, `ActivitySwitch` | Teks/audio/video/transkrip, `preload="none"`, ukuran file |
| 3.4 Kuis | `QuizPage`, `quiz/topik-N.json` | Umpan balik langsung, skor, ulang tanpa batas, penanda selesai |
| 3.5 Latihan | `PracticePage`, `generator.ts`, `templates.json` | 8 konteks, 4 langkah, hint, soal baru |
| 4.1 Timbangan | `BalanceSimulator`, `equation.ts` | Seimbang kedua ruas, miring satu ruas, reset |
| 4.2 Generator | `generator.ts`, `rng.ts` | `x` bulat, `c=a·x+b`, minimal 3 template/konteks, anti-ulang |
| 5.1 Progres | `progress.ts`, `ProgressContext` | Materi + kuis = selesai; reset; storage rusak |
| 5.2 Navigasi | `AppShell`, `PageHeader` | Kembali/Home konsisten, target 44 px |
| 5.3 Antarmuka | Tailwind tokens, komponen | 360 px–desktop, teks ≥16 px, kontras, target 44 px |
| 7 Privasi | Tanpa PII, `CREDITS.md` | Audit storage dan aset |
| 9 Checklist | Daftar acceptance di bagian 12 | Diperiksa di Fase 5 |

---

## 3. Arsitektur

### 3.1 Prinsip

- **Data-driven:** topik, kuis, dan template berasal dari JSON; komponen tidak menyimpan daftar topik.
- **Logika murni dipisah:** generator, pemeriksa jawaban, parser persamaan, dan progres adalah fungsi TypeScript murni yang mudah diuji.
- **Tanpa backend:** semua perhitungan di klien.
- **Aset lokal:** tidak ada CDN, font eksternal, atau API.
- **Mobile-first:** tata letak dimulai dari 360 px, lalu ditingkatkan.
- **Aksesibel sejak awal:** label, fokus, `aria-live`, reduced motion, dan target sentuh.

### 3.2 Routing

```
/                         Home
/topik                    Daftar Topik
/topik/:topikId/materi    Materi + eksplorasi
/topik/:topikId/kuis      Kuis
/latihan                  Latihan Mandiri
/petunjuk                 Petunjuk + reset progres
*                         NotFound → arahkan ke Home
```

- `HashRouter` agar GitHub Pages tidak memerlukan rewrite.
- `ScrollToTop` pada perubahan rute.
- Halaman di-`lazy`-load; Home dan Daftar Topik menjadi bundel awal yang kecil.
- `document.title` diperbarui per halaman.

### 3.3 Struktur folder

```
/src
  main.tsx, App.tsx, index.css
  /components
    /layout    AppShell, PageHeader, BottomNav
    /ui        Button, Card, Modal, Badge, Feedback, ProgressBar
    /math      Math, RichText
    /media     MediaPlayer, Transcript
    /topic     TopicCard, TopicStatus
    /activity  ActivitySwitch, LabelBagian, Pasangkan, RakitModel, DragBoard
    /quiz      QuizRunner, QuestionCard, OptionButton, ScoreScreen
    /balance   BalanceSimulator, BalanceSvg, BlockGroup, OperationPanel
    /practice  ContextPicker, PracticeRunner, StepCard, HintList, StoryPanel
  /pages
    HomePage, TopicsPage, MaterialPage, QuizPage, PracticePage, HelpPage, NotFoundPage
  /content
    topics.json
    /quiz/topik-1.json ... topik-4.json
    templates.json
    types.ts
  /lib
    rng.ts, generator.ts, equation.ts, answerCheck.ts,
    progress.ts, storage.ts, format.ts, shuffle.ts, media.ts
  /hooks
    useProgress.ts, useReducedMotion.ts
  /test
    setup.ts, fixtures.ts
```

---

## 4. Kontrak data

### 4.1 `topics.json`

```json
{
  "meta": { "versi": 1, "status": "draft" },
  "topik": [
    {
      "id": "topik-1",
      "nomor": 1,
      "judul": "Pengenalan Variabel, Konstanta, dan Koefisien",
      "deskripsi": "Mengenal unsur-unsur bentuk aljabar.",
      "tujuan": ["Mengidentifikasi variabel, koefisien, dan konstanta."],
      "materi": {
        "bagian": [
          { "judul": "Variabel", "paragraf": ["..."], "rumus": ["2x + 7 = 15"] }
        ],
        "transkripAudio": "Narasi lengkap...",
        "audio": {
          "src": "media/topik-1/audio.mp3",
          "ukuranByte": 0,
          "durasiDetik": 0
        },
        "video": {
          "src": "media/topik-1/video.mp4",
          "poster": "media/topik-1/poster.webp",
          "captions": "media/topik-1/captions.vtt",
          "ukuranByte": 0,
          "durasiDetik": 0
        }
      },
      "eksplorasi": { "tipe": "labelBagian", "..." : "..." },
      "kuis": "topik-1"
    }
  ]
}
```

Path media **tanpa** garis miring awal; helper `assetUrl()` menambahkan `import.meta.env.BASE_URL`.

Tipe eksplorasi:

```ts
type Eksplorasi =
  | {
      tipe: "labelBagian";
      judul: string;
      instruksi: string;
      persamaan: string;
      segmen: { id: string; teks: string; peran: "variabel" | "koefisien" | "konstanta" }[];
      label: { id: string; teks: string; peran: "variabel" | "koefisien" | "konstanta" }[];
      pembahasan: string;
    }
  | {
      tipe: "pasangkan";
      judul: string;
      instruksi: string;
      soal: { id: string; ekspresi: string; jawaban: string }[];
      pilihan: { id: string; teks: string }[];
      pembahasan: string;
    }
  | {
      tipe: "timbangan";
      judul: string;
      instruksi: string;
      persamaanAwal: string;
    }
  | {
      tipe: "rakitModel";
      judul: string;
      instruksi: string;
      cerita: string;
      slot: { id: "a" | "b" | "c"; label: string }[];
      pilihan: { id: string; teks: string; nilai: number }[];
      jawaban: { a: number; b: number; c: number };
      pembahasan: string;
    };
```

- **Topik 1 — `labelBagian`:** siswa menyeret label "variabel", "koefisien", dan "konstanta" ke bagian persamaan `2x + 7 = 15`. Label "konstanta" dapat dipakai dua kali (untuk 7 dan 15). Tombol "Cek Jawaban" menandai bagian yang tepat/salah.
- **Topik 2 — `pasangkan`:** siswa menyeret kartu hasil penyederhanaan ke bentuk aljabar yang sesuai, misalnya `3x + 2x` → `5x`, `7x − 4x` → `3x`, `2x + 5 + 3x` → `5x + 5`. Pemeriksaan memakai bentuk kanonik agar `5 + 5x` juga diterima.
- **Topik 3 — `timbangan`:** Simulasi Timbangan Digital untuk eksplorasi ekuivalensi; bebas bereksperimen.
- **Topik 4 — `rakitModel`:** siswa menyeret angka ke kerangka `[ ]x + [ ] = [ ]` sesuai cerita kontekstual; ada pengecoh di bank angka. Ini melatih pemodelan sebelum Latihan Mandiri.
- Semua aktivitas memakai tombol "Cek Jawaban", umpan balik langsung, dan "Coba Lagi". Tidak ada skor atau pencatatan progres untuk eksplorasi.
- **Aksesibilitas:** setiap aktivitas mendukung **tap-untuk-memilih lalu tap-target** dan keyboard, bukan hanya drag. Drag memakai pointer/dnd yang ramah sentuh; target minimal 44 px.

Sketsa kasar tata letak:

```text
TOPIK 1 — Labeli Bagian
  [variabel] [koefisien] [konstanta]   ← label yang bisa diseret
        ↓
  [ 2 ] x  +  [ 7 ]  =  [ 15 ]
    ↑           ↑         ↑
  koefisien  konstanta  konstanta
  [ Cek Jawaban ]  [ Coba Lagi ]

TOPIK 2 — Pasangkan
  3x + 2x   →  [ ....... ]
  7x − 4x   →  [ ....... ]
  2x + 5 + 3x → [ ....... ]
  Bank hasil: [5x] [3x] [5x + 5] [6x] [2x + 5]
  [ Cek Jawaban ]

TOPIK 4 — Rakit Model
  Cerita: ...
  [ .... ] x + [ .... ] = [ .... ]
  Bank angka: [2] [5.000] [17.000] [1] [15.000]
  [ Cek Jawaban ]
```

### 4.2 `quiz/topik-N.json`

```json
{
  "meta": { "versi": 1, "status": "draft", "topikId": "topik-1" },
  "soal": [
    {
      "id": "t1-q1",
      "tipe": "pilihan-ganda",
      "pertanyaan": "Pada $3x + 5$, angka 3 disebut ...",
      "opsi": [
        { "id": "a", "teks": "variabel" },
        { "id": "b", "teks": "koefisien" }
      ],
      "jawaban": "b",
      "pembahasan": "Koefisien adalah bilangan yang mengalikan variabel."
    },
    {
      "id": "t1-q2",
      "tipe": "isian",
      "pertanyaan": "Nilai $x$ yang memenuhi $2x+7=15$ adalah ...",
      "jawaban": 4,
      "pembahasan": "Kurangi 7 dari kedua ruas, lalu bagi dengan 2."
    }
  ]
}
```

- `pilihan-ganda`: `jawaban` = id opsi; opsi diacak saat render.
- `isian`: `jawaban` = angka; input memakai `inputMode="numeric"`.
- Tidak ada soal esai di kuis agar umpan balik dapat langsung dan andal.
- 5 soal per topik; minimal 2 tipe soal per topik bila memungkinkan.

### 4.3 `templates.json`

```json
{
  "meta": { "versi": 1, "status": "draft" },
  "konteks": [
    { "id": "olahraga", "nama": "Olahraga", "ikon": "run", "deskripsi": "..." }
  ],
  "templates": [
    {
      "id": "olahraga-01",
      "konteks": "olahraga",
      "cerita": "Rian berlari {a} putaran. Ia lalu menambah {b} meter. Total jaraknya {c} meter. Berapa panjang satu putaran?",
      "objek": "satu putaran lintasan",
      "satuan": "meter",
      "formatAngka": "angka",
      "variabel": {
        "utama": "panjang satu putaran lintasan (x)",
        "kataKunci": [["panjang", "jarak"], ["putaran", "lintasan"]],
        "alternatif": ["x", "misalkan x"]
      },
      "model": "{a}x + {b} = {c}",
      "kesimpulan": {
        "format": "Jadi, panjang satu putaran lintasan adalah {x} meter.",
        "kataKunci": [["panjang", "jarak"], ["putaran", "lintasan"]]
      },
      "hint": {
        "variabel": ["Apa besaran yang ditanyakan?", "Misalkan dengan satu huruf, misalnya $x$."],
        "model": ["Berapa jarak {a} putaran?", "Bagaimana menambahkan {b} meter?"],
        "selesaikan": ["Operasi apa yang menghilangkan {b} di ruas kiri?", "Setelah itu, bagaimana menyisakan satu $x$?"],
        "kesimpulan": ["Apa arti nilai $x$ dalam cerita ini?", "Jangan lupa satuannya."]
      },
      "rentang": {
        "a": [2, 6],
        "x": [100, 800],
        "b": [50, 400],
        "kelipatan": { "x": 50, "b": 50 }
      }
    }
  ]
}
```

Aturan:

- Setiap konteks minimal 3 template; total 24 template.
- `formatAngka`: `"angka"` atau `"rupiah"`. Untuk rupiah, placeholder `{a}`, `{b}`, `{c}` dan `{x}` diformat dengan pemisah ribuan; template menuliskan `Rp` sendiri.
- `rentang` boleh menimpa default; `kelipatan` menjaga nilai realistis.
- `variabel.kataKunci` adalah grup; minimal satu kata dari setiap grup harus muncul.
- `kesimpulan.kataKunci` sama; nilai `{x}` wajib muncul sebagai angka.
- `hint` tidak boleh memuat `{x}` atau nilai jawaban.
- Semua cerita harus benar-benar berbentuk `a` kelompok sama + `b` tambahan = `c`; tidak memakai pengurangan/diskon.

---

## 5. Algoritma inti

### 5.1 Generator

```ts
type Soal = {
  templateId: string;
  konteks: Konteks;
  a: number; b: number; c: number; x: number;
  cerita: string;
  variabel: VariabelSpec;
  model: string;
  kesimpulan: KesimpulanSpec;
  hint: Record<Langkah, string[]>;
  satuan: string;
  formatAngka: "angka" | "rupiah";
  tanda: string; // signature untuk anti-ulang
};
```

Langkah:

1. Pilih template dari "kantong" konteks (shuffle bag) agar semua template terpakai sebelum berulang.
2. Pilih `a`, `x`, `b` dari rentang; hormati `kelipatan`.
3. Hitung `c = a*x + b`.
4. Tolak jika `tanda` sama dengan soal sebelumnya; ulangi angka maksimal 10 kali.
5. Ganti placeholder dan hasilkan teks/hint final.
6. Kembalikan soal beserta kunci jawaban yang sudah dihitung.

Jaminan: `a` bilangan bulat 2–9 (atau rentang template), `x` bilangan bulat positif, `b` bilangan bulat positif, `c` positif, `c = a*x+b`, tidak ada sisa `{...}` di teks. RNG disuntikkan agar test deterministik.

Anti-ulang: kantong per konteks + `tanda` terakhir. "Soal Baru" mengambil template berikutnya dari kantong; setelah habis, kantong diisi ulang dan template terakhir tidak boleh langsung terpilih lagi.

### 5.2 Parser dan pemeriksa persamaan

Parser recursive-descent kecil (dipakai untuk persamaan dan ekspresi):

- Token: angka, `x` (case-insensitive), `+ − × · * / ÷`, `(`, `)`, `=`.
- Normalisasi Unicode: `−`/`–` → `-`, `×`/`·` → `*`, `÷` → `/`.
- Mendukung perkalian implisit: `2x`, `2(x+1)`, `x(`.
- Menghasilkan polinomial linear `{ a, b }` per ruas; variabel selain `x` ditolak dengan pesan ramah.
- Hanya satu tanda `=`; kedua ruas tidak boleh kosong.
- Untuk aktivitas `pasangkan`, parser juga menerima **ekspresi tanpa `=`** dan membandingkan bentuk kanonik `{ a, b }`; jadi `5 + 5x` setara dengan `5x + 5`.

Pemeriksaan model:

1. Parse jawaban siswa dan model yang diharapkan.
2. Gabungkan suku sejenis (otomatis oleh parser).
3. Bandingkan per ruas: `(kiri.a, kiri.b, kanan.a, kanan.b)` sama dengan expected, atau sama dengan expected yang ruasnya ditukar.
4. Terima variasi spasi, `*`, `×`, tanda minus Unicode, dan suku seperti `x + x + 5`.
5. Tolak persamaan yang hanya ekuivalen secara umum tetapi tidak sesuai cerita, misalnya `4x + 10 = 34`, `2x = 12`, atau `2x + 5 − 17 = 0`.

Pemeriksaan solusi/angka:

- Normalisasi `Rp`, spasi, titik ribuan, koma desimal, dan awalan `x =`.
- Bandingkan nilai numerik dengan toleransi kecil; jawaban diharapkan bilangan bulat.
- `4`, `x = 4`, `4,0`, `12.000`, `Rp12.000` diterima bila sesuai.

Pemeriksaan variabel:

- Normalisasi huruf kecil, buang tanda baca, rapikan spasi.
- Terima jika sama dengan salah satu `alternatif`, atau memuat minimal satu kata dari setiap grup `kataKunci`.
- `x` saja diterima karena variabel memang boleh dinamai x.

Pemeriksaan kesimpulan:

- Ekstrak semua angka dari teks (termasuk format ribuan/rupiah).
- Wajib memuat nilai `x` yang diharapkan dan minimal satu kata dari setiap grup `kataKunci`.
- `Rp12.000` saja ditolak karena belum menjelaskan arti; `Harga buku Rp12.000` diterima.

### 5.3 Timbangan

State:

```ts
type Pecahan = { n: number; d: number }; // selalu disederhanakan, d > 0
type Linear = { a: Pecahan; b: Pecahan };
type Persamaan = { kiri: Linear; kanan: Linear };
```

- `terapkanOperasi(state, op, target)` menerapkan operasi pada `kiri`, `kanan`, atau keduanya.
- `setara(state, awal)` memeriksa apakah vektor `(kiri.a−kanan.a, kiri.b−kanan.b)` proporsional dengan vektor awal. Perkalian silang dengan pecahan, bukan floating point.
- Status: `seimbang` jika ekuivalen dan vektor tidak nol; `miring` jika tidak ekuivalen; `kosong` jika vektor nol (persamaan kehilangan variabel).
- Operasi satu ruas biasanya menghasilkan `miring`; operasi pada kedua ruas mempertahankan `seimbang`.
- Pembagian dengan 0 dan perkalian dengan 0 ditolak; pembagian pecahan didukung.
- Riwayat state disimpan untuk undo/reset.
- Tampilan balok: `a` balok `x` + `b` balok satuan; puluhan dikelompokkan; pecahan memakai balok terbelah; negatif memakai pola garis dan tanda minus.
- SVG responsif, beam berputar halus; `aria-live` mengumumkan status; reduced motion mematikan animasi.

### 5.4 Progres

```ts
type Progress = {
  version: 1;
  topics: Record<string, {
    materiDibuka: boolean;
    kuisSelesai: boolean;
    skorTerakhir?: { benar: number; total: number };
  }>;
};
```

- Key `plsv-progress-v1`.
- `materiDibuka` diset saat halaman Materi berhasil dirender.
- `kuisSelesai` diset saat semua soal kuis dijawab (skor berapa pun).
- Topik selesai = `materiDibuka && kuisSelesai`.
- Data rusak/versi lama → mulai kosong; jangan crash.
- `localStorage` tidak tersedia → fallback memori selama sesi.
- Reset menghapus key dan state; tidak menyentuh data lain.
- Tidak ada timestamp, nama, atau ID pengguna.

---

## 6. Perilaku halaman

### 6.1 Home
- Judul media, identitas "Persamaan Linear Satu Variabel (PLSV)", "Matematika · Kelas VII SMP".
- Dua tombol: "Mulai Belajar" → `/topik`; "Petunjuk Penggunaan" → `/petunjuk`.
- Ilustrasi ringan bertema timbangan/angka, bukan dekorasi berlebihan.
- Tidak ada form, login, atau data pribadi.

### 6.2 Daftar Topik
- Ringkasan progres "N dari 4 topik selesai" + progress bar.
- Empat kartu berurutan; setiap kartu menampilkan nomor, judul, deskripsi singkat, dan status.
- Status selesai memakai ikon centang + teks, bukan warna saja.
- Tombol "Latihan Mandiri" di akhir.
- Saat Latihan dibuka dan belum semua topik selesai, dialog muncul dengan dua tombol: "Kembali ke Topik" dan "Lanjutkan Tetap". Fokus awal di "Kembali ke Topik"; Esc = kembali.
- Jika semua selesai, langsung masuk Latihan.

### 6.3 Materi
- Header topik + tujuan pembelajaran.
- Bagian teks dengan rumus KaTeX; lebar baca maksimal ~65 karakter.
- Pemutar audio dan video dalam kartu terpisah, masing-masing dengan ukuran file dan durasi.
- Transkrip audio dalam `<details>`; video memakai caption.
- `preload="none"`; tidak ada autoplay.
- Aktivitas Eksplorasi muncul setelah materi dan **dipilih sesuai topik**, bukan satu aktivitas generik:
  - Topik 1: `labelBagian` — seret label variabel/koefisien/konstanta ke bagian `2x + 7 = 15`.
  - Topik 2: `pasangkan` — seret kartu hasil penyederhanaan ke bentuk aljabar yang sesuai.
  - Topik 3: `timbangan` — Simulasi Timbangan Digital.
  - Topik 4: `rakitModel` — seret angka ke kerangka `[ ]x + [ ] = [ ]` sesuai cerita.
- Setiap aktivitas: instruksi singkat, area kerja besar, tombol "Cek Jawaban", umpan balik per bagian, "Coba Lagi", dan alternatif tap/keyboard untuk drag.
- CTA "Lanjut ke Kuis" di akhir; juga tombol kembali ke Daftar Topik.
- Kunjungan halaman menandai `materiDibuka`.

### 6.4 Kuis
- Satu soal per layar; indikator "Soal 2 dari 5".
- Pilihan ganda: tombol opsi besar; isian: input angka + tombol "Periksa".
- Setelah menjawab: panel benar/salah + pembahasan; jawaban terkunci; tombol "Lanjut".
- Di akhir: skor `benar/total`, pesan netral, tombol "Ulangi Kuis", "Kembali ke Daftar Topik", dan "Topik Berikutnya" bila ada.
- Mengulang mengacak ulang soal/opsi dan mereset skor percobaan; status selesai tetap.
- Menyelesaikan semua soal menandai `kuisSelesai`.

### 6.5 Latihan Mandiri
- Jika dibuka sebelum semua topik selesai: dialog peringatan lembut; tetap bisa lanjut.
- Pemilihan 8 konteks: Olahraga, Makanan, Permainan, Musik, Belanja, Sekolah, Transportasi, Lingkungan.
- Setelah konteks dipilih, soal cerita muncul; angka penting ditebalkan.
- Empat langkah vertikal:
  1. Tentukan variabel — input teks + hint + cek.
  2. Susun model — input persamaan + hint + cek.
  3. Selesaikan — timbangan digital + input `x` + hint + cek.
  4. Kesimpulan — kerangka kalimat + input + hint + cek.
- Langkah terkunci sampai langkah sebelumnya benar; status terkunci dijelaskan dengan teks.
- Hint muncul satu per satu; tombol "Hint" berikutnya; tidak pernah menampilkan jawaban.
- Umpan balik salah berisi arahan konseptual; benar berisi pembahasan singkat dan tombol "Lanjut".
- Setelah langkah 4 benar: ringkasan solusi lengkap + tombol "Soal Baru", "Ganti Konteks", "Kembali ke Daftar Topik".
- "Soal Baru" mempertahankan konteks, mengambil template/angka berbeda.
- "Ganti Konteks" kembali ke pemilih konteks dengan konfirmasi bila percobaan belum selesai.

### 6.6 Petunjuk
- Cara memakai media dan alur belajar.
- Penjelasan navigasi, hint, kuis ulang, dan progres.
- Tips kuota: ukuran audio/video tertera, putar saat perlu.
- Privasi: progres hanya di perangkat ini, tanpa nama/email.
- Tombol "Atur Ulang Progres" + dialog konfirmasi; setelah reset, tampilkan pesan berhasil.
- Ringkasan kredit/lisensi dan tautan ke `CREDITS.md` bila memungkinkan.

---

## 7. Desain visual dan aksesibilitas

- Mobile-first; uji 360, 390, 768, 1024, 1440 px.
- Teks dasar 16 px; line-height 1.6; heading 24–36 px.
- Target sentuh minimal 44×44 px; tombol utama 48 px.
- Palet: biru/teal sebagai primer, hijau untuk benar, merah untuk salah, amber untuk peringatan; teks netral gelap. Kontras minimal 4.5:1.
- Benar/salah selalu disertai ikon dan teks, bukan warna saja.
- Fokus terlihat jelas (ring 3 px); urutan tab logis; skip link ke konten.
- Modal: focus trap, `aria-modal`, label, Esc, dan mengembalikan fokus ke pemicu.
- `aria-live="polite"` untuk umpan balik, status timbangan, dan skor.
- `prefers-reduced-motion` mematikan animasi timbangan/transisi non-esensial.
- `lang="id"` pada dokumen; judul halaman unik.
- Math: KaTeX `htmlAndMathml`, `trust: false`; hanya konten tepercaya yang dirender sebagai math.
- Tidak ada interaksi yang hanya bisa drag/hover. Setiap aktivitas drag memiliki alternatif tap-untuk-memilih → tap-target dan keyboard (Enter/Space untuk memilih/menempatkan, Esc untuk membatalkan).
- Saat item diangkat/dipindahkan, status diumumkan lewat `aria-live`; target drop memiliki label yang jelas.
- Umpan balik aktivitas menandai bagian benar/salah dengan ikon + teks, bukan warna saja.
- Satu tangan: navigasi utama di bilah bawah mobile; CTA besar.
- Koherensi: tidak ada ilustrasi/gamifikasi yang tidak mendukung materi.

---

## 8. Media dan aset

- Folder `public/media/topik-N/`: `audio.mp3`, `video.mp4`, `poster.webp`, `captions.vtt`.
- Target: audio mono 64 kbps < 1 MB; video H.264 480p < 3 MB; durasi 45–90 detik.
- Metadata `ukuranByte` dan `durasiDetik` diuji terhadap file aktual.
- `preload="none"`, `controls`, `playsInline`, poster; tidak ada autoplay.
- Transkrip audio wajib; caption video disarankan.
- Placeholder hanya sementara; status "Media contoh" terlihat sampai aset final diganti.
- Tidak ada CDN; semua media lokal.
- `CREDITS.md` mencatat sumber, lisensi, dan alat produksi.

---

## 9. Rencana fase

Setiap akhir fase: `npm run check` (TypeScript + unit test + build) dan smoke test manual.

### Fase 0 — Fondasi
- Scaffold Vite + React + TS + Tailwind; router; Vitest/RTL; struktur folder.
- Token desain, AppShell, Button, Card, Modal, Math/RichText.
- `NOTES.md`, `README.md`, `CREDITS.md` kerangka, `.gitignore`.
- Kriteria: halaman kosong bertema dapat dibuka; build sukses.

### Fase 1 — Kerangka, Home, Daftar Topik, Progres
- Routing lengkap, Home, Daftar Topik, Petunjuk awal, NotFound.
- `topics.json` + tipe; `progress.ts` + Context; badge selesai; progress bar.
- Dialog Latihan (dapat diuji dengan halaman Latihan sementara).
- Test progres dan Daftar Topik.
- Kriteria: alur Home → Topik berjalan; status selesai berubah setelah materi/kuis ditandai; build sukses.

### Fase 2 — Materi dan Kuis
- MaterialPage: teks, KaTeX, audio/video, transkrip, ukuran file, activity switch.
- Aktivitas drag: `labelBagian` (Topik 1), `pasangkan` (Topik 2), `rakitModel` (Topik 4); primitif drag/drop + tap/keyboard; placeholder `timbangan` untuk Topik 3.
- QuizPage: runner, feedback, skor, ulang, penanda selesai.
- Konten draf topik + 20 soal; media placeholder.
- Test kuis, materi, dan tiga aktivitas drag.
- Kriteria: kuis dapat diulang; umpan balik langsung; tiga aktivitas drag berfungsi di sentuh dan keyboard; materi multimodal tampil; build sukses.

### Fase 3 — Timbangan Digital
- `equation.ts` (Fraction, parser linear/ekspresi, ekuivalensi), `BalanceSimulator`, SVG, operation panel, undo/reset.
- Integrasi eksplorasi Topik 3 (menggantikan placeholder) dan siap dipakai di Latihan.
- Test: kedua ruas seimbang, satu ruas miring, pecahan, negatif, reset, restore.
- Kriteria: simulasi memenuhi 4.1; build sukses.

### Fase 4 — Generator dan Latihan Mandiri
- `rng.ts`, `generator.ts`, `answerCheck.ts`, `shuffle.ts`.
- 24 template (3 per konteks) + hint + kunci.
- PracticePage 4 langkah, context picker, hint, feedback, soal baru, integrasi timbangan.
- Test generator (semua seed/rentang/anti-ulang), pemeriksa jawaban, alur Latihan.
- Kriteria: 8 konteks, 4 langkah, hint pengarah, soal berbeda; build sukses.

### Fase 5 — Perapian dan Verifikasi
- Responsif 360 px–desktop; a11y; reduced motion; kontras; fokus.
- Petunjuk lengkap + reset; CREDITS; README deploy.
- Audit konten `TODO`; ganti media final bila tersedia.
- Jalankan checklist bagian 9 spec; cek tidak ada request eksternal; build final.
- Kriteria: seluruh checklist terpenuhi atau sisa item terdokumentasi.

---

## 10. Rencana tes

### Unit — generator
- 8 konteks, ≥3 template/konteks, ID unik.
- 200 seed per template: `a`, `x`, `b` dalam rentang/kelipatan; `x` bulat; `a≠0`; `c=a*x+b`; semua positif.
- Tidak ada `{...}`, `undefined`, atau `NaN` di cerita/hint.
- Deterministik untuk seed sama; variasi untuk seed berbeda.
- Anti-ulang: tidak ada template sama berurutan; semua template terpakai dalam satu siklus kantong.
- Konteks soal selalu sesuai pilihan.

### Unit — pemeriksa jawaban
- Angka: `4`, `x = 4`, `4,0`, `12.000`, `Rp12.000`; tolak `4,5` untuk 4.
- Persamaan: terima `2x+5=17`, `2x + 5 = 17`, `5+2x=17`, `17=2x+5`, `2*x+5=17`, `x+x+5=17`.
- Tolak `2x=12`, `4x+10=34`, `2x+5−17=0`, `2y+5=17`, `2x+5`.
- Variabel: terima variasi kata kunci dan `x`; tolak objek tanpa besaran.
- Kesimpulan: terima nilai + kata kunci; tolak nilai saja atau total yang salah.
- Input aneh tidak menyebabkan crash.

### Unit — timbangan
- `2x+7=15` +3 kedua ruas → `2x+10=18`, seimbang.
- −7 kedua ruas → `2x=8`, seimbang; ÷2 → `x=4`, seimbang.
- +3 ruas kiri → miring; reset → seimbang.
- +3 kiri lalu +3 kanan → seimbang kembali (ekuivalensi).
- ÷0 dan ×0 ditolak; pecahan tetap ekuivalen; `0=0` terdeteksi kehilangan variabel.
- Undo mengembalikan state sebelumnya.

### Unit — progres
- Materi saja belum selesai; kuis saja belum selesai; keduanya selesai.
- Ulang kuis memperbarui skor, status tetap selesai.
- Reset mengosongkan; data rusak/versi lama diabaikan; storage error tidak crash.

### Komponen
- Daftar Topik: urutan, badge, progress bar, dialog Latihan dan kedua tombolnya.
- Kuis: feedback benar/salah, pembahasan, skor, ulang, penanda selesai.
- Materi: `preload="none"`, ukuran file, transkrip, aktivitas sesuai topik.
- `labelBagian`: label dapat dipasang ke beberapa bagian (konstanta untuk 7 dan 15); cek benar/salah; "Coba Lagi".
- `pasangkan`: semua pasangan dapat dipasang; jawaban setara seperti `5 + 5x` diterima; salah tidak mengunci.
- `rakitModel`: angka masuk ke slot; pengecoh tersedia; cek per slot; reset.
- Drag: simulasi pointer/touch, tap-to-select, dan keyboard; tidak ada aktivitas yang hanya bisa diselesaikan dengan drag.
- Latihan: hint bertahap, salah tidak membuka langkah berikut, benar membuka, soal baru berbeda, ganti konteks.
- Petunjuk: reset dengan konfirmasi.

### Build dan manual
- `tsc` tanpa error; `vite build` sukses; `dist` dapat dibuka via preview.
- Tidak ada request ke domain eksternal saat memuat Home, Materi, Kuis, Latihan.
- Uji 360 px: tidak ada overflow horizontal; tombol ≥44 px; teks terbaca.
- Uji keyboard: semua kontrol dapat dicapai; modal dapat ditutup Esc.
- Uji sentuh: aktivitas drag dapat diselesaikan lewat tap-to-select di layar 360 px.
- Uji reduced motion: tidak ada animasi timbangan.
- Cek localStorage tidak memuat PII.

---

## 11. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Aset audio/video belum ada; TTS Indonesia tidak tersedia lokal | Tidak memenuhi checklist multimodal | Konfirmasi pemilik proyek; placeholder transkrip; produksi/rekaman final; catat di CREDITS |
| Pemeriksa jawaban bebas menolak jawaban sah | Siswa frustrasi | Kata kunci + alternatif; normalisasi; kerangka kalimat; test variasi |
| Parser persamaan memiliki celah | Umpan balik salah | Parser kecil + test format umum; pesan error ramah; batasi variabel x |
| Drag-and-drop tidak berfungsi di sentuh/keyboard | Siswa tidak bisa menyelesaikan eksplorasi | Tap-to-select + keyboard; uji perangkat 360 px; library drag yang mendukung sensor sentuh |
| Timbangan pecahan/angka besar | Tampilan penuh dan membingungkan | Balok pecahan, pengelompokan puluhan, label `×N`, fallback simbolik |
| Konten 24 template menyita waktu | Fase 4 molor | Buat kerangka template lebih awal; validasi ahli; status draft |
| Scope creep | Fitur di luar spec | Daftar "tidak termasuk"; review setiap ide baru |
| localStorage berubah skema | Progres hilang | Key berversi; validasi; fallback kosong |
| Routing GitHub Pages 404 | Situs tidak dapat dibuka | HashRouter + base relatif |
| Performa di HP kelas bawah | Lambat | Lazy route; media `preload="none"`; tanpa library berat |
| Soal mirip pretest/posttest | Validitas penelitian terganggu | Konten terpisah; audit manual; tidak mengimpor file penelitian |

---

## 12. Checklist penerimaan

- [ ] Home → Daftar Topik → Materi → Eksplorasi → Kuis → Latihan berjalan.
- [ ] Dialog Latihan muncul saat belum selesai; "Lanjutkan Tetap" bekerja.
- [ ] Materi berisi teks, audio, video, transkrip; `preload="none"`; ukuran file tampil.
- [ ] Eksplorasi sesuai topik: label drag (Topik 1), pasangkan (Topik 2), timbangan (Topik 3), rakit model (Topik 4); semua bisa dipakai lewat sentuh dan keyboard.
- [ ] Kuis memberi umpan balik langsung; dapat diulang tanpa batas; skor tampil.
- [ ] Timbangan seimbang untuk operasi kedua ruas; miring untuk satu ruas; dapat direset; hanya dipakai di Topik 3 dan Latihan.
- [ ] Generator: 8 konteks, ≥3 template/konteks, `x` selalu bulat, `c=a*x+b`, nilai wajar.
- [ ] Latihan: 4 langkah, hint pengarah, umpan balik tiap langkah, soal baru berbeda.
- [ ] Tampilan baik di 360 px dan desktop; target sentuh dan kontras memadai.
- [ ] Build statis sukses; tidak ada backend; tidak ada request eksternal.
- [ ] Tidak ada PII; tidak ada soal pretest/posttest; CREDITS lengkap.

---

## 13. Estimasi

| Fase | Perkiraan |
|---|---|
| 0–1 | 1–1,5 hari |
| 2 | 2–2,5 hari (termasuk tiga aktivitas drag) |
| 3 | 1,5–2 hari |
| 4 | 2–3 hari |
| 5 | 1–1,5 hari |
| Produksi media | 1–3 hari (tergantung aset) |

Estimasi belum termasuk validasi ahli dan revisi konten.

