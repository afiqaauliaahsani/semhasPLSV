import type { HasilCek, KesimpulanSpec, VariabelSpec } from "../content/types";
import { equationsSama, eqL, parseEquation, parseExpression } from "./equation";

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKC")
    .replace(/,/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsPhrase(haystack: string, needle: string): boolean {
  const normalizedNeedle = normalizeText(needle);
  if (!normalizedNeedle) return false;
  return ` ${haystack} `.includes(` ${normalizedNeedle} `);
}

export function parseNumberInput(input: string): number {
  let text = input
    .trim()
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[−–—]/g, "-")
    .replace(/rp\.?/g, "")
    .replace(/rupiah/g, "")
    .replace(/\s+/g, "")
    .replace(/^x=/, "")
    .replace(/^=/, "");
  if (!text) return Number.NaN;
  if (text.endsWith(",00")) text = text.slice(0, -3);
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(text)) {
    text = text.replace(/\./g, "").replace(",", ".");
  } else if (/^-?\d+,\d+$/.test(text)) {
    text = text.replace(",", ".");
  }
  if (!/^-?\d+(\.\d+)?$/.test(text)) return Number.NaN;
  return Number(text);
}

export function cekAngka(input: string, expected: number): HasilCek {
  const value = parseNumberInput(input);
  if (!Number.isFinite(value)) {
    return { benar: false, pesan: "Tuliskan jawaban dalam bentuk angka, ya." };
  }
  if (Math.abs(value - expected) < 1e-9) {
    return { benar: true, pesan: "Tepat! Jawabanmu sesuai." };
  }
  return {
    benar: false,
    pesan: "Belum tepat. Periksa kembali operasi dan tanda pada jawabanmu.",
  };
}

export function cekModel(input: string, expected: string): HasilCek {
  try {
    const normalized = normalizeModelInput(input);
    const jawaban = parseEquation(normalized);
    const kunci = parseEquation(expected);
    if (equationsSama(jawaban, kunci)) {
      return { benar: true, pesan: "Tepat! Model matematikanya sesuai cerita." };
    }
    return {
      benar: false,
      pesan:
        "Belum tepat. Cocokkan angka dengan cerita, lalu tulis dalam bentuk ax + b = c.",
    };
  } catch (error) {
    return {
      benar: false,
      pesan:
        error instanceof Error
          ? error.message
          : "Model belum bisa dibaca. Gunakan angka, x, dan tanda sama dengan.",
    };
  }
}

function normalizeModelInput(input: string): string {
  return input
    .replace(/\bRp\.?\s*/gi, "")
    .replace(/\.(?=\d{3}(?:\D|$))/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function cekEkspresi(input: string, expected: string): HasilCek {
  try {
    const jawaban = parseExpression(input);
    const kunci = parseExpression(expected);
    if (eqL(jawaban, kunci)) {
      return { benar: true, pesan: "Tepat! Bentuk aljabarnya sudah sederhana." };
    }
    return {
      benar: false,
      pesan: "Belum tepat. Gabungkan hanya suku yang sejenis, ya.",
    };
  } catch (error) {
    return {
      benar: false,
      pesan:
        error instanceof Error
          ? error.message
          : "Bentuk aljabar belum bisa dibaca. Gunakan angka dan x.",
    };
  }
}

/**
 * Kata besaran yang berbeda artinya dari "jumlah" (misalnya sisa atau total).
 * Bila kata ini muncul tetapi tidak ada di nama besaran soal, jawaban ditolak
 * meskipun kata kunci objeknya cocok. "jumlah" dan "banyak" tidak termasuk di sini,
 * karena keduanya boleh dipakai sebagai kata depan besaran (mis. "jumlah uang Doni ...").
 * Jawaban yang hanya berisi "jumlah"/"banyak" tanpa objek tetap ditolak oleh kata kunci.
 */
const GRUP_BESARAN_UMUM = [["total"], ["sisa"]];

export function cekVariabel(input: string, spec: VariabelSpec): HasilCek {
  const normalized = normalizeText(input);
  if (!normalized) {
    return { benar: false, pesan: "Tuliskan variabel yang kamu pilih, ya." };
  }
  const kataWajibKurang = (spec.wajib ?? []).find(
    (kata) => !containsPhrase(normalized, kata),
  );
  if (kataWajibKurang) {
    return {
      benar: false,
      pesan: `Belum lengkap. Tulis juga kata "${kataWajibKurang}" sesuai soal, ya.`,
    };
  }
  const withoutFiller = normalized
    .replace(/\b(variabel|misalkan|misal|adalah|yaitu|itu|x)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  // Hanya "x" atau "misalkan x" tidak menyebut besaran apa pun.
  if (!withoutFiller) {
    return {
      benar: false,
      pesan: "Tuliskan nama besaran yang dimisalkan dengan x, bukan hanya x.",
    };
  }
  const utamaNormal = normalizeText(spec.utama);
  const besaranUmum = GRUP_BESARAN_UMUM.find(
    (grup) =>
      grup.some((kata) => containsPhrase(normalized, kata)) &&
      !grup.some((kata) => containsPhrase(utamaNormal, kata)),
  );
  if (besaranUmum) {
    const kata = besaranUmum.find((k) => containsPhrase(normalized, k));
    return {
      benar: false,
      pesan: `Yang dimisalkan adalah besaran yang ditanyakan, bukan "${kata}" secara umum. Baca lagi pertanyaan di akhir cerita.`,
    };
  }
  const alternatives = [spec.utama, ...spec.alternatif].map(normalizeText);
  if (alternatives.includes(normalized)) {
    return { benar: true, pesan: "Tepat! Variabelnya sudah sesuai." };
  }
  const cocok = spec.kataKunci.every((group) =>
    group.some((keyword) => containsPhrase(normalized, keyword)),
  );
  if (cocok) {
    return { benar: true, pesan: "Tepat! Variabelnya sesuai dengan besaran yang ditanyakan." };
  }
  return {
    benar: false,
    pesan:
      "Belum tepat. Fokus pada besaran yang ditanyakan soal, lalu misalkan dengan satu huruf.",
  };
}

export function extractNumbers(text: string): number[] {
  const matches = text.match(/-?\d[\d.,]*/g) ?? [];
  return matches
    .map((token) => parseNumberInput(token))
    .filter((value) => Number.isFinite(value));
}

export function cekKesimpulan(
  input: string,
  expectedX: number,
  spec: KesimpulanSpec,
): HasilCek {
  const normalized = normalizeText(input);
  if (!normalized) {
    return { benar: false, pesan: "Tuliskan kesimpulanmu, ya." };
  }
  const numbers = extractNumbers(input);
  const adaNilai = numbers.some((value) => Math.abs(value - expectedX) < 1e-9);
  if (!adaNilai) {
    return {
      benar: false,
      pesan: "Kesimpulan belum memuat nilai x yang kamu temukan.",
    };
  }
  const angkaLain = numbers.some((value) => Math.abs(value - expectedX) >= 1e-9);
  if (angkaLain) {
    return {
      benar: false,
      pesan: "Kesimpulan hanya boleh memuat nilai x, tanpa angka lain.",
    };
  }
  const adaKataKunci = spec.kataKunci.every((group) =>
    group.some((keyword) => containsPhrase(normalized, keyword)),
  );
  if (!adaKataKunci) {
    return {
      benar: false,
      pesan: "Sebutkan juga arti nilai x dalam cerita dan satuannya, ya.",
    };
  }
  return {
    benar: true,
    pesan: "Tepat! Kesimpulanmu menghubungkan nilai x dengan cerita.",
  };
}
