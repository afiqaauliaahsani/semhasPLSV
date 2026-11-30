import { useState } from "react";
import type { EksplorasiPeriksaKeseimbangan, PercobaanKeseimbangan } from "../../content/types";
import { MathText } from "../math/MathText";
import { Button } from "../ui/Button";
import { Feedback } from "../ui/Feedback";
import { Icon } from "../ui/Icon";

type Pilihan = "seimbang" | "tidak";

/** Menjumlahkan ekspresi sederhana seperti "4 + 2" menjadi nilainya (6). */
export function nilaiEkspresi(ekspresi: string): number {
  return ekspresi
    .split("+")
    .map((bagian) => Number(bagian.trim()))
    .reduce((total, angka) => total + angka, 0);
}

export function PeriksaKeseimbangan({ data }: { data: EksplorasiPeriksaKeseimbangan }) {
  const [pilihan, setPilihan] = useState<Record<string, Pilihan | undefined>>({});
  const [diperiksa, setDiperiksa] = useState<Record<string, boolean>>({});

  // Memilih langsung dinilai: tidak ada tombol periksa terpisah.
  function pilih(id: string, nilai: Pilihan) {
    if (diperiksa[id]) return;
    setPilihan((current) => ({ ...current, [id]: nilai }));
    setDiperiksa((current) => ({ ...current, [id]: true }));
  }

  function ulangi(id: string) {
    setDiperiksa((current) => ({ ...current, [id]: false }));
    setPilihan((current) => ({ ...current, [id]: undefined }));
  }

  return (
    <div>
      <div className="mb-4 rounded-2xl border border-brand/20 bg-brand-soft/40 p-3.5">
        <p className="flex items-center gap-2 text-sm font-extrabold text-brand-dark">
          <Icon name="scale" size={18} />
          {data.judul}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-brand-dark/90">{data.instruksi}</p>
      </div>

      <div className="space-y-4">
        {data.percobaan.map((item, index) => (
          <KartuPercobaan
            key={item.id}
            nomor={index + 1}
            item={item}
            pilihanDipilih={pilihan[item.id]}
            sudahDiperiksa={Boolean(diperiksa[item.id])}
            onPilih={(nilai) => pilih(item.id, nilai)}
            onUlangi={() => ulangi(item.id)}
          />
        ))}
      </div>

      <p className="mt-4 text-sm font-semibold text-ink/80">
        <MathText text={data.pembahasan} />
      </p>
    </div>
  );
}

function KartuPercobaan({
  nomor,
  item,
  pilihanDipilih,
  sudahDiperiksa,
  onPilih,
  onUlangi,
}: {
  nomor: number;
  item: PercobaanKeseimbangan;
  pilihanDipilih?: Pilihan;
  sudahDiperiksa: boolean;
  onPilih: (nilai: Pilihan) => void;
  onUlangi: () => void;
}) {
  const nilaiKiri = nilaiEkspresi(item.kiri);
  const nilaiKanan = nilaiEkspresi(item.kanan);
  const jawabanBenar: Pilihan = item.seimbang ? "seimbang" : "tidak";
  const benar = pilihanDipilih === jawabanBenar;
  // Timbangan bergerak hanya setelah jawaban diperiksa, ke sisi yang lebih berat.
  const kemiringan = sudahDiperiksa ? Math.sign(nilaiKanan - nilaiKiri) * 10 : 0;

  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <p className="text-xs font-extrabold tracking-wide text-brand uppercase">Percobaan {nomor}</p>

      <p className="mt-2 text-center text-xl font-black text-ink">
        <MathText text={`$${item.kiri}=${item.kanan}$`} />
      </p>

      <svg
        viewBox="0 0 320 150"
        className="mx-auto mt-2 h-auto w-full max-w-xs"
        role="img"
        aria-label={
          sudahDiperiksa
            ? `Timbangan ${item.seimbang ? "seimbang" : "tidak seimbang"}`
            : "Timbangan belum diperiksa"
        }
      >
        <rect x={150} y={120} width={20} height={20} rx={3} fill="#9a3412" />
        <rect x={110} y={138} width={100} height={8} rx={3} fill="#b45309" />
        <g
          style={{
            transform: `rotate(${kemiringan}deg)`,
            transformOrigin: "160px 50px",
            transition: "transform 400ms ease",
          }}
        >
          <rect x={40} y={46} width={240} height={8} rx={4} fill="#f59e0b" stroke="#b45309" strokeWidth={2} />
          <line x1={60} y1={54} x2={40} y2={90} stroke="#b45309" strokeWidth={2.5} />
          <line x1={60} y1={54} x2={80} y2={90} stroke="#b45309" strokeWidth={2.5} />
          <path d="M20 90 L100 90 Q92 108 60 108 Q28 108 20 90 Z" fill="#fbbf24" stroke="#b45309" strokeWidth={2} />
          <text x={60} y={128} textAnchor="middle" fontSize={15} fontWeight={900} fill="#1e3a8a">
            {item.kiri}
          </text>
          <line x1={260} y1={54} x2={240} y2={90} stroke="#b45309" strokeWidth={2.5} />
          <line x1={260} y1={54} x2={280} y2={90} stroke="#b45309" strokeWidth={2.5} />
          <path d="M220 90 L300 90 Q292 108 260 108 Q228 108 220 90 Z" fill="#fbbf24" stroke="#b45309" strokeWidth={2} />
          <text x={260} y={128} textAnchor="middle" fontSize={15} fontWeight={900} fill="#15803d">
            {item.kanan}
          </text>
        </g>
      </svg>

      <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label={`Pilihan keadaan timbangan percobaan ${nomor}`}>
        {(
          [
            ["seimbang", "Seimbang"],
            ["tidak", "Tidak seimbang"],
          ] as const
        ).map(([nilai, label]) => (
          <button
            key={nilai}
            type="button"
            aria-pressed={pilihanDipilih === nilai}
            disabled={sudahDiperiksa}
            onClick={() => onPilih(nilai)}
            className={`min-h-11 rounded-xl border-2 px-3 py-2 text-sm font-extrabold transition ${
              pilihanDipilih === nilai
                ? "border-brand bg-brand-soft text-brand-dark"
                : "border-line bg-white text-ink hover:border-brand/50"
            } disabled:opacity-70`}
          >
            {label}
          </button>
        ))}
      </div>

      {sudahDiperiksa ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={onUlangi}>
            Ulangi
          </Button>
        </div>
      ) : null}

      {sudahDiperiksa ? (
        <div className="mt-3">
          <Feedback tone={benar ? "correct" : "wrong"} title={benar ? "Tepat!" : "Belum tepat."}>
            <p>
              Ruas kiri bernilai {nilaiKiri}, ruas kanan bernilai {nilaiKanan}.{" "}
              {item.seimbang
                ? "Kedua ruas sama, jadi timbangan seimbang."
                : "Kedua ruas berbeda, jadi timbangan tidak seimbang."}
            </p>
          </Feedback>
        </div>
      ) : null}
    </div>
  );
}
