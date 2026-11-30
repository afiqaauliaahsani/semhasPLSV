import { useState } from "react";
import type { EksplorasiKartuPersamaan, KartuPersamaan as DataKartu } from "../../content/types";
import { MathText } from "../math/MathText";
import { Feedback } from "../ui/Feedback";
import { Icon } from "../ui/Icon";

type Pilihan = "plsv" | "bukan";

/**
 * Detektif PLSV: setiap kartu dinilai begitu pilihannya ditekan,
 * lalu muncul umpan balik dan penjelasan singkat.
 */
export function KartuPersamaan({ data }: { data: EksplorasiKartuPersamaan }) {
  const [pilihan, setPilihan] = useState<Record<string, Pilihan | undefined>>({});

  const dijawab = data.kartu.filter((kartu) => pilihan[kartu.id] !== undefined).length;
  const benar = data.kartu.filter((kartu) => pilihan[kartu.id] === jawabanOf(kartu)).length;
  const selesai = dijawab === data.kartu.length;

  function pilih(id: string, nilai: Pilihan) {
    if (pilihan[id] !== undefined) return;
    setPilihan((current) => ({ ...current, [id]: nilai }));
  }

  function ulangi(id: string) {
    setPilihan((current) => ({ ...current, [id]: undefined }));
  }

  return (
    <div>
      <div className="rounded-2xl border border-brand/20 bg-brand-soft/40 p-3.5">
        <p className="flex items-center gap-2 text-sm font-extrabold text-brand-dark">
          <Icon name="sparkles" size={18} />
          {data.judul}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-brand-dark/90">{data.instruksi}</p>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
          <div
            className="h-full rounded-full bg-brand transition-all duration-500"
            style={{ width: `${(dijawab / data.kartu.length) * 100}%` }}
          />
        </div>
        <p className="shrink-0 text-xs font-black text-ink">
          {dijawab}/{data.kartu.length} dijawab
        </p>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {data.kartu.map((kartu, index) => (
          <KartuTebak
            key={kartu.id}
            nomor={index + 1}
            kartu={kartu}
            pilihanDipilih={pilihan[kartu.id]}
            onPilih={(nilai) => pilih(kartu.id, nilai)}
            onUlangi={() => ulangi(kartu.id)}
          />
        ))}
      </div>

      {selesai ? (
        <div className="mt-4">
          <Feedback tone={benar === data.kartu.length ? "correct" : "wrong"} title="Penyelidikan selesai!">
            <p>
              Kamu menjawab {benar} dari {data.kartu.length} kartu dengan tepat.
              {benar === data.kartu.length ? " Hebat, kamu sudah paham ciri-ciri PLSV!" : " Tekan Ulangi pada kartu yang belum tepat untuk mencoba lagi."}
            </p>
          </Feedback>
        </div>
      ) : null}
    </div>
  );
}

function jawabanOf(kartu: DataKartu): Pilihan {
  return kartu.plsv ? "plsv" : "bukan";
}

function KartuTebak({
  nomor,
  kartu,
  pilihanDipilih,
  onPilih,
  onUlangi,
}: {
  nomor: number;
  kartu: DataKartu;
  pilihanDipilih?: Pilihan;
  onPilih: (nilai: Pilihan) => void;
  onUlangi: () => void;
}) {
  const sudah = pilihanDipilih !== undefined;
  const tepat = sudah && pilihanDipilih === jawabanOf(kartu);
  const putar = nomor % 2 === 0 ? "rotate-1" : "-rotate-1";

  const bingkai = !sudah
    ? "border-line bg-white"
    : tepat
      ? "border-good bg-good-soft/50"
      : "border-bad bg-bad-soft/50";

  return (
    <div className={`relative rounded-2xl border-2 p-4 shadow-[3px_4px_0_rgb(47_42_36_/_0.12)] transition ${putar} ${bingkai}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-md bg-ink px-2 py-0.5 text-[10px] font-black tracking-wide text-white uppercase">
          Kartu {nomor}
        </span>
        {sudah ? (
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
              tepat ? "bg-good text-white" : "bg-bad text-white"
            }`}
          >
            {tepat ? "Tepat!" : "Belum tepat"}
          </span>
        ) : null}
      </div>

      <p className="mt-3 text-center text-2xl font-black text-ink">
        <MathText text={`$${kartu.persamaan}$`} />
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label={`Pilihan jenis kartu ${nomor}`}>
        {(
          [
            ["plsv", "PLSV"],
            ["bukan", "Bukan PLSV"],
          ] as const
        ).map(([nilai, label]) => (
          <button
            key={nilai}
            type="button"
            aria-pressed={pilihanDipilih === nilai}
            disabled={sudah}
            onClick={() => onPilih(nilai)}
            className={`min-h-11 rounded-xl border-2 px-2 py-2 text-sm font-extrabold transition disabled:cursor-default ${
              pilihanDipilih === nilai
                ? tepat
                  ? "border-good bg-good text-white"
                  : "border-bad bg-bad text-white"
                : sudah
                  ? "border-line bg-white text-muted opacity-70"
                  : "border-line bg-white text-ink hover:border-brand/50 hover:bg-brand-soft/40"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {sudah ? (
        <div className="mt-3" aria-live="polite">
          <p className={`text-xs leading-relaxed font-semibold ${tepat ? "text-good" : "text-bad"}`}>
            {tepat ? "Tepat! " : "Belum tepat. "}
            <MathText text={kartu.penjelasan} />
          </p>
          {!tepat ? (
            <button
              type="button"
              onClick={onUlangi}
              className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-xl px-2 text-xs font-extrabold text-accent hover:underline"
            >
              <Icon name="refresh" size={14} />
              Ulangi
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
