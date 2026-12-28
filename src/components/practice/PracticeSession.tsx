import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { MathText } from "../math/MathText";
import { Button } from "../ui/Button";
import { Feedback } from "../ui/Feedback";
import { Icon, type IconName } from "../ui/Icon";
import { konteksList } from "../../content";
import type {
  HasilCek,
  LangkahLatihan,
  SoalLatihan,
} from "../../content/types";
import {
  cekAngka,
  cekEkspresi,
  cekKesimpulan,
  cekModel,
  cekVariabel,
} from "../../lib/answerCheck";
import { formatNilai, formatNumber, formatRupiah } from "../../lib/format";
import {
  BalanceSimulator,
  type Langkah as LangkahSimulator,
} from "../balance/BalanceSimulator";
import { konteksVars } from "./konteksStyle";

export interface RingkasanLatihan {
  variabel: string;
  model: string;
  x: string;
  kesimpulan: string;
}

const JAWABAN_KOSONG: RingkasanLatihan = {
  variabel: "",
  model: "",
  x: "",
  kesimpulan: "",
};

interface LangkahInfo {
  id: LangkahLatihan;
  label: string;
  judul: string;
  cue: string;
  placeholder: string;
  catatan?: string;
  ikon: IconName;
}

const LANGKAH: LangkahInfo[] = [
  {
    id: "variabel",
    label: "Pahami",
    judul: "Memahami Permasalahan",
    cue: "Baca kembali cerita, kemudian jawab pertanyaan berikut.",
    placeholder: "Contoh: x = harga satu barang",
    ikon: "target",
  },
  {
    id: "model",
    label: "Model",
    judul: "Menyusun Model Matematika",
    cue: "Misalkan x, lalu rangkai cerita menjadi satu persamaan.",
    placeholder: "Contoh: 3x + 300 = 1950",
    ikon: "practice",
  },
  {
    id: "selesaikan",
    label: "Selesaikan",
    judul: "Menyelesaikan Persamaan",
    cue: "Ingat, kita sedang mencari nilai x.",
    placeholder: "Contoh: 550",
    ikon: "scale",
  },
  {
    id: "kesimpulan",
    label: "Simpulan",
    judul: "Menginterpretasikan dan Memeriksa Hasil",
    cue: "Periksa jawabanmu, lalu tulis kesimpulan lengkap dengan satuan.",
    placeholder: "Contoh: Jadi, panjang satu putaran 550 meter.",
    ikon: "check",
  },
];

interface LangkahSelesai {
  id: LangkahLatihan;
  label: string;
  jawaban: string;
}

interface UmpanBalik {
  tone: "correct" | "wrong" | "info";
  title: string;
  isi: string;
  /** Langkah penyelesaian yang ditampilkan setelah jawaban benar. */
  penjelasan?: string[];
  /** Kalimat penutup di bawah daftar penjelasan. */
  penutup?: string;
}

/** Keadaan satu langkah, disimpan saat pindah agar jawaban tidak hilang. */
interface ArsipLangkah {
  nilaiSub: Record<string, string>;
  lulusSub: Record<string, boolean>;
  pesanSub: Record<string, string>;
  benar: boolean;
  feedback: UmpanBalik | null;
  tandaiPertanyaan: boolean;
  riwayatSim?: LangkahSimulator[];
}

/** Bagian konstanta pada ruas kiri, mis. " + 8" atau " - 6"; kosong bila b = 0. */
function sukuB(soal: SoalLatihan): string {
  if (soal.b === 0) return "";
  return soal.b > 0
    ? ` + ${angkaTampil(soal.b, soal)}`
    : ` - ${angkaTampil(-soal.b, soal)}`;
}

/** Ruas kiri persamaan, mis. "3x - 6" atau "x + 8". */
function ruasKiri(soal: SoalLatihan): string {
  return `${soal.a === 1 ? "" : soal.a}x${sukuB(soal)}`;
}

/** Penjelasan langkah demi langkah, dibuat dari angka soal yang sedang dikerjakan. */
function penjelasanLangkah(id: LangkahLatihan, soal: SoalLatihan): string[] {
  const f = (n: number) => angkaTampil(n, soal);
  const { a, b, c, x } = soal;
  if (id === "variabel") {
    const besaran = soal.objek ?? soal.variabel.utama.replace(/\s*\(x\)\s*$/, "");
    return [
      `Yang ditanyakan adalah ${besaran}. Karena belum diketahui, kita misalkan dengan x.`,
    ];
  }
  if (id === "model") {
    return [`Model matematikanya: ${soal.model}.`];
  }
  if (id === "selesaikan") {
    const langkah = [`Persamaan awal: ${soal.model}.`];
    if (b > 0) {
      langkah.push(`Kurangi kedua ruas dengan ${f(b)}: ${ruasKiri({ ...soal, b: 0 })} = ${f(c - b)}.`);
    } else if (b < 0) {
      langkah.push(`Tambahkan kedua ruas dengan ${f(-b)}: ${ruasKiri({ ...soal, b: 0 })} = ${f(c - b)}.`);
    }
    if (a === 1) {
      langkah.push(`x = ${f(x)}.`);
    } else {
      langkah.push(`Bagi kedua ruas dengan ${a}: x = ${f(c - b)} : ${a} = ${f(x)}.`);
    }
    return langkah;
  }
  return [
    `Substitusikan x = ${f(x)} ke persamaan awal: ${a} × ${f(x)}${sukuB(soal)} = ${f(c)}.`,
    "Kedua ruas bernilai sama, jadi jawabanmu sudah sesuai dengan cerita.",
  ];
}

/** Kalimat pengingat di awal langkah model: apa yang sudah diketahui dan apa yang belum. */
function kalimatRecall(soal: SoalLatihan): string {
  const pembuka = soal.tanya?.pembuka ? isiAngka(soal.tanya.pembuka, soal) : "";
  const isi = pembuka.replace(/^Kita sudah mengetahui bahwa\s*/i, "").trim();
  const awal = isi
    ? `Dari permasalahan sebelumnya, kita mengetahui bahwa ${kecil(isi)}`
    : "Dari permasalahan sebelumnya, kita sudah mengetahui informasi dalam cerita";
  const kalimat = awal.replace(/\.?$/, ".");
  return `${kalimat} Namun, kita belum mengetahui ${soal.objek ?? "nilai yang ditanyakan"}.`;
}

/** Mengubah kalimat tanya ("Berapa total poin tim?") menjadi pernyataan ("Total poin tim"). */
function nyatakan(pertanyaan: string): string {
  const tanpaTanya = pertanyaan.replace(/^Berapa\s+/i, "").replace(/\?\s*$/, "").trim();
  return tanpaTanya.charAt(0).toUpperCase() + tanpaTanya.slice(1);
}

function kapital(teks: string): string {
  return teks.charAt(0).toUpperCase() + teks.slice(1);
}

function kecil(teks: string): string {
  return teks.charAt(0).toLowerCase() + teks.slice(1);
}

/** Isi feedback saat seluruh jawaban satu langkah sudah benar. */
function umpanSelesai(
  id: LangkahLatihan,
  soal: SoalLatihan,
): Omit<UmpanBalik, "tone"> {
  if (id === "variabel") {
    return {
      title: "Bagus!",
      isi: "Kamu sudah memahami informasi dalam cerita dengan tepat.",
      penjelasan: [
        ...(soal.a === 1
          ? []
          : [`${nyatakan(soal.tanya?.jumlah ?? "Berapa jumlah bagian yang sama nilainya?")}: **${soal.a}**`]),
        `${nyatakan(soal.tanya?.total ?? "Berapa total yang diketahui?")}: **${angkaTampil(soal.c, soal)}**`,
        `Yang ditanyakan: **${soal.objek ?? "nilai yang dicari"}**`,
      ],
      penutup: "Sekarang kita lanjut ke langkah berikutnya.",
    };
  }
  if (id === "model") {
    const ax = soal.a === 1 ? "x" : `${soal.a}x`;
    const bagian = soal.tanya?.bagian ?? "bagian";
    const suku = Array.from({ length: soal.a }, () => "x").join(" + ");
    const totalLabel = soal.tanya?.total
      ? kecil(nyatakan(soal.tanya.total))
      : "seluruhnya";
    const totalTampil =
      soal.formatAngka === "rupiah"
        ? formatRupiah(soal.c)
        : angkaTampil(soal.c, soal);
    const persamaan =
      soal.b === 0
        ? `${ax} = ${angkaTampil(soal.c, soal)}`
        : `${ax} ${soal.b > 0 ? "+" : "-"} ${angkaTampil(Math.abs(soal.b), soal)} = ${angkaTampil(soal.c, soal)}`;
    return {
      title: "Hebat! Kamu sudah berhasil menyusun model matematika dengan tepat.",
      isi: "",
      penjelasan: [
        ...(soal.tanya?.fbKalimat
          ? [
              isiAngka(soal.tanya.fbKalimat, soal),
              ...(soal.tanya.fbSuku && soal.a > 1 ? [`$${suku} = ${ax}$`] : []),
            ]
          : soal.a === 1
            ? []
            : [
                `Karena ada ${soal.a} ${bagian} dan setiap ${bagian} memiliki nilai x, maka:`,
                `$${suku} = ${ax}$`,
              ]),
        ...(soal.tanya?.fbKalimat && soal.tanya.fbB
          ? [isiAngka(soal.tanya.fbB, soal)]
          : []),
        `Karena ${totalLabel} adalah ${totalTampil}, model matematika lengkapnya adalah:`,
        `$${persamaan}$`,
      ],
      penutup: "Sekarang kita lanjut ke langkah berikutnya.",
    };
  }
  return {
    title: "Semua jawaban benar!",
    isi: "Bagus, langkah ini sudah selesai.",
    penjelasan: penjelasanLangkah(id, soal),
  };
}

/** Satu pertanyaan kecil di dalam sebuah langkah latihan. */
interface Pertanyaan {
  id: string;
  /** Kalimat pengantar di atas pertanyaan, mis. "Misalkan x adalah ...". */
  pengantar?: string;
  teks: string;
  tipe: "teks" | "angka" | "pilihan";
  /** Tanpa nomor, teks ditampilkan sebagai label kecil di atas kotak isian. */
  tanpaNomor?: boolean;
  /** Kotak isian berada di dalam dua baris persamaan pemeriksaan, bukan kotak biasa. */
  sisip?: boolean;
  placeholder?: string;
  opsi?: string[];
  /** Penjelasan singkat yang tampil setelah pertanyaan ini dijawab benar. */
  penjelasan?: string;
  cek: (jawaban: string) => HasilCek;
}

/** Memeriksa persamaan utuh; memberi petunjuk bila tanda sama dengan atau variabel x belum ada. */
function cekModelLengkap(jawaban: string, kunci: string): HasilCek {
  if (!jawaban.includes("=")) {
    return { benar: false, pesan: "Jangan lupa tanda sama dengan (=) agar menjadi persamaan." };
  }
  if (!/x/i.test(jawaban)) {
    return { benar: false, pesan: "Gunakan variabel x sesuai keterangan di atas." };
  }
  return cekModel(jawaban, kunci);
}

function cekPilihan(jawaban: string, kunci: string, pesanBenar: string): HasilCek {
  return jawaban === kunci
    ? { benar: true, pesan: pesanBenar }
    : {
        benar: false,
        pesan:
          "Belum tepat. Pikirkan operasi kebalikan untuk menghilangkan angka itu dari kedua ruas.",
      };
}

/** Pertanyaan terarah untuk tiap langkah, dibuat dari angka soal. */
function pertanyaanLangkah(id: LangkahLatihan, soal: SoalLatihan): Pertanyaan[] {
  const f = (n: number) => angkaTampil(n, soal);
  const { a, b, c, x } = soal;
  const angka = (kunci: number) => (jawaban: string) => cekAngka(jawaban, kunci);
  const besaran = soal.objek ?? soal.variabel.utama.replace(/\s*\(x\)\s*$/, "");
  const ax = a === 1 ? "x" : `${a}x`;
  const sisaSetelahKurang = f(c - b);

  if (id === "variabel") {
    const semua: Pertanyaan[] = [
      {
        id: "v-a",
        teks: soal.tanya?.jumlah ?? "Berapa jumlah bagian yang sama nilainya dalam cerita?",
        tipe: "angka",
        placeholder: soal.tanya?.isianJumlah ?? "Tulis angka saja",
        penjelasan: `Ada ${f(a)} ${soal.tanya?.bagian ?? "bagian"} yang sama nilainya.`,
        cek: angka(a),
      },
      {
        id: "v-c",
        teks: soal.tanya?.total ?? "Berapa total yang diketahui dalam cerita?",
        tipe: "angka",
        placeholder: soal.tanya?.isianTotal ?? "Tulis angka saja",
        penjelasan: `Total yang diketahui adalah ${f(c)}.`,
        cek: angka(c),
      },
      {
        id: "v-x",
        teks: "Apa yang ditanyakan dalam soal?",
        tipe: "teks",
        penjelasan: `Yang ditanyakan adalah ${besaran}. Karena belum diketahui, kita misalkan dengan x.`,
        cek: (jawaban) => cekVariabel(jawaban, soal.variabel),
      },
    ];
    // Bila koefisien 1, jumlah bagian tidak perlu ditanyakan.
    return a === 1 ? semua.filter((p) => p.id !== "v-a") : semua;
  }

  if (id === "model") {
    // Satu instruksi dan satu kolom isian: siswa langsung menyusun persamaan utuh.
    return [
      {
        id: "m-model",
        teks: "Sekarang, susunlah persamaan matematika berdasarkan permasalahan yang ada di soal cerita di atas!",
        tipe: "teks",
        placeholder: "Contoh: ax + b = c",
        penjelasan: `Model lengkapnya: ${soal.model}.`,
        cek: (jawaban) => cekModelLengkap(jawaban, soal.model),
      },
    ];
  }

  if (id === "selesaikan") {
    const daftar: Pertanyaan[] = [];
    if (b !== 0) {
      const n = Math.abs(b);
      daftar.push({
        id: "s-b",
        teks: `Untuk menghilangkan ${b > 0 ? "+" : "-"} ${f(n)} dari ruas kiri, operasi apa yang dilakukan pada kedua ruas?`,
        tipe: "pilihan",
        opsi: [
          `Penjumlahan dengan ${f(n)}`,
          `Pengurangan dengan ${f(n)}`,
          `Perkalian dengan ${f(n)}`,
          `Pembagian dengan ${f(n)}`,
        ],
        penjelasan:
          b > 0
            ? `Kedua ruas dikurangi ${f(n)}, sehingga ${ax} = ${f(c - b)}.`
            : `Kedua ruas ditambah ${f(n)}, sehingga ${ax} = ${f(c - b)}.`,
        cek: (jawaban) =>
          cekPilihan(
            jawaban,
            b > 0 ? `Pengurangan dengan ${f(n)}` : `Penjumlahan dengan ${f(n)}`,
            "Tepat!",
          ),
      });
    }
    daftar.push(
      {
        id: "s-a",
        teks: "Untuk mendapatkan x, operasi apa yang dilakukan pada kedua ruas?",
        tipe: "pilihan",
        opsi: [
          `Penjumlahan dengan ${a}`,
          `Pengurangan dengan ${a}`,
          `Perkalian dengan ${a}`,
          `Pembagian dengan ${a}`,
        ],
        penjelasan: `Kedua ruas dibagi ${a}, sehingga x = ${f(x)}.`,
        cek: (jawaban) => cekPilihan(jawaban, `Pembagian dengan ${a}`, "Tepat!"),
      },
    );
    // Langkah ini dikerjakan sepenuhnya lewat panel operasi; tidak ada kolom isian.
    // Selesai otomatis ketika x sudah sendirian (lihat onSolved di bawah).
    return [];
  }

  if (id === "kesimpulan") {
    const daftar: Pertanyaan[] = [
      {
        id: "k-x",
        pengantar: `Ingat, x menyatakan ${besaran}.`,
        teks: `Berapakah ${besaran} berdasarkan hasil yang kamu peroleh?`,
        tipe: "angka",
        placeholder: "Tulis angka saja",
        penjelasan: `Tepat, x = ${f(x)} menyatakan ${besaran}.`,
        cek: angka(x),
      },
      {
        id: "k-sisip",
        teks: "Lengkapi pemeriksaan berikut. Masukkan nilai x pada tempat yang kosong.",
        tipe: "angka",
        sisip: true,
        placeholder: "?",
        penjelasan: `Selamat! Nilai x = ${formatNumber(x)} memenuhi persamaan, sehingga x tersebut adalah akar penyelesaiannya.`,
        cek: angka(x),
      },
    ];
    if (soal.lanjutan) {
      daftar.push({
        id: "k-lanjut",
        teks: soal.lanjutan.teks,
        tipe: "angka",
        placeholder: "Tulis angka saja",
        penjelasan: `Uang kembalian kurang ${f(soal.lanjutan.kunci)} untuk membeli barang tersebut.`,
        cek: angka(soal.lanjutan.kunci),
      });
    }
    return daftar;
  }

  return [];
}

function nilaiTampil(soal: SoalLatihan): string {
  return soal.formatAngka === "rupiah"
    ? formatRupiah(soal.x)
    : `${formatNilai(soal.x, "angka")} ${soal.satuan}`.trim();
}

function angkaTampil(value: number, soal: SoalLatihan): string {
  return formatNilai(value, soal.formatAngka);
}

/** Mengisi {a}, {b}, dan {c} di teks soal; b dan c memakai pemisah ribuan (20.500). */
function isiAngka(teks: string, soal: SoalLatihan): string {
  return teks
    .replace(/\{a\}/g, String(soal.a))
    .replace(/\{b\}/g, formatNumber(Math.abs(soal.b)))
    .replace(/\{c\}/g, formatNumber(soal.c));
}

function Cerita({
  text,
  tandaiPertanyaan,
}: {
  text: string;
  tandaiPertanyaan: boolean;
}) {
  const mulaiPertanyaan = text.search(/[^.!?]+[.!?]\s*$/);
  const awal = mulaiPertanyaan > 0 ? text.slice(0, mulaiPertanyaan) : "";
  const akhir = mulaiPertanyaan > 0 ? text.slice(mulaiPertanyaan) : text;

  function potongan(chunk: string, prefix: string): ReactNode[] {
    return chunk.split(/(\d[\d.]*)/g).map((part, index) =>
      /^\d/.test(part) ? (
        <mark
          key={`${prefix}-${index}`}
          className="practice-story-number"
        >
          {part}
        </mark>
      ) : (
        <span key={`${prefix}-${index}`}>{part}</span>
      ),
    );
  }

  return (
    <p className="practice-story-text">
      {awal ? potongan(awal, "awal") : null}
      <span
        className={`practice-question-mark ${
          tandaiPertanyaan ? "is-marked" : ""
        }`}
      >
        {potongan(akhir, "akhir")}
      </span>
    </p>
  );
}

function StepTrack({
  aktif,
  benar,
}: {
  aktif: number;
  benar: boolean;
}) {
  const isi = Math.min(1, (aktif + (benar ? 1 : 0)) / (LANGKAH.length - 1));

  return (
    <div
      className="practice-track"
      role="group"
      aria-label="Empat langkah latihan"
    >
      <span className="practice-track-rail" aria-hidden="true">
        <span
          className="practice-track-fill"
          style={{ width: `${isi * 100}%` }}
        />
      </span>
      <ol className="practice-track-list">
        {LANGKAH.map((item, index) => {
          const selesai = index < aktif || (index === aktif && benar);
          const sedang = index === aktif && !benar;
          const terkunci = index > aktif;

          return (
            <li
              key={item.id}
              className={`practice-track-item ${
                selesai ? "is-done" : sedang ? "is-active" : "is-locked"
              }`}
              aria-current={sedang ? "step" : undefined}
            >
              <span className="practice-track-node" aria-hidden="true">
                {selesai ? (
                  <Icon name="check" size={15} />
                ) : terkunci ? (
                  <Icon name="lock" size={13} />
                ) : (
                  index + 1
                )}
              </span>
              <span className="practice-track-label">{item.label}</span>
              <span className="sr-only">
                {selesai
                  ? "selesai"
                  : sedang
                    ? "sedang dikerjakan"
                    : "belum terbuka"}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ModelTray({
  soal,
  onInsert,
  onClear,
}: {
  soal: SoalLatihan;
  onInsert: (text: string) => void;
  onClear: () => void;
}) {
  const angka = [soal.a, soal.b, soal.c];

  return (
    <div className="practice-helper">
      <div className="practice-tray">
        <button
          type="button"
          onClick={() => onInsert("x")}
          className="practice-tray-chip is-var"
        >
          x
        </button>
        {angka.map((value, index) => (
          <button
            key={`${value}-${index}`}
            type="button"
            onClick={() => onInsert(angkaTampil(value, soal))}
            className="practice-tray-chip"
          >
            {angkaTampil(value, soal)}
          </button>
        ))}
        <span className="practice-tray-divider" aria-hidden="true" />
        {["+", "="].map((op) => (
          <button
            key={op}
            type="button"
            onClick={() => onInsert(op)}
            className="practice-tray-chip is-op"
            aria-label={op === "+" ? "Sisipkan tambah" : "Sisipkan sama dengan"}
          >
            {op}
          </button>
        ))}
        <button
          type="button"
          onClick={onClear}
          className="practice-tray-clear"
        >
          <Icon name="undo" size={13} />
          Hapus
        </button>
      </div>
    </div>
  );
}


export function PracticeSession({
  soal,
  soalKe,
  onExit,
  onNew,
  onFinish,
}: {
  soal: SoalLatihan;
  soalKe: number;
  onExit: () => void;
  onNew: () => void;
  onFinish: (ringkasan: RingkasanLatihan) => void;
}) {
  const infoKonteks = konteksList.find((item) => item.id === soal.konteks);
  const ikonKonteks = (infoKonteks?.ikon ?? "practice") as IconName;

  const [langkahIndex, setLangkahIndex] = useState(0);
  /** Isian per pertanyaan (id pertanyaan -> teks jawaban). */
  const [nilaiSub, setNilaiSub] = useState<Record<string, string>>({});
  const [lulusSub, setLulusSub] = useState<Record<string, boolean>>({});
  const [pesanSub, setPesanSub] = useState<Record<string, string>>({});
  /** Kotak yang sedang difokus; tombol sisipan menulis ke kotak ini. */
  const [fokusId, setFokusId] = useState<string | null>(null);
  /** Keadaan tiap langkah yang sudah pernah ditinggalkan. */
  const [arsip, setArsip] = useState<Record<number, ArsipLangkah>>({});
  /** Indeks langkah terjauh yang sudah pernah dibuka. */
  const [terbukaSampai, setTerbukaSampai] = useState(0);
  const [benar, setBenar] = useState(false);
  const [feedback, setFeedback] = useState<UmpanBalik | null>(null);
  const [tersimpan, setTersimpan] =
    useState<RingkasanLatihan>(JAWABAN_KOSONG);
  const [tandaiPertanyaan, setTandaiPertanyaan] = useState(false);
  /** Riwayat panel operasi pada langkah Menyelesaikan Persamaan. */
  const [riwayatSim, setRiwayatSim] = useState<LangkahSimulator[] | undefined>(
    undefined,
  );
  const [selesai, setSelesai] = useState<LangkahSelesai[]>([]);
  /** Langkah yang jawabannya sedang dibuka di bawah kartu hijaunya. */
  const [lihatLangkah, setLihatLangkah] = useState<string | null>(null);

  const judulRef = useRef<HTMLHeadingElement | null>(null);
  const nextRef = useRef<HTMLButtonElement | null>(null);
  const kartuRef = useRef<HTMLElement | null>(null);
  const indeksSebelumnya = useRef(0);

  const langkah = LANGKAH[langkahIndex];
  const nilai = nilaiTampil(soal);
  const daftarPertanyaan = pertanyaanLangkah(langkah.id, soal);
  const adaIsian = daftarPertanyaan.some(
    (p) => !lulusSub[p.id] && (nilaiSub[p.id] ?? "").trim() !== "",
  );

  useEffect(() => {
    if (langkahIndex === indeksSebelumnya.current) return;
    indeksSebelumnya.current = langkahIndex;
    judulRef.current?.focus({ preventScroll: true });
    const kurangiGerak =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    kartuRef.current?.scrollIntoView({
      block: "start",
      behavior: kurangiGerak ? "auto" : "smooth",
    });
  }, [langkahIndex]);

  useEffect(() => {
    if (!benar) return;
    nextRef.current?.focus({ preventScroll: true });
  }, [benar]);

  /** Memuat keadaan langkah dari arsip, atau kosong bila langkah belum pernah dibuka. */
  function muatLangkah(data?: ArsipLangkah) {
    setNilaiSub(data?.nilaiSub ?? {});
    setLulusSub(data?.lulusSub ?? {});
    setPesanSub(data?.pesanSub ?? {});
    setBenar(data?.benar ?? false);
    setFeedback(data?.feedback ?? null);
    setTandaiPertanyaan(data?.tandaiPertanyaan ?? false);
    setRiwayatSim(data?.riwayatSim);
    setFokusId(null);
  }

  /** Pindah ke langkah lain; keadaan langkah yang ditinggalkan disimpan. */
  function pindahKe(target: number) {
    if (target < 0 || target >= LANGKAH.length || target === langkahIndex) return;
    const arsipBaru: Record<number, ArsipLangkah> = {
      ...arsip,
      [langkahIndex]: {
        nilaiSub,
        lulusSub,
        pesanSub,
        benar,
        feedback,
        tandaiPertanyaan,
        riwayatSim,
      },
    };
    setArsip(arsipBaru);
    setLangkahIndex(target);
    muatLangkah(arsipBaru[target]);
  }

  function sisipkan(text: string) {
    if (benar || !fokusId || lulusSub[fokusId]) return;
    const id = fokusId;
    setNilaiSub((current) => {
      const trim = (current[id] ?? "").trimEnd();
      return { ...current, [id]: trim ? `${trim} ${text}` : text };
    });
    setPesanSub((current) => ({ ...current, [id]: "" }));
    window.requestAnimationFrame(() =>
      document.getElementById(`jawaban-${id}`)?.focus(),
    );
  }

  function hapusJawaban() {
    if (benar || !fokusId || lulusSub[fokusId]) return;
    const id = fokusId;
    setNilaiSub((current) => ({ ...current, [id]: "" }));
    setPesanSub((current) => ({ ...current, [id]: "" }));
    document.getElementById(`jawaban-${id}`)?.focus();
  }

  /** Ringkasan satu baris untuk langkah yang sudah selesai. */
  function ringkasLangkah(): string {
    const isi = (id: string) => (nilaiSub[id] ?? "").trim();
    if (langkah.id === "variabel") return isi("v-x");
    if (langkah.id === "model") {
      return `${ruasKiri(soal)} = ${angkaTampil(soal.c, soal)}`;
    }
    if (langkah.id === "selesaikan") return `x = ${formatNumber(soal.x)}`;
    return kalimatKesimpulan;
  }

  /** Dipanggil saat semua isian langkah kesimpulan sudah benar. */
  function selesaikanKesimpulan() {
    if (benar) return;
    const ringkas = ringkasLangkah();
    setBenar(true);
    setFeedback({ tone: "correct", ...umpanSelesai(langkah.id, soal) });
    setTersimpan((current) => ({ ...current, kesimpulan: ringkas }));
  }

  /** Dipanggil panel operasi saat x sudah sendirian; langkah selesaikan langsung tuntas. */
  function selesaikanDariSimulator() {
    if (benar) return;
    const ringkas = ringkasLangkah();
    setBenar(true);
    setFeedback({ tone: "correct", ...umpanSelesai(langkah.id, soal) });
    setTersimpan((current) => ({ ...current, x: ringkas }));
  }

  /** Memeriksa semua pertanyaan di langkah ini; yang sudah benar tetap terkunci. */
  function periksa() {
    if (benar) return;
    const lulusBaru: Record<string, boolean> = { ...lulusSub };
    const pesanBaru: Record<string, string> = {};
    for (const pertanyaan of daftarPertanyaan) {
      if (lulusBaru[pertanyaan.id]) continue;
      const isi = (nilaiSub[pertanyaan.id] ?? "").trim();
      if (!isi) {
        pesanBaru[pertanyaan.id] = "Isi dulu jawabanmu, ya.";
        continue;
      }
      const hasil = pertanyaan.cek(isi);
      if (hasil.benar) lulusBaru[pertanyaan.id] = true;
      else pesanBaru[pertanyaan.id] = hasil.pesan;
    }
    setLulusSub(lulusBaru);
    setPesanSub(pesanBaru);

    if (daftarPertanyaan.every((pertanyaan) => lulusBaru[pertanyaan.id])) {
      const ringkas = ringkasLangkah();
      setBenar(true);
      setFeedback({ tone: "correct", ...umpanSelesai(langkah.id, soal) });
      setTersimpan((current) => {
        if (langkah.id === "variabel") return { ...current, variabel: ringkas };
        if (langkah.id === "model") return { ...current, model: ringkas };
        if (langkah.id === "selesaikan") return { ...current, x: ringkas };
        return { ...current, kesimpulan: ringkas };
      });
    } else {
      setFeedback({
        tone: "wrong",
        title: "Ada jawaban yang belum tepat",
        isi: "Perbaiki kotak yang bertanda merah, lalu periksa lagi.",
      });
    }
  }

  function lanjut() {
    if (!benar) return;
    if (langkahIndex < LANGKAH.length - 1) {
      const item = { id: langkah.id, label: langkah.label, jawaban: ringkasLangkah() };
      setSelesai((daftar) =>
        [...daftar.filter((s) => s.id !== langkah.id), item].sort(
          (p, q) =>
            LANGKAH.findIndex((l) => l.id === p.id) -
            LANGKAH.findIndex((l) => l.id === q.id),
        ),
      );
      setTerbukaSampai((current) => Math.max(current, langkahIndex + 1));
      pindahKe(langkahIndex + 1);
      return;
    }
    onFinish(tersimpan);
  }

  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    periksa();
  }

  /** Kalimat kesimpulan akhir soal, mis. "Jadi, iuran satu kegiatan diperoleh senilai 17.000." */
  const kalimatKesimpulan = `Jadi, ${soal.objek ?? "nilai x"} diperoleh senilai ${formatNumber(soal.x)}${soal.satuan ? ` ${soal.satuan}` : ""}.`;

  /** Keadaan tersimpan sebuah langkah (dari arsip), untuk ditampilkan ulang di kartu hijau. */
  const arsipLangkah = (id: string) =>
    arsip[LANGKAH.findIndex((l) => l.id === id)];

  const blokFeedback = feedback ? (
    <div className="practice-feedback-wrap">
      <Feedback tone={feedback.tone} title={feedback.title}>
        {feedback.isi}
        {feedback.penjelasan?.length ? (
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {feedback.penjelasan.map((baris) => (
              <li key={baris}>
                <MathText text={baris} />
              </li>
            ))}
          </ul>
        ) : null}
        {feedback.penutup ? <p className="mt-2">{feedback.penutup}</p> : null}
      </Feedback>
    </div>
  ) : null;

  const tombolLanjut = (
    <Button ref={nextRef} onClick={lanjut} className="practice-next">
      {langkahIndex === LANGKAH.length - 1 ? "Lihat ringkasan" : "Lanjut"}
      <Icon name="arrow-right" size={18} />
    </Button>
  );

  return (
    <div className="practice-session">
      <div className="practice-session-bar">
        <Button
          variant="ghost"
          size="sm"
          onClick={onExit}
          className="practice-session-exit"
          aria-label="Ganti dunia cerita"
        >
          <Icon name="arrow-left" size={17} />
          <span className="hidden sm:inline">Ganti dunia</span>
        </Button>

      </div>

      <section
        className="practice-story-card relative"
        style={konteksVars(soal.konteks)}
        aria-labelledby="judul-latihan"
      >
        <Button
          variant="secondary"
          size="sm"
          onClick={onNew}
          className="absolute right-3 top-3 z-10"
          aria-label="Buat soal baru"
        >
          <Icon name="refresh" size={16} />
          <span className="hidden sm:inline">Soal baru</span>
        </Button>
        <span className="practice-story-tape" aria-hidden="true" />
        <div className="practice-story-head">
          <span className="practice-story-icon" aria-hidden="true">
            <Icon name={ikonKonteks} size={26} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="practice-story-kicker">
              Latihan Mandiri · {infoKonteks?.nama ?? soal.konteks}
            </p>
            <h1 id="judul-latihan" className="practice-story-title">
              Selesaikan cerita ini
            </h1>
          </div>
        </div>

        <Cerita text={soal.cerita} tandaiPertanyaan={tandaiPertanyaan} />

        <div className="practice-story-tools">
          <button
            type="button"
            className="practice-story-toggle"
            aria-pressed={tandaiPertanyaan}
            onClick={() => setTandaiPertanyaan((current) => !current)}
          >
            <Icon name="target" size={14} />
            {tandaiPertanyaan ? "Pertanyaan ditandai" : "Tandai pertanyaan"}
          </button>
          <span className="practice-story-unit">
            <Icon name="scale" size={13} />
            {soal.satuan}
          </span>
        </div>
      </section>

      <StepTrack aktif={langkahIndex} benar={benar} />

      {selesai
        .filter(
          (item) =>
            LANGKAH.findIndex((l) => l.id === item.id) < langkahIndex,
        )
        .map((item, index) => (
        <div key={item.id}>
        <button
          type="button"
          onClick={() =>
            setLihatLangkah((kini) => (kini === item.id ? null : item.id))
          }
          aria-expanded={lihatLangkah === item.id}
          className="mt-3 flex w-full items-start gap-3 rounded-2xl border-2 border-good bg-good-soft p-3 text-left transition hover:brightness-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-good/30"
          aria-label={`Lihat jawaban langkah ${index + 1}: ${item.label}`}
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border-2 border-[#2f2a24] bg-good text-white">
            <Icon name="check" size={15} />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-black tracking-[0.14em] text-good uppercase">
              Langkah {index + 1} · {item.label}
            </p>
            <p className="mt-0.5 text-sm font-bold break-words text-ink">
              <MathText text={item.jawaban} />
            </p>
          </div>
        </button>
        {lihatLangkah === item.id ? (
          <div className="mt-2 rounded-2xl border border-line bg-white px-4 py-4">
            {item.id === "selesaikan" ? (
              <BalanceSimulator
                key={`lihat-${soal.token}`}
                persamaanAwal={soal.model}
                compact
                tanpaTimbangan
                riwayatAwal={arsipLangkah(item.id)?.riwayatSim}
              />
            ) : (
              pertanyaanLangkah(item.id as LangkahLatihan, soal).map((p, nomor) => {
                const jawab = arsipLangkah(item.id)?.nilaiSub[p.id] ?? "";
                return (
                  <div key={p.id} className="mb-4">
                    {p.pengantar ? (
                      <p className="practice-subq-teks opacity-75">
                        <MathText text={p.pengantar} />
                      </p>
                    ) : null}
                    <p
                      className={
                        p.tanpaNomor
                          ? "mb-1 text-xs font-semibold text-muted"
                          : "practice-subq-teks"
                      }
                    >
                      {item.id === "model" || p.tanpaNomor ? null : (
                        <span className="font-black">{nomor + 1}. </span>
                      )}
                      {p.teks}
                    </p>
                    <div className="practice-answer-box mt-2">
                      <input
                        type="text"
                        className="practice-answer-input"
                        value={jawab}
                        readOnly
                        aria-label={p.teks}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : null}
        </div>
      ))}

      <section
        ref={kartuRef}
        className="practice-work-card"
        key={langkah.id}
        aria-labelledby="judul-langkah"
      >
        <div className="practice-work-head">
          <span className="practice-work-icon" aria-hidden="true">
            <Icon name={langkah.ikon} size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="judul-langkah"
              ref={judulRef}
              tabIndex={-1}
              className="practice-work-title"
            >
              {langkah.judul}
            </h2>
          </div>

        </div>

        <p
          className={
            langkah.id === "selesaikan"
              ? "practice-work-cue my-3 rounded-xl border-2 border-brand bg-brand-soft px-4 py-3 text-center text-base font-extrabold text-brand-dark"
              : "practice-work-cue"
          }
        >
          {langkah.cue}
        </p>



        <form className="practice-answer" onSubmit={kirim}>
          {langkah.id === "model" ? (
            <div className="mt-3 space-y-2 text-sm">
              <p>{kalimatRecall(soal)}</p>
              <p className="flex items-start gap-2.5 rounded-xl border-2 border-brand/30 bg-brand-soft px-3 py-2.5 font-bold text-brand-dark">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-xs text-white" aria-hidden="true">
                  x
                </span>
                <span>
                  <MathText
                    text={`${kapital(soal.objek ?? "nilai yang ditanyakan")} yang belum diketahui tersebut kita misalkan sebagai $x$.`}
                  />
                </span>
              </p>
            </div>
          ) : null}

          {langkah.id === "selesaikan" ? (
            <div className="mx-auto mt-3 w-full max-w-2xl text-sm">
              <BalanceSimulator
                key={soal.token}
                persamaanAwal={soal.model}
                riwayatAwal={riwayatSim}
                onRiwayatChange={setRiwayatSim}
                compact
                tanpaTimbangan
                onSolved={selesaikanDariSimulator}
                setelahSelesai={<div className="mt-3">{tombolLanjut}</div>}
              />
            </div>
          ) : null}

          <ol className="practice-subq list-none">
            {daftarPertanyaan.map((pertanyaan, index) => {
              const lulus = Boolean(lulusSub[pertanyaan.id]);
              const terkunci = lulus || benar;
              const nilaiIsian = nilaiSub[pertanyaan.id] ?? "";
              const pesan = pesanSub[pertanyaan.id];
              const idInput = `jawaban-${pertanyaan.id}`;
              const ubahIsian = (value: string) => {
                setNilaiSub((current) => ({ ...current, [pertanyaan.id]: value }));
                setPesanSub((current) => ({ ...current, [pertanyaan.id]: "" }));
                // Langkah kesimpulan diperiksa langsung saat mengetik, tanpa tombol Periksa.
                if (
                  langkah.id === "kesimpulan" &&
                  !benar &&
                  !lulusSub[pertanyaan.id] &&
                  value.trim() !== "" &&
                  pertanyaan.cek(value.trim()).benar
                ) {
                  const lulusBaru = { ...lulusSub, [pertanyaan.id]: true };
                  setLulusSub(lulusBaru);
                  if (daftarPertanyaan.every((p) => lulusBaru[p.id])) {
                    selesaikanKesimpulan();
                  }
                }
              };

              return (
                <li
                  key={pertanyaan.id}
                  className={`practice-subq-item mb-4 ${lulus ? "is-done" : ""}`}
                >
                  <div className="min-w-0 flex-1">
                    {pertanyaan.pengantar ? (
                      <p className="practice-subq-teks opacity-75">
                        <MathText text={pertanyaan.pengantar} />
                      </p>
                    ) : null}
                    <p
                      className={
                        pertanyaan.tanpaNomor
                          ? "mb-1 text-xs font-semibold text-muted"
                          : "practice-subq-teks"
                      }
                    >
                      {langkah.id === "model" || pertanyaan.tanpaNomor ? null : (
                        <span className="font-black">{index + 1}. </span>
                      )}
                      {pertanyaan.teks}
                    </p>

                    {pertanyaan.sisip ? (
                      <div className="mt-3 rounded-2xl border-2 border-brand/25 bg-brand-soft/40 px-4 py-5 text-center">
                        <div className="grid grid-cols-[auto_auto_auto] items-center justify-center gap-x-3 gap-y-3 text-lg text-ink">
                          <span className="justify-self-end font-semibold">
                            <MathText text={`$${ruasKiri(soal)}$`} />
                          </span>
                          <span className="font-semibold">
                            <MathText text="$=$" />
                          </span>
                          <span className="justify-self-start font-semibold">
                            <MathText text={`$${formatNumber(soal.c)}$`} />
                          </span>
                          <span className="flex items-center justify-self-end gap-1">
                          <MathText
                            text={`$${soal.a === 1 ? "" : soal.a}($`}
                          />
                          <input
                            id={idInput}
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            aria-label={pertanyaan.teks}
                            aria-invalid={Boolean(pesan)}
                            placeholder={pertanyaan.placeholder}
                            value={nilaiIsian}
                            disabled={terkunci}
                            onFocus={() => setFokusId(pertanyaan.id)}
                            onChange={(event) => ubahIsian(event.target.value)}
                            className="w-24 rounded-xl border-2 border-brand bg-white px-2 py-1.5 text-center text-lg font-extrabold text-brand-dark shadow-[0_3px_0_#0d4f4b] outline-none transition focus:ring-4 focus:ring-brand/25 disabled:opacity-70"
                          />
                          <MathText
                            text={`$)${
                              soal.b === 0
                                ? ""
                                : soal.b > 0
                                  ? ` + ${formatNumber(soal.b)}`
                                  : ` - ${formatNumber(-soal.b)}`
                            }$`}
                          />
                          </span>
                          <span className="font-semibold">
                            <MathText text="$=$" />
                          </span>
                          <span className="justify-self-start font-semibold">
                            <MathText text={`$${formatNumber(soal.c)}$`} />
                          </span>
                        {lulus ? (
                          <>
                            <span className="justify-self-end font-semibold">
                              <MathText text={`$${formatNumber(soal.c)}$`} />
                            </span>
                            <span className="font-semibold">
                              <MathText text="$=$" />
                            </span>
                            <span className="justify-self-start font-semibold">
                              <MathText text={`$${formatNumber(soal.c)}$`} />
                            </span>
                          </>
                        ) : null}
                        </div>
                      </div>
                    ) : pertanyaan.tipe === "pilihan" ? (
                      <div
                        role="radiogroup"
                        aria-label={pertanyaan.teks}
                        className="mt-2 grid gap-2"
                      >
                        {pertanyaan.opsi?.map((opsi) => (
                          <label key={opsi} className="practice-subq-opsi">
                            <input
                              type="radio"
                              name={idInput}
                              value={opsi}
                              checked={nilaiIsian === opsi}
                              disabled={terkunci}
                              onChange={() => ubahIsian(opsi)}
                            />
                            <MathText text={opsi} />
                          </label>
                        ))}
                      </div>
                    ) : (
                      <div
                        className={`practice-answer-box mt-2 ${
                          pesan ? "is-invalid" : ""
                        } ${pertanyaan.id === "k-simpulan" ? "is-area" : ""}`}
                      >
                        {pertanyaan.id === "s-x" ? (
                          <span className="practice-answer-prefix" aria-hidden="true">
                            x =
                          </span>
                        ) : null}
                        {pertanyaan.id === "k-simpulan" ? (
                          <textarea
                            id={idInput}
                            className="practice-answer-input"
                            rows={2}
                            autoComplete="off"
                            aria-label={pertanyaan.teks}
                            aria-invalid={Boolean(pesan)}
                            placeholder={pertanyaan.placeholder}
                            value={nilaiIsian}
                            disabled={terkunci}
                            onFocus={() => setFokusId(pertanyaan.id)}
                            onChange={(event) => ubahIsian(event.target.value)}
                          />
                        ) : (
                          <input
                            id={idInput}
                            type="text"
                            className="practice-answer-input"
                            autoComplete="off"
                            enterKeyHint="done"
                            inputMode={
                              pertanyaan.tipe === "angka" ? "decimal" : "text"
                            }
                            aria-label={pertanyaan.teks}
                            aria-invalid={Boolean(pesan)}
                            placeholder={pertanyaan.placeholder}
                            value={nilaiIsian}
                            disabled={terkunci}
                            onFocus={() => setFokusId(pertanyaan.id)}
                            onChange={(event) => ubahIsian(event.target.value)}
                          />
                        )}
                      </div>
                    )}

                    {lulus && pertanyaan.penjelasan ? (
                      <div className="mb-4 mt-2 flex items-start gap-2 rounded-xl border border-good/30 bg-good-soft px-3 py-2 text-sm font-semibold text-good">
                        <Icon name="check" size={16} />
                        <span>{pertanyaan.penjelasan}</span>
                      </div>
                    ) : null}
                    {pesan ? (
                      <p className="practice-subq-pesan mb-4 mt-2">{pesan}</p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>


          {langkah.id === "kesimpulan" && benar ? (
            <p className="mt-4 rounded-2xl border-2 border-good bg-good-soft px-4 py-3 text-base font-extrabold text-good">
              {kalimatKesimpulan}
            </p>
          ) : null}

          {langkah.catatan ? (
            <p id="catatan-langkah" className="practice-answer-note">
              {langkah.catatan}
            </p>
          ) : null}

          {langkah.id === "selesaikan" ||
          (langkah.id === "kesimpulan" && !benar) ? null : !benar ? (
            <Button
              type="submit"
              disabled={!adaIsian}
              className="practice-check"
            >
              <Icon name="check" size={18} />
              Periksa Jawaban
            </Button>
          ) : (
            <Button ref={nextRef} onClick={lanjut} className="practice-next">
              {langkahIndex === LANGKAH.length - 1
                ? "Lihat ringkasan"
                : "Lanjut"}
              <Icon name="arrow-right" size={18} />
            </Button>
          )}
        </form>

        {langkah.id !== "selesaikan" && langkah.id !== "kesimpulan"
          ? blokFeedback
          : null}

        <div className="mt-4 flex items-center justify-between gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              langkahIndex === 0 ? onExit() : pindahKe(langkahIndex - 1)
            }
            className="practice-nav-prev"
          >
            <Icon name="arrow-left" size={16} />
            Sebelumnya
          </Button>
        </div>

      </section>
    </div>
  );
}
