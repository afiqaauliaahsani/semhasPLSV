export type KonteksId =
  | "olahraga"
  | "makanan"
  | "permainan"
  | "musik"
  | "belanja"
  | "sekolah"
  | "transportasi"
  | "lingkungan";

export type LangkahLatihan = "variabel" | "model" | "selesaikan" | "kesimpulan";

export interface VideoChapter {
  judul: string;
  mulaiDetik: number;
}

export interface VideoCheckpoint {
  id: string;
  waktuDetik: number;
  pertanyaan: string;
  petunjuk?: string;
  opsi: { id: string; teks: string }[];
  jawaban: string;
  pembahasan: string;
}

export interface MediaInfo {
  src: string;
  ukuranByte: number;
  durasiDetik: number;
  poster?: string;
  captions?: string;
  chapters?: VideoChapter[];
  checkpoints?: VideoCheckpoint[];
}

export interface TantanganBagian {
  pertanyaan: string;
  opsi: string[];
  jawaban: number;
  /** Pengingat konsep saat jawaban belum tepat; tidak boleh memuat jawaban benar. */
  petunjuk?: string;
  /** Pembahasan, hanya ditampilkan setelah jawaban tepat. */
  pembahasan: string;
}

export interface VisualKeranjang {
  ikon: string;
  wadah: string;
  koefisien: number;
  konstanta: number;
  keterangan: string;
}

export type GambarBagianJenis = "variabel" | "konstanta" | "koefisien" | "suku" | "timbangan";

export interface MateriBagian {
  judul: string;
  subjudul?: string;
  gambar?: GambarBagianJenis;
  paragraf: string[];
  rumus?: string[];
  visual?: VisualKeranjang;
  tantangan?: TantanganBagian;
}

export interface EksplorasiLabelBagian {
  tipe: "labelBagian";
  judul: string;
  instruksi: string;
  persamaan: string;
  potongan: { teks: string; segmenId?: string }[];
  segmen: { id: string; teks: string; peran: "variabel" | "koefisien" | "konstanta" }[];
  label: { id: string; teks: string; peran: "variabel" | "koefisien" | "konstanta" }[];
  pembahasan: string;
}

export interface EksplorasiPasangkan {
  tipe: "pasangkan";
  judul: string;
  instruksi: string;
  soal: { id: string; ekspresi: string; jawaban: string }[];
  pilihan: { id: string; teks: string }[];
  pembahasan: string;
}

export interface EksplorasiTimbangan {
  tipe: "timbangan";
  judul: string;
  /** Judul di dalam kartu timbangan; bila kosong, memakai judul. */
  judulPanel?: string;
  instruksi: string;
  persamaanAwal: string;
  langkahCepat: string[];
}

export interface EksplorasiRakitModel {
  tipe: "rakitModel";
  judul: string;
  instruksi: string;
  cerita: string;
  slot: { id: "a" | "b" | "c"; label: string }[];
  pilihan: { id: string; teks: string; nilai: number }[];
  jawaban: { a: number; b: number; c: number };
  pembahasan: string;
}

export interface PercobaanKeseimbangan {
  id: string;
  kiri: string;
  kanan: string;
  seimbang: boolean;
}

export interface EksplorasiPeriksaKeseimbangan {
  tipe: "periksaKeseimbangan";
  judul: string;
  instruksi: string;
  percobaan: PercobaanKeseimbangan[];
  pembahasan: string;
}

export interface KartuPersamaan {
  id: string;
  persamaan: string;
  plsv: boolean;
  penjelasan: string;
}

export interface EksplorasiKartuPersamaan {
  tipe: "kartuPersamaan";
  judul: string;
  instruksi: string;
  kartu: KartuPersamaan[];
}

/** Situasi di kiri dicocokkan dengan model persamaan di kanan lewat garis tarik. */
export interface EksplorasiGarisPasangan {
  tipe: "garisPasangan";
  judul: string;
  instruksi: string;
  situasi: { id: string; label: string; ikon?: string; teks: string }[];
  model: { id: string; teks: string }[];
  /** id situasi -> id model yang benar. */
  jawaban: Record<string, string>;
  pembahasan: string;
}

export type Eksplorasi =
  | EksplorasiLabelBagian
  | EksplorasiPasangkan
  | EksplorasiTimbangan
  | EksplorasiRakitModel
  | EksplorasiPeriksaKeseimbangan
  | EksplorasiKartuPersamaan
  | EksplorasiGarisPasangan;

export interface Topik {
  id: string;
  nomor: number;
  judul: string;
  deskripsi: string;
  tujuan: string[];
  materi: {
    bagian: MateriBagian[];
    transkripAudio: string;
    audio: MediaInfo;
    video: MediaInfo;
  };
  eksplorasi: Eksplorasi;
  kuis: string;
}

export interface TopikFile {
  meta: { versi: number; status: string };
  topik: Topik[];
}

export interface SoalPilihanGanda {
  id: string;
  tipe: "pilihan-ganda";
  pertanyaan: string;
  opsi: { id: string; teks: string }[];
  jawaban: string;
  pembahasan: string;
}

export interface SoalIsian {
  id: string;
  tipe: "isian";
  pertanyaan: string;
  jawaban: number;
  pembahasan: string;
}

export type Soal = SoalPilihanGanda | SoalIsian;

export interface QuizFile {
  meta: { versi: number; status: string; topikId: string; pertanyaanTebal?: boolean };
  soal: Soal[];
}

export interface VariabelSpec {
  utama: string;
  kataKunci: string[][];
  alternatif: string[];
  /** Kata yang wajib ada di jawaban agar jawaban dianggap lengkap. */
  wajib?: string[];
}

export interface KesimpulanSpec {
  format: string;
  kataKunci: string[][];
}

export interface RentangTemplate {
  a?: [number, number];
  x?: [number, number];
  b?: [number, number];
  kelipatan?: { x?: number; b?: number };
}

/** Pola persamaan; angka soal dibuat acak sesuai pola. */
/**
 * Pola persamaan; angka soal dibuat acak sesuai pola.
 * "kombinasi": p·x + q·x + b = c, dengan a = p + q (suku sejenis digabung dulu).
 */
export type Pola = "ax+b=c" | "ax=c" | "ax-b=c" | "x-b=c" | "kombinasi";

export interface Template {
  id: string;
  konteks: KonteksId;
  cerita: string;
  objek: string;
  satuan: string;
  formatAngka: "angka" | "rupiah";
  variabel: VariabelSpec;
  model: string;
  kesimpulan: KesimpulanSpec;
  hint?: Record<LangkahLatihan, string[]>;
  rentang?: RentangTemplate;
  /** Pola persamaan; bila ada, angka dibuat acak dari pola ini. */
  pola?: Pola;
  /** Nilai tetap soal: a, b, c, dan x. */
  nilai?: NilaiSoal;
  /** Pertanyaan khusus cerita untuk nilai a dan total c. */
  tanya?: TanyaCerita;
  /** Pertanyaan lanjutan pada tahap Simpulan (pola kombinasi): jumlah barang tambahan. */
  lanjutan?: { teks: string; jumlah: number };
}

export interface NilaiSoal {
  a: number;
  b: number;
  c: number;
  x: number;
  /** Dua koefisien suku sejenis pada pola kombinasi (a = p + q). */
  p?: number;
  q?: number;
}

export interface TanyaCerita {
  jumlah: string;
  total: string;
  /** Petunjuk kotak isian untuk jumlah dan total. */
  isianJumlah?: string;
  isianTotal?: string;
  /** Kalimat pembuka langkah model, dengan {a}, {b}, dan {c} sebagai angka. */
  pembuka?: string;
  /** Pertanyaan model lengkap dengan tanda sama dengan. */
  pertanyaanModel?: string;
  /** Kata benda satuan jumlah, mis. "buku tulis", dipakai di feedback langkah model. */
  bagian?: string;
  /** Kalimat feedback langkah model, dengan {a} dan {b} sebagai angka. */
  fbKalimat?: string;
  /** Tampilkan baris x + x + x = ax di feedback (x per satuan). */
  fbSuku?: boolean;
  /** Kalimat yang menjelaskan asal angka b, ditampilkan sebelum baris total. */
  fbB?: string;
}

export interface KonteksInfo {
  id: KonteksId;
  nama: string;
  ikon: string;
  deskripsi: string;
}

export interface TemplatesFile {
  meta: { versi: number; status: string };
  konteks: KonteksInfo[];
  templates: Template[];
}

export interface SoalLatihan {
  templateId: string;
  konteks: KonteksId;
  a: number;
  b: number;
  c: number;
  x: number;
  cerita: string;
  variabel: VariabelSpec;
  model: string;
  kesimpulan: KesimpulanSpec;
  hint: Record<LangkahLatihan, string[]>;
  satuan: string;
  formatAngka: "angka" | "rupiah";
  token: string;
  tanya?: TanyaCerita;
  /** Yang ditanyakan soal, dipakai di penjelasan langkah 1. */
  objek?: string;
  /** Pertanyaan lanjutan dan kuncinya: kekurangan uang kembalian. */
  lanjutan?: { teks: string; kunci: number; harga: number };
}

export interface HasilCek {
  benar: boolean;
  pesan: string;
}
