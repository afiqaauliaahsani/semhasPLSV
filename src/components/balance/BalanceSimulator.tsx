import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  F0,
  addL,
  divL,
  divF,
  equationsEkuivalen,
  formatEquation,
  formatLinear,
  isConstant,
  lin,
  mulL,
  parseEquation,
  parseExpression,
  subL,
  subF,
  toNumberF,
  type Equation,
  type Frac,
  type Linear,
} from "../../lib/equation";
import { MathText } from "../math/MathText";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

type Operasi = "+" | "-" | "×" | "÷";
type Target = "both" | "left" | "right";
/** Bagian ruas yang dioperasikan: seluruh ruas, suku x saja, suku konstanta saja, atau tidak sama sekali. */
type Pilihan = "semua" | "x" | "k" | null;
interface PilihRuas {
  kiri: Pilihan;
  kanan: Pilihan;
}

export interface Langkah {
  equation: Equation;
  aksi: string;
  sebelum?: Equation;
  operasi?: Operasi;
  bilangan?: Frac;
  target?: Target;
  /** Pilihan per ruas; bila ada, menggantikan target saat menulis langkah. */
  pilihan?: PilihRuas;
}

function adaPilihan(p: PilihRuas): boolean {
  return p.kiri !== null || p.kanan !== null;
}

/** Target seluruh ruas; null bila ada suku yang dipilih sendiri atau belum ada pilihan. */
function targetDari(p: PilihRuas): Target | null {
  if (p.kiri === "semua" && p.kanan === "semua") return "both";
  if (p.kiri === "semua" && p.kanan === null) return "left";
  if (p.kanan === "semua" && p.kiri === null) return "right";
  return null;
}

/** Menerapkan operasi pada seluruh ruas atau hanya pada satu suku di ruas itu. */
function ubahSisi(sisi: Linear, pilihan: Pilihan, op: Operasi, v: Frac): Linear {
  if (pilihan === null) return sisi;
  const seluruh = (l: Linear): Linear => {
    if (op === "+") return addL(l, lin(F0, v));
    if (op === "-") return subL(l, lin(F0, v));
    if (op === "×") return mulL(l, v);
    return divL(l, v);
  };
  // Menambah atau mengurangi satu suku sama dengan menambah atau mengurangi ruasnya.
  if (pilihan === "semua" || op === "+" || op === "-") return seluruh(sisi);
  const sukuX = lin(sisi.a, F0);
  const sukuK = lin(F0, sisi.b);
  return pilihan === "x" ? addL(seluruh(sukuX), sukuK) : addL(sukuX, seluruh(sukuK));
}

function latexSisi(linear: Linear, pilihan: Pilihan, simbol: string, b: string): string {
  if (pilihan === null) return formatLinear(linear);
  if (pilihan === "semua" || (pilihan === "x" && linear.b.n === 0) || (pilihan === "k" && linear.a.n === 0)) {
    return `\\left(${formatLinear(linear)}\\right) ${simbol} ${b}`;
  }
  const xL = formatLinear(lin(linear.a, F0));
  if (pilihan === "x") {
    const sisaK =
      linear.b.n > 0
        ? ` + ${latexFrac(linear.b)}`
        : ` - ${latexFrac({ n: -linear.b.n, d: linear.b.d })}`;
    return `\\left(${xL} ${simbol} ${b}\\right)${sisaK}`;
  }
  return `${xL} + \\left(${latexFrac(linear.b)} ${simbol} ${b}\\right)`;
}

function latexFrac(value: Frac): string {
  const sign = value.n < 0 ? "-" : "";
  const abs = Math.abs(value.n);
  return value.d === 1 ? `${sign}${abs}` : `${sign}\\frac{${abs}}{${value.d}}`;
}

function latexSimbol(op: Operasi): string {
  if (op === "×") return "\\times";
  if (op === "÷") return "\\div";
  return op === "-" ? "-" : "+";
}

function tulisLangkah(langkah: Langkah): string {
  const { sebelum, operasi, bilangan, target } = langkah;
  if (!sebelum || !operasi || !bilangan || !target) return "";
  const b = bilangan.n < 0 ? `(${latexFrac(bilangan)})` : latexFrac(bilangan);
  const simbol = latexSimbol(operasi);
  if (langkah.pilihan) {
    return `${latexSisi(sebelum.kiri, langkah.pilihan.kiri, simbol, b)} = ${latexSisi(
      sebelum.kanan,
      langkah.pilihan.kanan,
      simbol,
      b,
    )}`;
  }
  const sisi = (linear: Linear, kena: boolean) =>
    kena ? `\\left(${formatLinear(linear)}\\right) ${simbol} ${b}` : formatLinear(linear);
  const kiri = sisi(sebelum.kiri, target !== "right");
  const kanan = sisi(sebelum.kanan, target !== "left");
  return `${kiri} = ${kanan}`;
}

/** Satu baris persamaan dengan tanda sama dengan yang selalu sejajar dengan baris lain. */
function BarisPersamaan({ teks, tebal = false }: { teks: string; tebal?: boolean }) {
  const i = teks.indexOf(" = ");
  const kiri = i < 0 ? teks : teks.slice(0, i);
  const kanan = i < 0 ? "" : teks.slice(i + 3);
  const kelas = tebal ? "text-base font-bold text-ink" : "text-sm text-ink";
  return (
    <>
      <span className="justify-self-end">
        <MathText text={`$${kiri}$`} className={kelas} />
      </span>
      <span className={kelas}>
        <MathText text="$=$" className={kelas} />
      </span>
      <span className="justify-self-start">
        <MathText text={`$${kanan}$`} className={kelas} />
      </span>
    </>
  );
}

interface Solved {
  value: number;
  frac: Frac;
}

const FALLBACK: Equation = parseEquation("x = 1");

const OPERASI: { id: Operasi; simbol: string; label: string }[] = [
  { id: "+", simbol: "+", label: "Tambah" },
  { id: "-", simbol: "−", label: "Kurang" },
  { id: "×", simbol: "×", label: "Kali" },
  { id: "÷", simbol: "÷", label: "Bagi" },
];

const TARGET: { id: Target; label: string }[] = [
  { id: "both", label: "Kedua ruas (seimbang)" },
  { id: "left", label: "Ruas kiri" },
  { id: "right", label: "Ruas kanan" },
];

/** Angka untuk tampilan: bilangan bulat memakai titik ribuan (117.000), pecahan ditulis a/b. */
function formatAngka(value: Frac): string {
  const tanda = value.n < 0 ? "−" : "";
  const abs = Math.abs(value.n);
  if (value.d === 1) return `${tanda}${abs.toLocaleString("id-ID")}`;
  return `${tanda}${abs}/${value.d}`;
}

interface Suku {
  koef?: string;
  teks: string;
  variabel: boolean;
}

/** Memecah satu ruas menjadi suku-sukunya, mis. 7x + 5000 menjadi [7x] [+ 5.000]. */
function sukuDari(linear: Linear): Suku[] {
  const suku: Suku[] = [];
  const { a, b } = linear;
  if (a.n !== 0) {
    let koef = "";
    if (a.d === 1) koef = a.n === 1 ? "" : a.n === -1 ? "−" : formatAngka(a);
    else koef = `(${formatAngka(a)})`;
    suku.push({ koef, teks: "x", variabel: true });
  }
  if (b.n !== 0) {
    const abs = formatAngka({ n: Math.abs(b.n), d: b.d });
    const teks = suku.length > 0 ? `${b.n > 0 ? "+" : "−"} ${abs}` : formatAngka(b);
    suku.push({ teks, variabel: false });
  }
  if (suku.length === 0) suku.push({ teks: "0", variabel: false });
  return suku;
}

/** Menerima penulisan ribuan Indonesia: 5.000 dibaca 5000, bukan 5. */
function normalisasiAngka(teks: string): string {
  const bersih = teks.trim().replace(/\s+/g, "");
  return /^-?\d{1,3}(\.\d{3})+$/.test(bersih) ? bersih.replace(/\./g, "") : bersih.replace(",", ".");
}

function formatCompact(value: Frac): string {
  if (value.d === 1) return String(value.n).replace("-", "−");
  const sign = value.n < 0 ? "−" : "";
  return `${sign}${Math.abs(value.n)}/${value.d}`;
}

function formatCoefficient(value: Frac): string {
  if (value.n === 0) return "0";
  if (value.d === 1) {
    if (value.n === 1) return "x";
    if (value.n === -1) return "−x";
    return `${formatCompact(value)}x`;
  }
  return `(${formatCompact(value)})x`;
}

function formatSidePlain(value: Linear): string {
  if (value.a.n === 0) return formatCompact(value.b);
  const coefficient =
    value.a.d === 1
      ? value.a.n === 1
        ? "x"
        : value.a.n === -1
          ? "-x"
          : `${value.a.n}x`
      : `(${formatCompact(value.a)})x`;
  if (value.b.n === 0) return coefficient;
  return `${coefficient} ${value.b.n > 0 ? "+" : "-"} ${formatCompact(
    { n: Math.abs(value.b.n), d: value.b.d },
  )}`;
}

function getSolved(equation: Equation): Solved | null {
  const kiri = equation.kiri;
  const kanan = equation.kanan;
  if (kiri.a.n === 1 && kiri.a.d === 1 && kiri.b.n === 0 && kanan.a.n === 0) {
    return { value: toNumberF(kanan.b), frac: kanan.b };
  }
  if (kanan.a.n === 1 && kanan.a.d === 1 && kanan.b.n === 0 && kiri.a.n === 0) {
    return { value: toNumberF(kiri.b), frac: kiri.b };
  }
  return null;
}

function describeOperasi(op: Operasi, bilangan: Frac): string {
  const nilai = formatCompact(bilangan);
  if (op === "+") return `Tambah ${nilai}`;
  if (op === "-") return `Kurangi ${nilai}`;
  if (op === "×") return `Kalikan ${nilai}`;
  return `Bagi ${nilai}`;
}

/** Teks suku tanpa tanda depan, mis. "8x" atau "2", untuk kalimat penjelasan. */
function teksSuku(linear: Linear, suku: "x" | "k"): string {
  const daftar = sukuDari(linear);
  const cari = daftar.find((item) => item.variabel === (suku === "x"));
  if (!cari) return "";
  return cari.variabel ? `${cari.koef ?? ""}x` : cari.teks.replace(/^[+−]\s/, "");
}

/** Menjelaskan bagian yang dipilih, mis. "kedua ruas" atau "suku 8x di ruas kiri". */
function describePilihan(p: PilihRuas, eq: Equation): string {
  const target = targetDari(p);
  if (target) return describeTarget(target);
  const bagian: string[] = [];
  (["kiri", "kanan"] as const).forEach((sisi) => {
    const pil = p[sisi];
    if (pil === null) return;
    const linear = sisi === "kiri" ? eq.kiri : eq.kanan;
    bagian.push(pil === "semua" ? `ruas ${sisi}` : `suku ${teksSuku(linear, pil)} di ruas ${sisi}`);
  });
  return bagian.join(" dan ");
}

function describeTarget(target: Target): string {
  if (target === "both") return "kedua ruas";
  if (target === "left") return "ruas kiri";
  return "ruas kanan";
}

function parseBilangan(text: string): { value: Frac } | { error: string } {
  try {
    const parsed = parseExpression(text);
    if (!isConstant(parsed)) {
      return { error: "Bilangan tidak boleh memuat variabel x." };
    }
    return { value: parsed.b };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Bilangan belum bisa dibaca. Contoh: 7, -3, atau 1/2.",
    };
  }
}

interface BlockSpec {
  w: number;
  h: number;
  label?: string;
  tone: "teal" | "amber" | "red";
}

function BlockShape({ x, block }: { x: number; block: BlockSpec }) {
  const y = 48 - block.h;
  const fill =
    block.tone === "teal" ? "#ccfbf1" : block.tone === "amber" ? "#fef3c7" : "#fee2e2";
  const stroke =
    block.tone === "teal" ? "#0f766e" : block.tone === "amber" ? "#b45309" : "#b91c1c";
  const text =
    block.tone === "teal" ? "#115e59" : block.tone === "amber" ? "#92400e" : "#991b1b";
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={block.w}
        height={block.h}
        rx={3}
        fill={fill}
        stroke={stroke}
        strokeWidth={1}
      />
      {block.label ? (
        <text
          x={x + block.w / 2}
          y={y + block.h / 2 + 0.5}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={block.h >= 20 ? 9.5 : 8}
          fontWeight={700}
          fill={text}
        >
          {block.label}
        </text>
      ) : null}
    </g>
  );
}

function PanBlocks({ linear, centerX }: { linear: Linear; centerX: number }) {
  const a = linear.a;
  const b = linear.b;
  const pakaiBalokKecil =
    a.d === 1 &&
    b.d === 1 &&
    a.n >= 0 &&
    a.n <= 3 &&
    b.n >= 0 &&
    b.n <= 7;

  const xBlocks: BlockSpec[] = [];
  const bBlocks: BlockSpec[] = [];

  if (a.n !== 0) {
    if (pakaiBalokKecil) {
      for (let index = 0; index < a.n; index += 1) {
        xBlocks.push({ w: 13, h: 20, label: "x", tone: "teal" });
      }
    } else {
      const label = formatCoefficient(a);
      xBlocks.push({
        w: Math.max(26, label.length * 5.2 + 10),
        h: 20,
        label,
        tone: a.n < 0 ? "red" : "teal",
      });
    }
  }

  if (b.n !== 0) {
    if (pakaiBalokKecil) {
      for (let index = 0; index < b.n; index += 1) {
        bBlocks.push({ w: 7, h: 8, tone: "amber" });
      }
    } else {
      const label =
        a.n !== 0
          ? formatCompact({ n: Math.abs(b.n), d: b.d })
          : formatCompact(b);
      bBlocks.push({
        w: Math.max(20, label.length * 5.4 + 8),
        h: 20,
        label,
        tone: b.n < 0 ? "red" : "amber",
      });
    }
  }

  if (xBlocks.length === 0 && bBlocks.length === 0) {
    return (
      <text
        x={centerX}
        y={112}
        textAnchor="middle"
        fontSize={13}
        fontWeight={700}
        fill="#64748b"
      >
        0
      </text>
    );
  }

  const sign = xBlocks.length > 0 && bBlocks.length > 0 ? (b.n > 0 ? "+" : "−") : null;
  const gap = 1.5;
  const xWidth =
    xBlocks.reduce((total, block) => total + block.w, 0) +
    Math.max(0, xBlocks.length - 1) * gap;
  const bWidth =
    bBlocks.reduce((total, block) => total + block.w, 0) +
    Math.max(0, bBlocks.length - 1) * gap;
  const signWidth = sign ? 9 + gap * 2 : 0;
  const total = xWidth + bWidth + signWidth;
  let cursor = centerX - total / 2;

  const positionedX = xBlocks.map((block) => {
    const at = cursor;
    cursor += block.w + gap;
    return { at, block };
  });
  const signX = sign ? cursor + 4 : 0;
  if (sign) cursor += 9 + gap;
  const positionedB = bBlocks.map((block) => {
    const at = cursor;
    cursor += block.w + gap;
    return { at, block };
  });

  return (
    <g>
      {positionedX.map((item, index) => (
        <BlockShape key={`x-${index}`} x={item.at} block={item.block} />
      ))}
      {sign ? (
        <text
          x={signX}
          y={40}
          textAnchor="middle"
          fontSize={11}
          fontWeight={700}
          fill="#64748b"
        >
          {sign}
        </text>
      ) : null}
      {positionedB.map((item, index) => (
        <BlockShape key={`b-${index}`} x={item.at} block={item.block} />
      ))}
    </g>
  );
}

function Pan({
  centerX,
  shift,
  linear,
}: {
  centerX: number;
  shift: { x: number; y: number };
  linear: Linear;
}) {
  return (
    <g
      style={{
        transform: `translate(${shift.x}px, ${shift.y}px)`,
        transition: "transform 620ms cubic-bezier(.2,.8,.2,1)",
      }}
    >
      <line
        x1={centerX}
        y1={70}
        x2={centerX - 56}
        y2={122}
        stroke="#94a3b8"
        strokeWidth={1.5}
      />
      <line
        x1={centerX}
        y1={70}
        x2={centerX + 56}
        y2={122}
        stroke="#94a3b8"
        strokeWidth={1.5}
      />
      <path
        d={`M ${centerX - 64} 122 L ${centerX + 64} 122 L ${centerX + 50} 134 L ${
          centerX - 50
        } 134 Z`}
        fill="#e2e8f0"
        stroke="#94a3b8"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <PanBlocks linear={linear} centerX={centerX} />
    </g>
  );
}

/** Kalimat pratinjau: angka ditulis sesuai urutan kalimat bahasa Indonesia, mis. "menambahkan 11 ke ruas kanan". */
function kalimatPratinjau(op: Operasi, bilangan: string, bagian: string): string {
  if (op === "+") return `menambahkan ${bilangan} ke ${bagian}`;
  if (op === "-") return `mengurangkan ${bilangan} dari ${bagian}`;
  if (op === "×") return `mengalikan ${bagian} dengan ${bilangan}`;
  return `membagi ${bagian} dengan ${bilangan}`;
}

interface Pratinjau {
  operasi: Operasi;
  bilangan: Frac;
}

const KELAS_SUKU =
  "rounded-xl border border-[#cfe9e1] bg-white px-2.5 py-1 font-mono text-lg font-bold text-ink shadow-sm sm:text-xl";
const KELAS_BAYANGAN =
  "rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 px-2.5 py-1 font-mono text-lg font-bold text-amber-700 sm:text-xl";

/** Satu suku yang bisa diketuk agar hanya suku itu yang dioperasikan. */
function TombolSuku({
  suku,
  terpilih,
  sorot,
  onKetuk,
}: {
  suku: Suku;
  terpilih: boolean;
  sorot: boolean;
  onKetuk: () => void;
}) {
  const label = suku.variabel ? `${suku.koef ?? ""}x` : suku.teks;
  return (
    <button
      type="button"
      aria-pressed={terpilih}
      aria-label={`Suku ${label}`}
      title="Ketuk untuk memilih suku ini saja"
      onClick={(event) => {
        event.stopPropagation();
        onKetuk();
      }}
      className={`${KELAS_SUKU} transition hover:-translate-y-0.5 ${
        terpilih ? "border-brand bg-brand-soft ring-2 ring-brand" : sorot ? "ring-2 ring-amber-300" : ""
      }`}
    >
      {suku.variabel ? (
        <>
          {suku.koef}
          <span className="text-brand">{suku.teks}</span>
        </>
      ) : (
        suku.teks
      )}
    </button>
  );
}

/**
 * Isi satu kartu ruas: setiap suku dibungkus dan bisa diketuk sendiri.
 * Bila ada pratinjau, bagian yang akan terkena operasi ditandai.
 */
function IsiRuas({
  linear,
  pilihan,
  pratinjau,
  onKetukSuku,
}: {
  linear: Linear;
  pilihan: Pilihan;
  pratinjau: Pratinjau | null;
  onKetukSuku: (suku: "x" | "k") => void;
}) {
  const suku = sukuDari(linear);
  const jenis = (item: Suku): "x" | "k" => (item.variabel ? "x" : "k");
  const kena = (item: Suku) =>
    pilihan === "semua" || pilihan === jenis(item) || (suku.length === 1 && pilihan !== null);
  const aktif = pratinjau && pilihan !== null ? pratinjau : null;
  const bayangan = aktif ? (
    <span className={KELAS_BAYANGAN}>
      {aktif.operasi === "+" ? "+" : aktif.operasi === "-" ? "−" : aktif.operasi} {formatAngka(aktif.bilangan)}
    </span>
  ) : null;

  const tombol = (item: Suku, i: number, sorot: boolean) => (
    <TombolSuku
      key={i}
      suku={item}
      terpilih={pilihan === jenis(item) && suku.length > 1}
      sorot={sorot}
      onKetuk={() => onKetukSuku(jenis(item))}
    />
  );

  if (!aktif) return <>{suku.map((item, i) => tombol(item, i, false))}</>;

  // Tambah atau kurang: angka baru ditulis di akhir ruas, suku konstanta yang akan berubah disorot.
  if (aktif.operasi === "+" || aktif.operasi === "-") {
    return (
      <>
        {suku.map((item, i) => tombol(item, i, kena(item) && !item.variabel))}
        {bayangan}
      </>
    );
  }

  // Kali atau bagi seluruh ruas: semua suku dibungkus bersama.
  if (pilihan === "semua" || suku.length === 1) {
    return (
      <>
        <span className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-amber-400 p-1">
          {suku.map((item, i) => tombol(item, i, true))}
        </span>
        {bayangan}
      </>
    );
  }

  // Kali atau bagi satu suku saja: hanya suku itu yang dibungkus.
  return (
    <>
      {suku.map((item, i) =>
        kena(item) ? (
          <span
            key={i}
            className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border-2 border-dashed border-amber-400 p-1"
          >
            {tombol(item, i, true)}
            {bayangan}
          </span>
        ) : (
          tombol(item, i, false)
        ),
      )}
    </>
  );
}

/**
 * Dua kartu ruas yang bisa diketuk. Ketuk kartu untuk memilih seluruh ruas, atau ketuk
 * satu suku untuk memilih suku itu saja. Bila perlakuan kedua ruas tidak sama, kartu ikut
 * miring dan tanda = menjadi ≠.
 */
function PanelRuas({
  current,
  pilih,
  target,
  seimbang,
  kiriLebihBerat,
  pratinjau,
  onKetuk,
  onKetukSuku,
  onPilih,
  children,
  selesai = false,
  pesan,
  ikon,
  peringatan = false,
}: {
  current: Equation;
  pilih: PilihRuas;
  target: Target | null;
  seimbang: boolean;
  kiriLebihBerat: boolean;
  pratinjau: Pratinjau | null;
  onKetuk: (sisi: "kiri" | "kanan") => void;
  onKetukSuku: (sisi: "kiri" | "kanan", suku: "x" | "k") => void;
  onPilih: (pilihan: PilihRuas) => void;
  /** Riwayat langkah, tampil tepat di bawah petunjuk ketuk. */
  children?: ReactNode;
  /** Persamaan sudah selesai: seluruh kartu dan tanda sama menjadi hijau dengan centang. */
  selesai?: boolean;
  /** Pesan petunjuk adaptif, tampil tepat di bawah persamaan. */
  pesan: string;
  ikon: "check" | "target";
  /** Persamaan sudah tidak setara: pesan tampil sebagai peringatan merah. */
  peringatan?: boolean;
}) {
  const miring = seimbang ? 0 : kiriLebihBerat ? -3 : 3;
  const gaya = (sisi: "kiri" | "kanan") => ({
    transform: `rotate(${miring}deg) translateY(${
      seimbang ? 0 : (sisi === "kiri") === kiriLebihBerat ? 8 : -8
    }px)`,
    transition: "transform 520ms cubic-bezier(.2,.8,.2,1)",
  });


  const kartu = (sisi: "kiri" | "kanan") => {
    const linear = sisi === "kiri" ? current.kiri : current.kanan;
    const pil = pilih[sisi];
    const seluruh = pil === "semua";
    const label = sisi === "kiri" ? "Ruas kiri" : "Ruas kanan";
    return (
      <div className="min-w-0">
        <p
          className={`mb-5 text-xs font-semibold text-muted ${
            sisi === "kanan" ? "text-right" : ""
          }`}
        >
          {label}
        </p>
        <div
          role="button"
          tabIndex={0}
          aria-pressed={seluruh}
          aria-label={`${label}: ${formatSidePlain(linear)}`}
          onClick={() => onKetuk(sisi)}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onKetuk(sisi);
            }
          }}
          style={gaya(sisi)}
          className={`relative flex min-h-[84px] w-full cursor-pointer items-center justify-center rounded-2xl border-2 px-2 py-4 transition-colors outline-none focus-visible:ring-4 focus-visible:ring-brand/30 ${
            selesai
              ? "border-good bg-good-soft ring-4 ring-good/15"
              : seluruh
              ? "border-brand bg-[#effcf8] ring-4 ring-brand/15"
              : pil
                ? "border-dashed border-brand bg-white"
                : "border-line bg-white hover:border-brand/40"
          }`}
        >
          {pil && !selesai ? (
            <span className="absolute -top-2.5 left-3 rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {seluruh ? "Terpilih" : "Suku terpilih"}
            </span>
          ) : null}
          <span className="flex flex-wrap items-center justify-center gap-1.5">
            <IsiRuas
              linear={linear}
              pilihan={pil}
              pratinjau={pratinjau}
              onKetukSuku={(suku) => onKetukSuku(sisi, suku)}
            />
          </span>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div
        key={pesan}
        className={`animate-pop flex items-start gap-3 rounded-2xl border-2 p-3 transition-colors duration-300 ${
          peringatan ? "border-bad/40 bg-bad-soft" : "border-[#9fe3d2] bg-[#effcf8]"
        }`}
        role={peringatan ? "alert" : undefined}
      >
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-white ${
            peringatan ? "bg-bad" : "bg-brand"
          }`}
          aria-hidden="true"
        >
          <Icon name={peringatan ? "target" : ikon} size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-snug font-semibold text-ink">{pesan}</p>
        </div>
      </div>

      {children ? <div className="mt-3">{children}</div> : null}

      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2 sm:gap-3">
        {kartu("kiri")}
        <div className="flex flex-col items-center pt-7">
          <span
            role="img"
            className={`grid h-11 w-11 place-items-center rounded-full text-2xl font-black text-white shadow-sm transition-colors ${
              selesai ? "bg-good" : seimbang ? "bg-brand" : "bg-amber-500"
            }`}
            aria-label={seimbang ? "Kedua ruas setara" : "Kedua ruas tidak setara"}
          >
            {seimbang ? "=" : "≠"}
          </span>
          <span
            className="mt-1 h-0 w-0 border-x-[12px] border-b-[14px] border-x-transparent border-b-slate-300"
            aria-hidden="true"
          />
          <span className="h-1.5 w-16 rounded-full bg-slate-300" aria-hidden="true" />
          {selesai ? (
            <span
              className="mt-3 grid h-7 w-7 place-items-center rounded-full bg-good text-white shadow-sm"
              role="img"
              aria-label="Persamaan selesai"
            >
              <Icon name="check" size={15} />
            </span>
          ) : null}
        </div>
        {kartu("kanan")}
      </div>
    </div>
  );
}

export interface BalanceSimulatorProps {
  persamaanAwal: string;
  compact?: boolean;
  showHistory?: boolean;
  /** Menyembunyikan gambar timbangan; hanya persamaan dan panel operasi yang tampil. */
  tanpaTimbangan?: boolean;
  /** Menampilkan animasi petunjuk di panel operasi sampai pembaca mulai mencoba. */
  petunjuk?: boolean;
  onSolved?: (nilai: number) => void;
  onEquationChange?: (equation: Equation) => void;
  /** Konten tambahan yang tampil tepat di bawah kotak "Penyelesaian ditemukan". */
  setelahSelesai?: ReactNode;
  /** Riwayat langkah yang dipulihkan saat kembali ke langkah ini. */
  riwayatAwal?: Langkah[];
  /** Dipanggil setiap riwayat berubah, agar bisa disimpan oleh pemanggil. */
  onRiwayatChange?: (daftar: Langkah[]) => void;
}

export function BalanceSimulator({
  persamaanAwal,
  compact = false,
  showHistory = true,
  tanpaTimbangan = false,
  petunjuk = false,
  onSolved,
  onEquationChange,
  setelahSelesai,
  riwayatAwal,
  onRiwayatChange,
}: BalanceSimulatorProps) {
  const inputId = useId();

  const parsedInitial = useMemo(() => {
    try {
      return parseEquation(persamaanAwal);
    } catch {
      return null;
    }
  }, [persamaanAwal]);
  const initial = parsedInitial ?? FALLBACK;

  const [langkah, setLangkah] = useState<Langkah[]>(
    () => riwayatAwal ?? [{ equation: initial, aksi: "Persamaan awal" }],
  );
  const [pilih, setPilih] = useState<PilihRuas>({ kiri: "semua", kanan: "semua" });
  const target = targetDari(pilih);
  const [operasi, setOperasi] = useState<Operasi | null>(null);
  const [angka, setAngka] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [kursor, setKursor] = useState<{ x: number; y: number } | null>(null);
  const [sorot, setSorot] = useState<string | null>(null);
  const [peringatan, setPeringatan] = useState<string | null>(null);

  const current = langkah[langkah.length - 1]?.equation ?? initial;
  const sudahDicoba = langkah.length > 1;

  // Petunjuk: kursor bergerak ke ruas, angka, dan tombol operasi, lalu bagian itu disorot.
  // Berhenti begitu pembaca menerapkan operasi pertama.
  useEffect(() => {
    if (!petunjuk) return;
    if (sudahDicoba) {
      setKursor(null);
      setSorot(null);
      return;
    }
    const posisikan = (id: string) => {
      const panel = panelRef.current;
      const el = panel?.querySelector<HTMLElement>(`[data-petunjuk="${id}"]`);
      if (!panel || !el) return;
      const p = panel.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      setKursor({ x: r.left - p.left + r.width / 2, y: r.top - p.top + r.height / 2 });
      setSorot(id);
    };
    // Diulang terus sampai pembaca menerapkan operasi pertama. null = jeda sebelum putaran berikutnya.
    const urutan: (string | null)[] = ["ruas-both", "tombol-minus", "input", "terapkan", null];
    const JEDA = 1800;
    let idx = 0;
    const timer = window.setInterval(() => {
      const id = urutan[idx % urutan.length];
      idx += 1;
      if (id === null) {
        setKursor(null);
        setSorot(null);
      } else {
        posisikan(id);
      }
    }, JEDA);
    return () => window.clearInterval(timer);
  }, [petunjuk, sudahDicoba]);

  const memberiPetunjuk = petunjuk && !sudahDicoba;
  const sorotCls = (id: string) =>
    sorot === id ? "relative z-[5] ring-4 ring-amber-300 ring-offset-2" : "";

  const onSolvedRef = useRef(onSolved);
  const onEquationChangeRef = useRef(onEquationChange);
  useEffect(() => {
    onSolvedRef.current = onSolved;
    onEquationChangeRef.current = onEquationChange;
  }, [onSolved, onEquationChange]);

  // Penyelesaian hanya diakui bila persamaan masih setara dengan persamaan awal.
  const solved = equationsEkuivalen(initial, current) ? getSolved(current) : null;

  useEffect(() => {
    onEquationChangeRef.current?.(current);
  }, [current]);

  useEffect(() => {
    onRiwayatChange?.(langkah);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hanya saat riwayat berubah
  }, [langkah]);

  const lastSolvedRef = useRef<string | null>(null);
  useEffect(() => {
    const key = solved ? formatCompact(solved.frac) : null;
    if (key && lastSolvedRef.current !== key) {
      lastSolvedRef.current = key;
      onSolvedRef.current?.(solved?.value ?? 0);
    }
    if (!key) lastSolvedRef.current = null;
  }, [solved]);

  const xAwal = useMemo(() => {
    const penyebut = subF(initial.kiri.a, initial.kanan.a);
    if (penyebut.n === 0) return 0;
    return toNumberF(divF(subF(initial.kanan.b, initial.kiri.b), penyebut));
  }, [initial]);

  const seimbang = equationsEkuivalen(initial, current);

  const nilaiKiri =
    toNumberF(current.kiri.a) * xAwal + toNumberF(current.kiri.b);
  const nilaiKanan =
    toNumberF(current.kanan.a) * xAwal + toNumberF(current.kanan.b);
  const selisih = nilaiKiri - nilaiKanan;

  const kiriLebihBerat = !seimbang && selisih >= 0;

  const tilt = seimbang ? 0 : kiriLebihBerat ? 7 : -7;
  const beamAngle = -tilt;
  const rad = (beamAngle * Math.PI) / 180;
  const shiftUntuk = (x: number) => {
    const dx = x - 200;
    return {
      x: 200 + dx * Math.cos(rad) - x,
      y: 70 + dx * Math.sin(rad) - 70,
    };
  };
  const kiriShift = shiftUntuk(80);
  const kananShift = shiftUntuk(320);

  function terapkan() {
    if (!adaPilihan(pilih)) {
      setGalat("Ketuk ruas atau suku yang ingin kamu operasikan dulu.");
      return;
    }
    if (!operasi) {
      setGalat("Pilih operasinya dulu: tambah, kurang, kali, atau bagi.");
      return;
    }
    if (!angka.trim()) {
      setGalat("Masukkan angkanya dulu.");
      return;
    }
    const hasil = parseBilangan(normalisasiAngka(angka));
    if ("error" in hasil) {
      setGalat(hasil.error);
      return;
    }
    const bilangan = hasil.value;
    if ((operasi === "×" || operasi === "÷") && bilangan.n === 0) {
      setGalat("Tidak bisa mengali atau membagi dengan 0. Coba angka lain.");
      return;
    }
    setGalat(null);

    const berikut: Equation = {
      kiri: ubahSisi(current.kiri, pilih.kiri, operasi, bilangan),
      kanan: ubahSisi(current.kanan, pilih.kanan, operasi, bilangan),
    };

    // Peringatan lembut: x dianggap mendekati sendirian bila koefisien kiri makin dekat 1,
    // konstanta kiri makin dekat 0, dan ruas kanan tidak lagi memuat x.
    const jarakDariSelesai = (eq: Equation) =>
      Math.abs(toNumberF(eq.kiri.a) - 1) +
      Math.abs(toNumberF(eq.kiri.b)) +
      Math.abs(toNumberF(eq.kanan.a));
    setPeringatan(
      jarakDariSelesai(berikut) < jarakDariSelesai(current)
        ? null
        : "Langkah ini belum mendekatkan x agar sendirian. Coba operasi kebalikan dari angka yang masih menempel pada x.",
    );

    const aksi = `${describeOperasi(operasi, bilangan)} pada ${describePilihan(pilih, current)}`;
    setLangkah((daftar) => [
      ...daftar,
      {
        equation: berikut,
        aksi,
        sebelum: current,
        operasi,
        bilangan,
        target: target ?? "both",
        pilihan: pilih,
      },
    ]);
    setAngka("");
    setOperasi(null);
  }

  // Pratinjau operasi yang akan diterapkan, untuk ditampilkan di kartu ruas.
  const pratinjau = (() => {
    if (!operasi || !angka.trim() || !adaPilihan(pilih)) return null;
    const hasil = parseBilangan(normalisasiAngka(angka));
    if ("error" in hasil) return null;
    return { operasi, bilangan: hasil.value };
  })();

  function gantiTarget(id: Target) {
    setGalat(null);
    setPilih({ kiri: id !== "right" ? "semua" : null, kanan: id !== "left" ? "semua" : null });
  }

  /** Mengetuk kartu ruas: memilih seluruh ruas, atau melepasnya bila sudah terpilih. */
  function ketukRuas(sisi: "kiri" | "kanan") {
    setGalat(null);
    setPilih((lama) => {
      // Bila sudah ada suku yang dipilih sendiri, mengetuk ruas menambah ruas itu tanpa membatalkan suku yang lain.
      const adaSuku = lama.kiri === "x" || lama.kiri === "k" || lama.kanan === "x" || lama.kanan === "k";
      if (adaSuku) return { ...lama, [sisi]: "semua" };
      return { ...lama, [sisi]: lama[sisi] === "semua" ? null : "semua" };
    });
  }

  /** Mengetuk satu suku: hanya suku itu yang dioperasikan. Ketuk lagi untuk melepasnya. */
  function ketukSuku(sisi: "kiri" | "kanan", suku: "x" | "k") {
    setGalat(null);
    const linear = sisi === "kiri" ? current.kiri : current.kanan;
    setPilih((lama) => {
      const kini = lama[sisi];
      // Ruas yang hanya punya satu suku: diketuk sebagai satu bagian, dan ruas lain dibatalkan.
      if (sukuDari(linear).length === 1) {
        return { kiri: null, kanan: null, [sisi]: kini === "semua" ? null : "semua" };
      }
      // Suku khusus dipilih: pilihan di ruas lain dibatalkan.
      if (kini === suku) return { kiri: null, kanan: null, [sisi]: null };
      // Dua suku di ruas yang sama diketuk: keduanya terpilih.
      const nilai: Pilihan = kini === "x" || kini === "k" ? "semua" : suku;
      return { kiri: null, kanan: null, [sisi]: nilai };
    });
  }

  function urungkan() {
    if (langkah.length <= 1) return;
    setPeringatan(null);
    setGalat(null);
    setLangkah((daftar) => daftar.slice(0, -1));
  }


  // Pesan petunjuk yang mengikuti tindakan dan kondisi siswa, satu kalimat untuk setiap keadaan.
  const langkahAkhir = langkah[langkah.length - 1];
  const pilihAkhir = langkah.length > 1 ? langkahAkhir.pilihan : undefined;
  // Berlaku bila belum ada pilihan atau operasi baru sejak operasi terakhir diterapkan.
  const sejakOperasiTerakhir =
    operasi === null &&
    !angka.trim() &&
    pilihAkhir !== undefined &&
    pilihAkhir.kiri === pilih.kiri &&
    pilihAkhir.kanan === pilih.kanan;
  const duaRuasDiterapkan =
    sejakOperasiTerakhir && pilihAkhir !== undefined && pilihAkhir.kiri !== null && pilihAkhir.kanan !== null;
  // Hanya tampilkan peringatan "tidak lagi setara" bila persamaannya memang tidak setara.
  const satuRuasKiri =
    sejakOperasiTerakhir && pilihAkhir !== undefined && pilihAkhir.kiri !== null && !duaRuasDiterapkan && !seimbang;
  const satuRuasKanan =
    sejakOperasiTerakhir && pilihAkhir !== undefined && pilihAkhir.kanan !== null && !duaRuasDiterapkan && !seimbang;

  const pesanPetunjuk = solved
    ? "Hebat! Kamu berhasil menemukan nilai x dengan menjaga keseimbangan kedua ruas."
    : duaRuasDiterapkan
      ? "Bagus! Kedua ruas sudah mendapatkan operasi yang sama. Sekarang sederhanakan hasilnya!"
      : satuRuasKiri
        ? `Persamaan tidak lagi setara: ${kiriLebihBerat ? "ruas kiri" : "ruas kanan"} lebih berat. Lakukan operasi yang sama pada ruas kanan!`
        : satuRuasKanan
          ? `Persamaan tidak lagi setara: ${kiriLebihBerat ? "ruas kiri" : "ruas kanan"} lebih berat. Lakukan operasi yang sama pada ruas kiri!`
          : !adaPilihan(pilih)
            ? "Yuk, pilih ruas yang ingin kamu beri operasi!"
            : pilih.kanan === null
              ? "Kamu baru memilih ruas kiri. Pilih juga ruas kanan agar persamaan tetap seimbang!"
              : pilih.kiri === null
                ? "Kamu baru memilih ruas kanan. Pilih juga ruas kiri agar persamaan tetap seimbang!"
                : !operasi
                  ? "Bagus! Sekarang pilih operasi yang sama untuk kedua ruas."
                  : !angka.trim()
                    ? "Masukkan angka yang akan digunakan untuk mengoperasikan kedua ruas!"
                    : pratinjau
                      ? `Kamu akan ${kalimatPratinjau(
                          pratinjau.operasi,
                          formatAngka(pratinjau.bilangan),
                          describePilihan(pilih, current),
                        )}.`
                      : "Pilih operasi dan masukkan angkanya untuk melanjutkan.";
  const pesanIkon: "check" | "target" = solved || duaRuasDiterapkan ? "check" : "target";

  if (!parsedInitial) {
    return (
      <div className="rounded-2xl border border-bad/30 bg-bad-soft p-4 text-sm text-bad">
        Persamaan awal belum bisa dibaca. Periksa kembali penulisannya.
      </div>
    );
  }

  const statusLabel = solved
    ? "Selesai"
    : seimbang
      ? "Seimbang"
      : "Miring";

  const statusClass = solved
    ? "bg-brand-soft text-brand-dark"
    : seimbang
      ? "bg-good-soft text-good"
      : "bg-accent-soft text-accent";

  const ariaLabel = `Timbangan digital ${statusLabel.toLowerCase()}. Ruas kiri ${formatSidePlain(
    current.kiri,
  )}. Ruas kanan ${formatSidePlain(current.kanan)}.`;

  return (
    <div ref={rootRef} className="space-y-4">
      {tanpaTimbangan ? null : (
      <div className="rounded-2xl border border-line bg-white p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          {tanpaTimbangan ? null : (
          <p className="text-xs font-extrabold tracking-wide text-brand uppercase">
            Persamaan saat ini
          </p>
          )}
          {tanpaTimbangan ? null : (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ${statusClass}`}
          >
            <Icon
              name={solved ? "trophy" : seimbang ? "check" : "scale"}
              size={14}
            />
            {statusLabel}
          </span>
          )}
        </div>

        {tanpaTimbangan ? null : (
        <div className="text-center">
          <MathText
            text={`$${formatEquation(current)}$`}
            className="text-xl font-extrabold text-ink sm:text-2xl"
          />
        </div>
        )}

        {tanpaTimbangan ? null : (
        <svg
          viewBox="0 0 400 240"
          className="mx-auto mt-1 block w-full max-w-[480px]"
          role="img"
          aria-label={ariaLabel}
        >
          <title>{ariaLabel}</title>
          <rect x="150" y="228" width="100" height="10" rx="5" fill="#cbd5e1" />
          <rect x="194" y="82" width="12" height="148" rx="6" fill="#94a3b8" />
          <path d="M200 56 L187 84 L213 84 Z" fill="#475569" />
          <circle cx="200" cy="70" r="7" fill="#0f766e" />

          <g
            style={{
              transform: `rotate(${beamAngle}deg)`,
              transformOrigin: "200px 70px",
              transformBox: "view-box",
              transition: "transform 620ms cubic-bezier(.2,.8,.2,1)",
            }}
          >
            <rect x="80" y="66" width="240" height="8" rx="4" fill="#0f766e" />
            <circle cx="80" cy="70" r="5" fill="#115e59" />
            <circle cx="320" cy="70" r="5" fill="#115e59" />
          </g>

          <Pan centerX={80} shift={kiriShift} linear={current.kiri} />
          <Pan centerX={320} shift={kananShift} linear={current.kanan} />
        </svg>
        )}

        {tanpaTimbangan && !solved ? null : (
        <p
          className={`mt-3 text-center text-sm font-semibold ${
            seimbang ? "text-good" : "text-accent"
          }`}
          aria-live="polite"
        >
          {solved ? (
            <MathText
              text={`Penyelesaiannya $x = ${formatCompact(solved.frac)}$.`}
            />
          ) : seimbang ? (
            "Kedua ruas setara."
          ) : kiriLebihBerat ? (
            "Ruas kiri lebih berat. Persamaan tidak lagi setara."
          ) : (
            "Ruas kanan lebih berat. Persamaan tidak lagi setara."
          )}
        </p>
        )}

      </div>
      )}

      <div
        ref={panelRef}
        className={`relative rounded-2xl border border-line bg-white p-4 transition-transform duration-700 ${
          memberiPetunjuk ? "scale-[1.02] shadow-lg" : ""
        }`}
      >
        {kursor && memberiPetunjuk ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute z-10 h-7 w-7 drop-shadow-md"
            style={{
              left: kursor.x,
              top: kursor.y,
              transform: "translate(-4px, -2px)",
              transition: "left 600ms ease, top 600ms ease",
            }}
          >
            <path
              d="M4 2 L4 19 L9 14.5 L12 21 L14.8 19.8 L11.8 13.5 L18 13.5 Z"
              fill="#f59e0b"
              stroke="#1f2937"
              strokeWidth="1.5"
            />
          </svg>
        ) : null}


        <PanelRuas
          selesai={Boolean(solved)}
          pesan={pesanPetunjuk}
          ikon={pesanIkon}
          peringatan={satuRuasKiri || satuRuasKanan}
          current={current}
          pilih={pilih}
          target={target}
          seimbang={seimbang}
          kiriLebihBerat={kiriLebihBerat}
          pratinjau={pratinjau}
          onKetuk={ketukRuas}
          onKetukSuku={ketukSuku}
          onPilih={setPilih}
        >
        {showHistory && (langkah.length > 1 || tanpaTimbangan) ? (
          <div className="mb-4 rounded-xl border border-line bg-[#fffdf6] px-3 py-3">
            {tanpaTimbangan ? null : (
            <p className="mb-2 text-xs font-extrabold tracking-wide text-muted uppercase">
              Penulisan langkah
            </p>
            )}
            {tanpaTimbangan ? (
              <div className="grid grid-cols-[auto_auto_auto] items-center justify-center gap-x-2 gap-y-2">
                {langkah.map((item, index) => (
                  <Fragment key={`${index}-${item.aksi}-${formatEquation(item.equation)}`}>
                    {index === 0 ? null : (
                      <BarisPersamaan teks={tulisLangkah(item)} />
                    )}
                    <BarisPersamaan teks={formatEquation(item.equation)} tebal />
                  </Fragment>
                ))}
              </div>
            ) : (
            <ol className="space-y-3">
              {langkah.map((item, index) => (
                <li
                  key={`${index}-${item.aksi}-${formatEquation(item.equation)}`}
                  className="border-l-2 border-brand/30 pl-3"
                >
                  {tanpaTimbangan ? (
                    index === 0 ? null : (
                      <div className="mt-1">
                        <MathText
                          text={`$${tulisLangkah(item)}$`}
                          className="text-sm text-ink"
                        />
                      </div>
                    )
                  ) : index === 0 ? (
                    <p className="text-xs font-bold text-muted">Persamaan awal</p>
                  ) : (
                    <>
                      <p className="text-xs font-bold text-muted">
                        {index}. {item.aksi}
                      </p>
                      <div className="mt-1">
                        <MathText
                          text={`$${tulisLangkah(item)}$`}
                          className="text-sm text-ink"
                        />
                      </div>
                    </>
                  )}
                  <div className="mt-1">
                    <MathText
                      text={`$${formatEquation(item.equation)}$`}
                      className="text-base font-bold text-ink"
                    />
                  </div>
                </li>
              ))}
            </ol>
            )}
          </div>
        ) : null}

          {solved ? (
            <div className="animate-pop mb-4 rounded-2xl border border-good/30 bg-good-soft p-4">
              <div className="flex items-center gap-2 text-good">
                <Icon name="trophy" size={22} />
                <p className="font-extrabold">
                  Penyelesaian ditemukan: x = {formatCompact(solved.frac)}
                </p>
              </div>
            </div>
          ) : null}

          {solved && setelahSelesai ? setelahSelesai : null}
        </PanelRuas>

        <div className="mt-4 rounded-2xl border-2 border-brand/25 bg-[#fbfffd] p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-muted">Target:</span>
            {TARGET.map((item) => {
              const aktif = target === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={aktif}
                  data-petunjuk={`ruas-${item.id}`}
                  onClick={() => gantiTarget(item.id)}
                  className={`min-h-9 rounded-full border-2 px-3 text-xs font-semibold transition-colors ${
                    aktif
                      ? item.id === "both"
                        ? "border-brand bg-brand text-white"
                        : "border-amber-500 bg-amber-400 text-[#4a2a00]"
                      : "border-line bg-white text-slate-600 hover:border-brand/40"
                  } ${sorotCls(`ruas-${item.id}`)}`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="mt-3 border-t border-line pt-3">
            <div className="grid gap-3 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-start">
            <div>
            <p className="mb-2 text-xs font-semibold text-muted">
              1. Pilih operasi
            </p>
            <div className="grid grid-cols-4 gap-2">
              {OPERASI.map((item) => {
                const aktif = operasi === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={item.label}
                    aria-pressed={aktif}
                    data-petunjuk={item.id === "-" ? "tombol-minus" : undefined}
                    onClick={() => {
                      setGalat(null);
                      setOperasi(item.id);
                    }}
                    className={`flex min-h-14 flex-col items-center justify-center rounded-xl border-2 transition-colors ${
                      aktif
                        ? "border-brand bg-brand text-white shadow-[0_3px_0_#0d4f4b]"
                        : "border-line bg-white text-ink hover:border-brand/40"
                    } ${item.id === "-" ? sorotCls("tombol-minus") : ""}`}
                  >
                    <span className="text-xl leading-none font-black">{item.simbol}</span>
                    <span className="mt-1 text-[11px] font-semibold">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
            </div>

            <div>
            <label htmlFor={inputId} className="mb-2 block text-xs font-semibold text-muted">
              2. Masukkan angka
            </label>
            <div className="flex gap-2">
              <input
                id={inputId}
                data-petunjuk="input"
                className={`input min-w-0 flex-1 ${sorotCls("input")}`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="Contoh: 50"
                value={angka}
                onChange={(event) => {
                  setGalat(null);
                  setAngka(event.target.value);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") terapkan();
                }}
                aria-label="Bilangan"
              />
              <Button
                onClick={terapkan}
                data-petunjuk="terapkan"
                className={`shrink-0 rounded-xl ${sorotCls("terapkan")}`}
              >
                Terapkan
                <Icon name="arrow-right" size={16} />
              </Button>
            </div>
            </div>
            </div>

            {galat ? (
              <p role="alert" className="mt-2 text-sm font-semibold text-bad">
                {galat}
              </p>
            ) : null}
          </div>
        </div>

        {peringatan && !solved ? (
          <p
            role="status"
            className="mt-3 rounded-xl border border-accent/40 bg-accent-soft px-3 py-2 text-sm font-semibold text-accent"
          >
            {peringatan}
          </p>
        ) : null}

        <div className="mt-4">
          <Button
            variant="secondary"
            onClick={urungkan}
            disabled={langkah.length <= 1}
            className="w-full sm:w-auto"
          >
            <Icon name="undo" size={18} />
            Urungkan
          </Button>
        </div>

      </div>

    </div>
  );
}
