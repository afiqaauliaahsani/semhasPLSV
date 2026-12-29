import type {
  KonteksId,
  LangkahLatihan,
  NilaiSoal,
  Pola,
  SoalLatihan,
  Template,
} from "../content/types";
import { formatNilai } from "./format";
import type { Rng } from "./rng";

export interface GenerateOptions {
  konteks: KonteksId;
  templates: readonly Template[];
  rng: Rng;
  excludeIds?: readonly string[];
  excludeToken?: string;
}

/** Petunjuk umum, dipakai bila sebuah soal tidak punya petunjuk sendiri. */
const HINT_UMUM: Record<LangkahLatihan, string[]> = {
  variabel: ["Baca pertanyaan di akhir cerita. Besaran itulah yang dimisalkan dengan x."],
  model: ["Hubungkan kata kunci dalam cerita dengan angka yang diketahui."],
  selesaikan: ["Gunakan operasi kebalikan pada kedua ruas agar x tinggal sendiri."],
  kesimpulan: ["Substitusikan nilai x ke persamaan awal, lalu lihat apakah kedua ruas sama."],
};

function angkaAcak(rng: Rng, lo: number, hi: number): number {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

/**
 * Angka rupiah yang masuk akal: harga satuan Rp2.000–25.000, biaya tambahan Rp1.000–10.000,
 * dan uang awal Rp10.000–50.000 untuk soal sisa uang.
 */
function buatNilaiRupiah(pola: Pola, rng: Rng): NilaiSoal {
  if (pola === "kombinasi") {
    // Uang yang dibawa berupa lembaran realistis; kembalian = uang - total belanja.
    // Kembalian harus lebih kecil dari harga dua barang tambahan (2qx), agar selalu ada kekurangan.
    // Harga satuan Rp4.000–15.000 dan uang yang dibawa Rp20.000–200.000, agar belanjanya masuk akal.
    const lembaran = [20000, 50000, 100000, 200000];
    for (let coba = 0; coba < 200; coba++) {
      const p = angkaAcak(rng, 2, 4);
      const q = angkaAcak(rng, 2, 3);
      const x = 1000 * angkaAcak(rng, 4, 15);
      const harga = q * x;
      const total = (p + q) * x;
      const pilihan = lembaran.filter((uang) => uang > total);
      if (pilihan.length === 0) continue;
      const c = pilihan[Math.floor(rng() * pilihan.length)] as number;
      const b = c - total;
      if (b >= 1000 && b < 2 * harga) return { a: p + q, b, c, x, p, q };
    }
    throw new Error("Gagal membuat nilai kombinasi yang realistis.");
  }
  const a = pola === "x-b=c" ? 1 : angkaAcak(rng, 2, 9);
  if (pola === "x-b=c") {
    const x = 1000 * angkaAcak(rng, 10, 50);
    const k = 1000 * angkaAcak(rng, 1, Math.min(10, x / 1000 - 1));
    return { a, b: -k, c: x - k, x };
  }
  const x = 1000 * angkaAcak(rng, 2, 25);
  if (pola === "ax=c") return { a, b: 0, c: a * x, x };
  const b = 1000 * angkaAcak(rng, 1, 10);
  return { a, b, c: a * x + b, x };
}

/**
 * Membuat a, b, c, dan x acak sesuai pola.
 * Rupiah memakai kelipatan 500 agar angkanya masuk akal.
 * Untuk pola dengan b negatif, nilai b yang disimpan negatif (ax - k = c).
 */
export function buatNilai(pola: Pola, format: Template["formatAngka"], rng: Rng): NilaiSoal {
  if (format === "rupiah") return buatNilaiRupiah(pola, rng);
  const satuan = 1;
  const batas = 20;
  if (pola === "kombinasi") {
    const p = angkaAcak(rng, 2, 5);
    const q = angkaAcak(rng, 2, 4);
    const x = satuan * angkaAcak(rng, 2, 6);
    const harga = q * x;
    const b = angkaAcak(rng, 1, 2 * harga - 1);
    return { a: p + q, b, c: (p + q) * x + b, x, p, q };
  }
  const xHi = pola === "x-b=c" ? 30 : 12;
  const a = pola === "x-b=c" ? 1 : angkaAcak(rng, 2, 9);
  const x = satuan * angkaAcak(rng, 2, xHi);

  if (pola === "ax=c") {
    return { a, b: 0, c: a * x, x };
  }
  if (pola === "ax+b=c") {
    const b = satuan * angkaAcak(rng, 1, batas);
    return { a, b, c: a * x + b, x };
  }
  // ax - k = c dan x - k = c: k dipilih agar c tetap positif.
  const maksK = Math.min(batas, Math.floor((a * x) / satuan) - 1);
  const k = satuan * angkaAcak(rng, 1, maksK);
  return { a, b: -k, c: a * x - k, x };
}

function nilaiSoal(template: Template, rng: Rng): NilaiSoal {
  if (template.pola) return buatNilai(template.pola, template.formatAngka, rng);
  return template.nilai as NilaiSoal;
}

function tokenSoal(template: Template, nilai: NilaiSoal): string {
  return `${template.id}:${nilai.a}:${nilai.b}:${nilai.c}`;
}

/** Mengisi {a}, {b}, {c} pada cerita. b ditampilkan sebagai nilai mutlaknya. */
function isiCerita(teks: string, nilai: NilaiSoal, format: Template["formatAngka"]): string {
  const tampil = (value: number) =>
    format === "rupiah" ? formatNilai(value, "rupiah") : String(value);
  return teks
    .replace(/\{p\}/g, String(nilai.p ?? ""))
    .replace(/\{q\}/g, String(nilai.q ?? ""))
    .replace(/\{a\}/g, String(nilai.a))
    .replace(/\{b\}/g, tampil(Math.abs(nilai.b)))
    .replace(/\{c\}/g, tampil(nilai.c));
}

/** Mengisi model dengan angka mentah agar bisa diperiksa sebagai persamaan. */
function isiModel(teks: string, nilai: NilaiSoal): string {
  return teks
    .replace(/\{p\}/g, String(nilai.p ?? ""))
    .replace(/\{q\}/g, String(nilai.q ?? ""))
    .replace(/\{a\}/g, String(nilai.a))
    .replace(/\{b\}/g, String(Math.abs(nilai.b)))
    .replace(/\{c\}/g, String(nilai.c));
}

/** Memilih satu soal dari bank untuk konteks yang diminta. */
export function generateSoal(options: GenerateOptions): SoalLatihan {
  const { konteks, templates, rng } = options;
  const allForContext = templates.filter(
    (template) => template.konteks === konteks && (template.pola || template.nilai),
  );
  if (allForContext.length === 0) {
    throw new Error(`Belum ada soal untuk konteks ${konteks}.`);
  }
  const excluded = new Set(options.excludeIds ?? []);
  const filtered = allForContext.filter((template) => !excluded.has(template.id));
  const pool = filtered.length > 0 ? filtered : allForContext;

  const template = pool[Math.floor(rng() * pool.length)] as Template;
  let hasil = nilaiSoal(template, rng);
  // Bila token sama dengan soal sebelumnya, coba sekali lagi dengan angka baru.
  if (tokenSoal(template, hasil) === options.excludeToken) {
    hasil = nilaiSoal(template, rng);
  }
  const tokenFinal = tokenSoal(template, hasil);

  const lanjutan = template.lanjutan && hasil.q !== undefined
    ? {
        teks: template.lanjutan.teks,
        harga: hasil.q * hasil.x,
        kunci: template.lanjutan.jumlah * hasil.q * hasil.x - hasil.b,
      }
    : undefined;

  return {
    templateId: template.id,
    konteks,
    a: hasil.a,
    b: hasil.b,
    c: hasil.c,
    x: hasil.x,
    cerita: isiCerita(template.cerita, hasil, template.formatAngka),
    variabel: template.variabel,
    model: isiModel(template.model, hasil),
    kesimpulan: {
      format: template.kesimpulan.format,
      kataKunci: template.kesimpulan.kataKunci,
    },
    hint: template.hint ?? HINT_UMUM,
    satuan: template.satuan,
    formatAngka: template.formatAngka,
    token: tokenFinal,
    tanya: template.tanya,
    objek: template.objek,
    lanjutan,
  };
}

export function templateUntukKonteks(
  templates: readonly Template[],
  konteks: KonteksId,
): Template[] {
  return templates.filter((template) => template.konteks === konteks);
}

export function validasiTemplate(template: Template): string[] {
  const errors: string[] = [];
  if (!template.id) errors.push("Template tanpa id.");
  if (!template.nilai && !template.pola) {
    errors.push(`${template.id}: pola atau nilai a, b, c, dan x belum diisi.`);
  }
  if (!template.cerita.trim()) {
    errors.push(`${template.id}: cerita kosong.`);
  }
  return errors;
}
