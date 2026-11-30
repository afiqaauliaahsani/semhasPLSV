import { useState } from "react";
import { MathBlock, MathText } from "../math/MathText";

type Langkah = { ket: string; mat: string };
type Contoh = { judul: string; soal: string; langkah: Langkah[] };

/** Contoh bertahap; setiap langkah dibuka satu per satu oleh pembaca. */
const CONTOH: Record<string, Contoh> = {
  tambah: {
    judul: "Sifat penjumlahan",
    soal: "x-3=5",
    langkah: [
      { ket: "Tambahkan kedua ruas dengan 3", mat: "x-3+3=5+3" },
      { ket: "", mat:"x=8" },
    ],
  },
  kurang: {
    judul: "Sifat pengurangan",
    soal: "x+4=10",
    langkah: [
      { ket: "Kurangi kedua ruas dengan 4", mat: "x+4-4=10-4" },
      { ket: "", mat:"x=6" },
    ],
  },
  kali: {
    judul: "Sifat perkalian",
    soal: "\\frac{x}{3}=4",
    langkah: [
      { ket: "Kalikan kedua ruas dengan 3", mat: "3\\times\\frac{x}{3}=4\\times3" },
      { ket: "", mat:"x=12" },
    ],
  },
  bagi: {
    judul: "Sifat pembagian",
    soal: "3x=15",
    langkah: [
      { ket: "Bagi kedua ruas dengan 3", mat: "\\frac{3x}{3}=\\frac{15}{3}" },
      { ket: "", mat:"x=5" },
    ],
  },
  "kebalik-tambah": {
    judul: "Menghilangkan penjumlahan",
    soal: "x+6=14",
    langkah: [
      { ket: "Kurangi kedua ruas dengan 6", mat: "x+6-6=14-6" },
      { ket: "", mat:"x=8" },
    ],
  },
  "kebalik-kurang": {
    judul: "Menghilangkan pengurangan",
    soal: "x-4=9",
    langkah: [
      { ket: "Tambahkan 4 pada kedua ruas", mat: "x-4+4=9+4" },
      { ket: "", mat:"x=13" },
    ],
  },
  "kebalik-kali": {
    judul: "Menghilangkan perkalian",
    soal: "3x=15",
    langkah: [
      { ket: "Bagi kedua ruas dengan 3", mat: "\\frac{3x}{3}=\\frac{15}{3}" },
      { ket: "", mat:"x=5" },
    ],
  },
  "kebalik-bagi": {
    judul: "Menghilangkan pembagian",
    soal: "\\frac{x}{4}=3",
    langkah: [
      { ket: "Kalikan kedua ruas dengan 4", mat: "4\\times\\frac{x}{4}=3\\times4" },
      { ket: "", mat:"x=12" },
    ],
  },
  "kali-4": {
    judul: "Perkalian",
    soal: "4x=20",
    langkah: [
      { ket: "Bagi kedua ruas dengan 4", mat: "\\frac{4x}{4}=\\frac{20}{4}" },
      { ket: "", mat: "x=5" },
    ],
  },
  "bagi-5": {
    judul: "Pembagian",
    soal: "\\frac{x}{5}=3",
    langkah: [
      { ket: "Kalikan kedua ruas dengan 5", mat: "5\\times\\frac{x}{5}=3\\times5" },
      { ket: "", mat: "x=15" },
    ],
  },
  "isolasi-2x": {
    judul: "Isolasi variabel",
    soal: "2x+4=12",
    langkah: [
      { ket: "Kurangi kedua ruas dengan 4", mat: "2x+4-4=12-4" },
      { ket: "", mat: "2x=8" },
      { ket: "Karena x dikalikan 2, bagi kedua ruas dengan 2", mat: "\\frac{2x}{2}=\\frac{8}{2}" },
      { ket: "", mat: "x=4" },
    ],
  },
  periksa: {
    judul: "Substitusi",
    soal: "2x+3=11",
    langkah: [
      { ket: "Diperoleh x = 4. Ganti x dengan 4", mat: "2(4)+3=11" },
      { ket: "Hitung ruas kiri", mat: "8+3=11" },
      { ket: "Ruas kiri dan kanan sama", mat: "11=11" },
    ],
  },
};

/** Contoh langkah penyelesaian, tampil lengkap dari awal. */
export function LangkahInteraktif({ id }: { id: string }) {
  const contoh = CONTOH[id];
  if (!contoh) return null;

  return (
    <div className="rounded-2xl border-2 border-dashed border-brand/40 bg-white p-4 text-ink">
      <p className="text-[11px] font-black tracking-wide text-brand uppercase">Contoh</p>

      <p className="mt-2 text-center text-lg font-black">
        <MathText text={`$${contoh.soal}$`} />
      </p>

      <div className="mt-3 space-y-3">
        {contoh.langkah.map((item, i) => (
          <div key={i}>
            {item.ket ? <p className="text-sm font-bold text-ink/80">{item.ket}:</p> : null}
            <div className="mt-1 text-center text-base font-black">
              <MathBlock tex={item.mat} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type Coba = { persamaan: string; opsi: { nilai: string; kiri: string; benar: boolean }[] };

const COBA: Record<string, Coba> = {
  "uji-x": {
    persamaan: "x+5=12",
    opsi: [
      { nilai: "5", kiri: "10", benar: false },
      { nilai: "6", kiri: "11", benar: false },
      { nilai: "7", kiri: "12", benar: true },
      { nilai: "8", kiri: "13", benar: false },
    ],
  },
};

/** Pembaca memilih nilai x; ruas kiri dihitung dan dibandingkan dengan ruas kanan. */
export function CobaNilai({ id }: { id: string }) {
  const data = COBA[id];
  const [pilih, setPilih] = useState<string | null>(null);
  if (!data) return null;
  const terpilih = data.opsi.find((o) => o.nilai === pilih);
  const kanan = data.persamaan.split("=")[1];

  return (
    <div className="rounded-2xl border border-line bg-white p-4 text-ink">
      <p className="text-center text-sm font-extrabold text-ink/80">Coba pilih nilai x yang membuat kedua ruas sama</p>
      <p className="mt-2 text-center text-2xl font-black">
        <MathText text={`$${data.persamaan}$`} />
      </p>

      <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label="Pilihan nilai x">
        {data.opsi.map((o) => (
          <button
            key={o.nilai}
            type="button"
            aria-pressed={pilih === o.nilai}
            onClick={() => setPilih(o.nilai)}
            className={`min-h-12 rounded-xl border-2 text-lg font-black transition ${
              pilih === o.nilai
                ? o.benar
                  ? "border-good bg-good-soft text-good"
                  : "border-bad bg-bad-soft text-bad"
                : "border-line bg-white text-ink hover:border-brand/50"
            }`}
          >
            x = {o.nilai}
          </button>
        ))}
      </div>

      {terpilih ? (
        <div className="mt-3 rounded-xl bg-slate-50 p-3 text-center" aria-live="polite">
          <p className="text-sm font-bold text-ink/80">
            Ruas kiri: {terpilih.nilai} + 5 = {terpilih.kiri}
          </p>
          <p className={`mt-1 text-base font-black ${terpilih.benar ? "text-good" : "text-bad"}`}>
            {terpilih.kiri} {terpilih.benar ? "=" : "≠"} {kanan}
          </p>
          <p className="mt-1 text-sm font-bold text-ink/80">
            {terpilih.benar
              ? `Kedua ruas sama, jadi x = ${terpilih.nilai} adalah penyelesaian.`
              : "Belum sama, coba nilai lain."}
          </p>
        </div>
      ) : null}
    </div>
  );
}
