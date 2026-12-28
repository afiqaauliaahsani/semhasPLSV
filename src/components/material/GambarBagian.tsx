import { useId } from "react";
import type { GambarBagianJenis } from "../../content/types";
import { MathText } from "../math/MathText";
import { assetUrl } from "../../lib/format";

const BIRU = "#5bb8f5";
const BIRU_TUA = "#1e3a8a";
const EMAS = "#f5b92e";
const EMAS_TUA = "#8a5a00";

const PERMEN_WARNA = [
  { isi: "#ff6b8a", tepi: "#b42344" },
  { isi: "#ffb830", tepi: "#9a5b00" },
  { isi: "#8ed13a", tepi: "#3d7a0c" },
  { isi: "#a46bf0", tepi: "#4c2b8a" },
  { isi: "#4fb6ff", tepi: "#1f5a94" },
];

/** Ilustrasi di atas setiap bagian materi topik 1, digambar langsung sebagai SVG. */
/** Tinggi kanvas disesuaikan dengan isi tiap ilustrasi supaya bingkainya tidak kosong. */
const VIEWBOX: Record<GambarBagianJenis, string> = {
  variabel: "0 0 480 240",
  konstanta: "0 0 480 250",
  koefisien: "0 0 480 200",
  suku: "0 0 480 200",
  timbangan: "0 0 480 240",
};

export function GambarBagian({ jenis, judul }: { jenis: GambarBagianJenis; judul: string }) {
  return (
    <figure className="mb-4 rounded-2xl border-2 border-dashed border-[var(--reader-accent)]/40 bg-white/80 px-3 py-3">
      <svg viewBox={VIEWBOX[jenis]} className="mx-auto h-auto w-full max-w-lg text-ink" role="img" aria-label={`Ilustrasi ${judul}`}>
        {jenis === "variabel" ? <Variabel /> : null}
        {jenis === "konstanta" ? <Konstanta /> : null}
        {jenis === "koefisien" ? <Koefisien /> : null}
        {jenis === "suku" ? <Suku /> : null}
        {jenis === "timbangan" ? <Timbangan /> : null}
      </svg>
    </figure>
  );
}

/** Kartu 3x + 5 di tengah penjelasan konstanta: 3x dan 5 diberi keterangan masing-masing. */
export function KartuKonstanta() {
  return (
    <div className="rounded-2xl border border-line bg-white px-4 py-4 text-ink">
      <p className="text-center text-2xl font-black">
        <span className="text-blue-600">3x</span> + <span className="text-amber-600">5</span>
      </p>
      <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm font-extrabold">
        <span className="text-blue-600">3x = Permen dalam kantong</span>
        <span className="text-amber-600">5 = Permen tambahan</span>
      </div>
    </div>
  );
}

/** Permen bungkus berwarna dengan ujung terpilin. Pusatnya di (x, y), diputar sebesar rot derajat. */
function Permen({ x, y, rot = 0, warna, id }: { x: number; y: number; rot?: number; warna: (typeof PERMEN_WARNA)[number]; id: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <ellipse cx={0} cy={18} rx={30} ry={6} fill="#0f172a" opacity={0.12} />
      <path d="M-22 -2 L-40 -12 Q-44 0 -40 12 L-22 2 Z" fill={warna.isi} stroke={warna.tepi} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M22 -2 L40 -12 Q44 0 40 12 L22 2 Z" fill={warna.isi} stroke={warna.tepi} strokeWidth={2.5} strokeLinejoin="round" />
      <clipPath id={id}>
        <ellipse cx={0} cy={0} rx={24} ry={14} />
      </clipPath>
      <ellipse cx={0} cy={0} rx={24} ry={14} fill={warna.isi} stroke={warna.tepi} strokeWidth={2.5} />
      <g clipPath={`url(#${id})`} opacity={0.5}>
        <path d="M-14 -16 L-6 16 M-4 -16 L4 16 M6 -16 L14 16" stroke="#ffffff" strokeWidth={5} />
      </g>
      <ellipse cx={-8} cy={-6} rx={6} ry={3} fill="#ffffff" opacity={0.6} />
    </g>
  );
}

const GAMBAR_KANTONG = assetUrl("media/topik-1/kantong-permen.png");

/** Foto kantong permen dengan lingkaran berlabel di atasnya. cx = pusat horizontal, y = batas atas gambar. */
function KantongGambar({ cx, y, lebar, label }: { cx: number; y: number; lebar: number; label: string }) {
  const tinggi = (lebar * 430) / 420;
  const labelY = y + tinggi * 0.62;
  const jari = lebar * 0.145;
  return (
    <g>
      <image href={GAMBAR_KANTONG} x={cx - lebar / 2} y={y} width={lebar} height={tinggi} preserveAspectRatio="xMidYMid meet" />
      <circle cx={cx} cy={labelY} r={jari} fill="#ffffff" stroke={BIRU_TUA} strokeWidth={2.5} />
      <text x={cx} y={labelY + jari * 0.5} textAnchor="middle" fontSize={lebar * 0.19} fontWeight={900} fill={BIRU_TUA} fontFamily="sans-serif">
        {label}
      </text>
    </g>
  );
}

function Variabel() {
  return (
    <g>
      <KantongGambar cx={75} y={16} lebar={140} label="x" />
      <Teks x={157} y={92} teks="+" />
      <KantongGambar cx={240} y={16} lebar={140} label="x" />
      <Teks x={322} y={92} teks="+" />
      <KantongGambar cx={405} y={16} lebar={140} label="x" />
      {["Kantong 1", "Kantong 2", "Kantong 3"].map((teks, i) => (
        <text key={teks} x={80 + i * 160} y={216} textAnchor="middle" fontSize={18} fontWeight={900} fill="currentColor">
          {teks}
        </text>
      ))}
    </g>
  );
}

function Konstanta() {
  const id = useId().replace(/:/g, "");
  return (
    <g>
      <KantongGambar cx={66} y={56} lebar={92} label="x" />
      <KantongGambar cx={164} y={56} lebar={92} label="x" />
      <KantongGambar cx={262} y={56} lebar={92} label="x" />
      <Teks x={332} y={110} teks="+" />
      {[0, 1, 2, 3, 4].map((i) => {
        const posisi = [
          [350, 40],
          [420, 90],
          [360, 150],
          [425, 185],
          [330, 205],
        ][i];
        return <Permen key={i} x={posisi[0]} y={posisi[1]} rot={[-18, 14, 6, -10, 20][i]} warna={PERMEN_WARNA[i]} id={`${id}-p${i}`} />;
      })}
      <text x={170} y={243} textAnchor="middle" fontSize={20} fontWeight={900} fill="currentColor">
        3x = permen dalam kantong
      </text>
    </g>
  );
}

/** Kartu pemisahan suku: 3x dan 5 ditampilkan sebagai dua kotak dengan tanda + di antaranya. */
export function KartuSuku() {
  return (
    <div className="rounded-2xl border border-line bg-white px-4 py-4 text-ink">
      <p className="text-sm font-black">Perhatikan pemisahan suku berikut!</p>
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="rounded-xl bg-blue-100 px-3 py-4 text-center">
          <p className="text-2xl font-black text-blue-600">3x</p>
          <p className="mt-1 text-xs font-extrabold text-blue-600">Suku pertama</p>
        </div>
        <p className="text-xl font-black">+</p>
        <div className="rounded-xl bg-amber-100 px-3 py-4 text-center">
          <p className="text-2xl font-black text-amber-700">5</p>
          <p className="mt-1 text-xs font-extrabold text-amber-700">Suku kedua</p>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-ink/70">Tanda + memisahkan kedua suku tersebut.</p>
    </div>
  );
}

/** Kartu tiga suku 4x + 3y − 5 dalam satu baris horizontal, dengan keterangan di bawah tiap suku. */
export function KartuTigaSuku() {
  const suku = [
    { teks: "4x", label: "Suku pertama", warna: "text-blue-600", latar: "bg-blue-100" },
    { teks: "+", label: "", warna: "text-ink", latar: "" },
    { teks: "3y", label: "Suku kedua", warna: "text-amber-700", latar: "bg-amber-100" },
    { teks: "+", label: "", warna: "text-ink", latar: "" },
    { teks: "−5", label: "Suku ketiga", warna: "text-rose-600", latar: "bg-rose-100" },
  ];
  return (
    <div className="rounded-2xl border border-line bg-white px-4 py-4 text-ink">
      <div className="flex flex-wrap items-stretch justify-center gap-2">
        {suku.map((item, i) =>
          item.label ? (
            <div key={i} className={`flex min-w-[6rem] flex-col items-center justify-center rounded-xl px-3 py-3 text-center ${item.latar}`}>
              <p className={`text-2xl font-black ${item.warna}`}>{item.teks}</p>
              <p className="mt-1 text-xs font-extrabold text-ink/80">{item.label}</p>
            </div>
          ) : (
            <div key={i} className="flex items-center px-1 text-2xl font-black text-ink">
              {item.teks}
            </div>
          ),
        )}
      </div>
      <p className="mt-3 text-center text-xs text-ink/70">Tanda + dan − memisahkan ketiga suku.</p>
    </div>
  );
}

/** Kartu ruas kiri dan ruas kanan pada persamaan, dengan baris persamaan di bawahnya. */
export function KartuRuas({ kiri, kanan }: { kiri: string; kanan: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 text-ink">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-blue-100 px-3 py-4 text-center">
          <p className="text-xl font-black text-ink">
            <MathText text={`$${kiri}$`} />
          </p>
          <p className="mt-2 text-sm font-extrabold text-blue-700">Ruas Kiri</p>
        </div>
        <div className="rounded-xl bg-green-100 px-3 py-4 text-center">
          <p className="text-xl font-black text-ink">
            <MathText text={`$${kanan}$`} />
          </p>
          <p className="mt-2 text-sm font-extrabold text-green-700">Ruas Kanan</p>
        </div>
      </div>
      <p className="mt-3 text-center text-lg font-black text-ink">
        <MathText text={`$${kiri}\\quad=\\quad${kanan}$`} />
      </p>
    </div>
  );
}

const CONTOH_PLSV = [
  { persamaan: "x+4=10", plsv: true, alasan: "Memiliki tanda sama dengan, satu variabel, dan pangkat variabel satu." },
  { persamaan: "x^2+3=12", plsv: false, alasan: "Bukan PLSV karena variabelnya berpangkat dua." },
  { persamaan: "x+y=10", plsv: false, alasan: "Bukan PLSV karena memiliki dua variabel, yaitu $x$ dan $y$." },
  { persamaan: "3x+5", plsv: false, alasan: "Bukan PLSV karena belum memiliki tanda sama dengan, sehingga masih berupa bentuk aljabar." },
];

/** Empat contoh PLSV dan bukan PLSV, masing-masing diberi label Termasuk atau Bukan. */
export function KartuContohPLSV() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {CONTOH_PLSV.map((contoh) => (
        <div
          key={contoh.persamaan}
          className={`rounded-2xl border-2 bg-white p-4 text-ink ${
            contoh.plsv ? "border-good/60" : "border-bad/40"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold tracking-wide text-muted uppercase">
              {contoh.plsv ? "Contoh PLSV" : "Contoh bukan PLSV"}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                contoh.plsv ? "bg-good-soft text-good" : "bg-bad-soft text-bad"
              }`}
            >
              {contoh.plsv ? "Termasuk PLSV" : "Bukan PLSV"}
            </span>
          </div>
          <p className="mt-2 text-center text-xl font-black">
            <MathText text={`$${contoh.persamaan}$`} />
          </p>
          <p className="mt-2 text-xs leading-relaxed font-semibold text-ink/80">
            <MathText text={contoh.alasan} />
          </p>
        </div>
      ))}
    </div>
  );
}

/** Kartu 3x di tengah penjelasan koefisien: angka 3 dan huruf x diberi keterangan masing-masing. */
export function KartuKoefisien() {
  return (
    <div className="rounded-2xl border border-line bg-white px-4 py-4 text-ink">
      <p className="text-center text-2xl font-black">
        <span className="text-amber-600">3</span>
        <span className="text-blue-600">x</span>
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-x-10 gap-y-3 text-center">
        <div>
          <p className="text-xl font-black text-amber-600">3</p>
          <p className="text-sm font-extrabold">Koefisien</p>
          <p className="text-xs text-ink/70">Bilangan pengali</p>
        </div>
        <div>
          <p className="text-xl font-black text-blue-600">x</p>
          <p className="text-sm font-extrabold">Variabel</p>
          <p className="text-xs text-ink/70">Huruf pengganti bilangan</p>
        </div>
      </div>
    </div>
  );
}

function Koefisien() {
  return (
    <g>
      <KantongGambar cx={90} y={16} lebar={112} label="x" />
      <KantongGambar cx={240} y={16} lebar={112} label="x" />
      <KantongGambar cx={390} y={16} lebar={112} label="x" />
      <Teks x={165} y={80} teks="+" />
      <Teks x={315} y={80} teks="+" />
    </g>
  );
}

function Suku() {
  const id = useId().replace(/:/g, "");
  return (
    <g>
      <rect x={60} y={24} width={150} height={130} rx={20} fill="#e0f2fe" stroke={BIRU_TUA} strokeWidth={3} strokeDasharray="7 6" />
      <rect x={270} y={24} width={150} height={130} rx={20} fill="#fef3c7" stroke={EMAS_TUA} strokeWidth={3} strokeDasharray="7 6" />
      <KantongGambar cx={135} y={40} lebar={110} label="x" />
      <Permen x={345} y={92} warna={PERMEN_WARNA[0]} id={`${id}-s`} />
      <Teks x={240} y={96} teks="+" />
      <text x={135} y={190} textAnchor="middle" fontSize={20} fontWeight={900} fill="currentColor">
        suku 1: 3x
      </text>
      <text x={345} y={190} textAnchor="middle" fontSize={20} fontWeight={900} fill="currentColor">
        suku 2: 5
      </text>
    </g>
  );
}

/** Timbangan seimbang dengan dua apel di atas piringan yang sama tinggi. */
function Timbangan() {
  return (
    <g>
      <rect x={210} y={196} width={60} height={14} rx={3} fill="#9a3412" />
      <rect x={180} y={206} width={120} height={20} rx={4} fill="#b45309" />
      <rect x={233} y={76} width={14} height={120} fill="#c2410c" />
      <rect x={90} y={64} width={300} height={10} rx={5} fill="#f59e0b" stroke="#b45309" strokeWidth={2} />
      <circle cx={240} cy={60} r={9} fill="#fde68a" stroke="#b45309" strokeWidth={2} />
      <line x1={100} y1={69} x2={70} y2={130} stroke="#b45309" strokeWidth={3} />
      <line x1={100} y1={69} x2={130} y2={130} stroke="#b45309" strokeWidth={3} />
      <line x1={380} y1={69} x2={350} y2={130} stroke="#b45309" strokeWidth={3} />
      <line x1={380} y1={69} x2={410} y2={130} stroke="#b45309" strokeWidth={3} />
      <path d="M40 130 L160 130 Q150 158 100 158 Q50 158 40 130 Z" fill="#f59e0b" stroke="#b45309" strokeWidth={2.5} />
      <path d="M320 130 L440 130 Q430 158 380 158 Q330 158 320 130 Z" fill="#f59e0b" stroke="#b45309" strokeWidth={2.5} />
      <circle cx={100} cy={112} r={20} fill="#e11d48" stroke="#9f1239" strokeWidth={2} />
      <path d="M100 92 Q104 80 112 78" fill="none" stroke="#15803d" strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={112} cy={84} rx={8} ry={4} fill="#22c55e" />
      <circle cx={380} cy={112} r={20} fill="#e11d48" stroke="#9f1239" strokeWidth={2} />
      <path d="M380 92 Q384 80 392 78" fill="none" stroke="#15803d" strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={392} cy={84} rx={8} ry={4} fill="#22c55e" />
    </g>
  );
}

function Teks({ x, y, teks }: { x: number; y: number; teks: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={48} fontWeight={900} fill="currentColor">
      {teks}
    </text>
  );
}
