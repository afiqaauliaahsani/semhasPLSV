import { Button } from "../ui/Button";
import { Icon, type IconName } from "../ui/Icon";
import { konteksList } from "../../content";
import type { SoalLatihan } from "../../content/types";
import { konteksVars } from "./konteksStyle";
import type { RingkasanLatihan } from "./PracticeSession";

const BARIS: { label: string; ikon: IconName; ambil: (r: RingkasanLatihan) => string }[] =
  [
    {
      label: "Pahami",
      ikon: "target",
      ambil: (ringkasan) => ringkasan.variabel,
    },
    {
      label: "Model",
      ikon: "practice",
      ambil: (ringkasan) => ringkasan.model,
    },
    {
      label: "Nilai x",
      ikon: "scale",
      ambil: (ringkasan) => ringkasan.x,
    },
    {
      label: "Kesimpulan",
      ikon: "check",
      ambil: (ringkasan) => ringkasan.kesimpulan,
    },
  ];

export function PracticeFinish({
  soal,
  soalKe,
  ringkasan,
  jumlahRiwayat,
  onNew,
  onExit,
  onShowHistory,
}: {
  soal: SoalLatihan;
  soalKe: number;
  ringkasan: RingkasanLatihan;
  jumlahRiwayat: number;
  onNew: () => void;
  onExit: () => void;
  onShowHistory: () => void;
}) {
  const info = konteksList.find((item) => item.id === soal.konteks);
  const ikon = (info?.ikon ?? "practice") as IconName;

  return (
    <div className="practice-finish">
      <section
        className="practice-finish-hero"
        style={konteksVars(soal.konteks)}
      >
        <span className="practice-finish-tape" aria-hidden="true" />
        <span className="practice-finish-spark practice-finish-spark-1" aria-hidden="true">
          <Icon name="sparkles" size={18} />
        </span>
        <span className="practice-finish-spark practice-finish-spark-2" aria-hidden="true">
          <Icon name="sparkles" size={13} />
        </span>
        <span className="practice-finish-medal" aria-hidden="true">
          <Icon name="trophy" size={34} />
        </span>
        <h1 className="practice-finish-title">Cerita selesai!</h1>
        <div className="practice-finish-stats">
          <span>
            <Icon name="practice" size={13} />
            4/4 langkah
          </span>
          <span>
            <Icon name={ikon} size={13} />
            {info?.nama ?? soal.konteks}
          </span>
          <span>
            <Icon name="infinity" size={13} />
            Soal ke-{soalKe}
          </span>
        </div>
      </section>

      <section
        className="practice-finish-body"
        aria-labelledby="ringkasan-judul"
      >
        <div className="practice-finish-body-head">
          <h2 id="ringkasan-judul">Jawabanmu</h2>
          <span className="practice-finish-check">
            <Icon name="check" size={13} />
            Semua tepat
          </span>
        </div>

        <ol className="practice-recap">
          {BARIS.map((baris, index) => (
            <li key={baris.label} className="practice-recap-row">
              <span className="practice-recap-number" aria-hidden="true">
                {index + 1}
              </span>
              <span className="practice-recap-icon" aria-hidden="true">
                <Icon name={baris.ikon} size={15} />
              </span>
              <span className="min-w-0">
                <span className="practice-recap-label">{baris.label}</span>
                <span className="practice-recap-value">
                  {baris.ambil(ringkasan) || "—"}
                </span>
              </span>
            </li>
          ))}
        </ol>

        <div className="practice-finish-actions">
          <Button onClick={onNew}>
            <Icon name="refresh" size={18} />
            Soal baru
          </Button>
          <Button variant="secondary" onClick={onExit}>
            <Icon name="arrow-left" size={17} />
            Pilih dunia
          </Button>
          <Button variant="ghost" onClick={onShowHistory}>
            <Icon name="clock" size={17} />
            Riwayat
          </Button>
        </div>

        <p className="practice-saved">
          <Icon name="check" size={14} />
          Tersimpan di riwayat · {jumlahRiwayat} soal
        </p>
      </section>
    </div>
  );
}
