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

export interface Langkah {
  equation: Equation;
  aksi: string;
  sebelum?: Equation;
  operasi?: Operasi;
  bilangan?: Frac;
  target?: Target;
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
  { id: "left", label: "Kiri" },
  { id: "right", label: "Kanan" },
  { id: "both", label: "Keduanya" },
];

const NILAI_KOSONG: Record<Operasi, string> = {
  "+": "",
  "-": "",
  "×": "",
  "÷": "",
};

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
  const [target, setTarget] = useState<Target>("both");
  const [nilai, setNilai] = useState<Record<Operasi, string>>(NILAI_KOSONG);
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
    const urutan: (string | null)[] = ["ruas-both", "input-minus", "tombol-minus", null];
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

  const solved = getSolved(current);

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

  function terapkan(operasi: Operasi, teks: string) {
    const hasil = parseBilangan(teks);
    if ("error" in hasil) return;
    const bilangan = hasil.value;
    if ((operasi === "×" || operasi === "÷") && bilangan.n === 0) return;

    const ubah = (sisi: Linear): Linear => {
      if (operasi === "+") return addL(sisi, lin(F0, bilangan));
      if (operasi === "-") return subL(sisi, lin(F0, bilangan));
      if (operasi === "×") return mulL(sisi, bilangan);
      return divL(sisi, bilangan);
    };

    const berikut: Equation = {
      kiri: target === "right" ? current.kiri : ubah(current.kiri),
      kanan: target === "left" ? current.kanan : ubah(current.kanan),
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

    const aksi = `${describeOperasi(operasi, bilangan)} pada ${describeTarget(
      target,
    )}`;
    setLangkah((daftar) => [
      ...daftar,
      {
        equation: berikut,
        aksi,
        sebelum: current,
        operasi,
        bilangan,
        target,
      },
    ]);
    setNilai((daftar) => ({ ...daftar, [operasi]: "" }));
    rootRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }

  function urungkan() {
    if (langkah.length <= 1) return;
    setPeringatan(null);
    setLangkah((daftar) => daftar.slice(0, -1));
  }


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

        {showHistory && (langkah.length > 1 || tanpaTimbangan) ? (
          <div className="mt-4 rounded-xl border border-line bg-[#fffdf6] px-3 py-3">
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
      </div>

      {solved ? (
        <div className="animate-pop rounded-2xl border border-good/30 bg-good-soft p-4">
          <div className="flex items-center gap-2 text-good">
            <Icon name="trophy" size={22} />
            <p className="font-extrabold">
              Penyelesaian ditemukan: x = {formatCompact(solved.frac)}
            </p>
          </div>
        </div>
      ) : null}

      {solved && setelahSelesai ? setelahSelesai : null}

      <div
        ref={panelRef}
        className={`relative rounded-2xl border border-line bg-white p-4 transition-transform duration-700 ${
          memberiPetunjuk ? "scale-[1.02] shadow-lg" : ""
        }`}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-ink">Panel operasi</h3>
        </div>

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

        <fieldset>
          <legend className="mb-2 text-sm font-bold text-ink">Pilih ruas</legend>
          <div className="grid grid-cols-3 gap-2">
            {TARGET.map((item) => {
              const aktif = target === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={aktif}
                  data-petunjuk={`ruas-${item.id}`}
                  onClick={() => setTarget(item.id)}
                  className={`min-h-11 rounded-xl border-2 px-2 text-sm font-extrabold transition-colors ${
                    aktif
                      ? "border-brand bg-brand-soft text-brand-dark"
                      : "border-line bg-white text-muted hover:border-brand/40"
                  } ${sorotCls(`ruas-${item.id}`)}`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-4 space-y-2">
          {OPERASI.map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <button
                type="button"
                aria-label={item.label}
                data-petunjuk={item.id === "-" ? "tombol-minus" : undefined}
                onClick={() => terapkan(item.id, nilai[item.id])}
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-brand bg-brand text-xl font-black text-white shadow-[0_3px_0_#0d4f4b] active:translate-y-0.5 active:shadow-none ${
                  item.id === "-" ? sorotCls("tombol-minus") : ""
                }`}
              >
                {item.simbol}
              </button>
              <input
                id={`${inputId}-${item.id}`}
                data-petunjuk={item.id === "-" ? "input-minus" : undefined}
                className={`input ${item.id === "-" ? sorotCls("input-minus") : ""}`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="masukkan nilai"
                value={nilai[item.id]}
                onChange={(event) =>
                  setNilai((daftar) => ({ ...daftar, [item.id]: event.target.value }))
                }
                aria-label={`Bilangan untuk ${item.label.toLowerCase()}`}
              />
            </div>
          ))}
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
