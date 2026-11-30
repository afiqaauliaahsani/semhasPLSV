import { useMemo, useState } from "react";
import type { EksplorasiPasangkan } from "../../content/types";
import { MathText } from "../math/MathText";
import { Button } from "../ui/Button";
import { Feedback } from "../ui/Feedback";
import {
  DragGhost,
  DragInstructions,
  DraggableChip,
  DropSlot,
  useDragDrop,
} from "./dragDrop";

type Status = "correct" | "wrong" | null;

export function Pasangkan({ data }: { data: EksplorasiPasangkan }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [pesan, setPesan] = useState<
    { tone: "correct" | "wrong" | "info"; title: string; isi?: string } | null
  >(null);

  const pilihanById = useMemo(
    () => new Map(data.pilihan.map((pilihan) => [pilihan.id, pilihan])),
    [data.pilihan],
  );
  const soalById = useMemo(
    () => new Map(data.soal.map((soal) => [soal.id, soal])),
    [data.soal],
  );

  const usedChoiceIds = useMemo(
    () => new Set(Object.values(answers)),
    [answers],
  );

  const drag = useDragDrop((item, targetId) => {
    const soal = soalById.get(targetId);
    if (!soal) return;
    setAnswers((current) => ({ ...current, [targetId]: item.id }));
    setChecked(false);
    setPesan(null);
  });

  const semuaTerisi = data.soal.every((soal) => Boolean(answers[soal.id]));

  function cek() {
    if (!semuaTerisi) {
      setPesan({
        tone: "info",
        title: "Masih ada pasangan yang kosong.",
        isi: "Pasangkan setiap bentuk aljabar dengan hasil penyederhanaannya.",
      });
      return;
    }
    setChecked(true);
    const semuaBenar = data.soal.every((soal) => {
      const pilihan = pilihanById.get(answers[soal.id] ?? "");
      return pilihan?.teks === soal.jawaban;
    });
    setPesan(
      semuaBenar
        ? {
            tone: "correct",
            title: "Tepat! Semua pasangan sudah benar.",
            isi: data.pembahasan,
          }
        : {
            tone: "wrong",
            title: "Belum tepat. Periksa pasangan yang merah.",
            isi: "Gabungkan hanya suku yang sejenis. Kartu yang salah bisa diganti dengan kartu lain.",
          },
    );
  }

  function ulangi() {
    setAnswers({});
    setChecked(false);
    setPesan(null);
    drag.clearSelection();
  }

  function statusUntuk(soalId: string): Status {
    if (!checked) return null;
    const soal = soalById.get(soalId);
    const pilihan = pilihanById.get(answers[soalId] ?? "");
    if (!soal || !pilihan) return "wrong";
    return pilihan.teks === soal.jawaban ? "correct" : "wrong";
  }

  return (
    <div>
      <DragInstructions>
        seret hasil, atau ketuk kartu lalu kotaknya.
      </DragInstructions>

      <div className="mb-4 rounded-2xl border border-line bg-white p-4">
        <p className="mb-3 text-xs font-extrabold tracking-wide text-brand uppercase">
          Bank hasil
        </p>
        <div className="flex flex-wrap gap-2">
          {data.pilihan.map((pilihan) => (
            <DraggableChip
              key={pilihan.id}
              item={{ id: pilihan.id, label: pilihan.teks }}
              drag={drag}
              used={usedChoiceIds.has(pilihan.id)}
            />
          ))}
        </div>
        <p className="mt-2 min-h-5 text-xs font-semibold text-muted" aria-live="polite">
          {drag.selected
            ? `Dipilih: ${drag.selected.label}. Ketuk kotaknya.`
            : "Ketuk kartu, lalu kotaknya."}
        </p>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        {data.soal.map((soal, index) => {
          const pilihan = pilihanById.get(answers[soal.id] ?? "");
          return (
            <div
              key={soal.id}
              className="rounded-2xl border border-line bg-white p-3"
            >
              <div className="mb-2 flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-soft text-xs font-extrabold text-brand-dark">
                  {index + 1}
                </span>
                <MathText
                  text={`$${soal.ekspresi}$`}
                  className="text-lg font-bold text-ink"
                />
              </div>
              <DropSlot
                id={soal.id}
                drag={drag}
                status={statusUntuk(soal.id)}
                ariaLabel={`Hasil untuk ${soal.ekspresi}${
                  pilihan ? `, saat ini ${pilihan.teks}` : ", masih kosong"
                }`}
                onClear={() => {
                  setAnswers((current) => {
                    const next = { ...current };
                    delete next[soal.id];
                    return next;
                  });
                  setChecked(false);
                  setPesan(null);
                }}
                className="flex min-h-[52px] items-center justify-center"
              >
                {pilihan ? (
                  <span className="px-2 py-1">
                    <MathText
                      text={`$${pilihan.teks}$`}
                      className="text-lg font-extrabold text-brand-dark"
                    />
                  </span>
                ) : null}
              </DropSlot>
            </div>
          );
        })}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <Button onClick={cek} disabled={checked && pesan?.tone === "correct"}>
          Cek Jawaban
        </Button>
        <Button variant="secondary" onClick={ulangi}>
          Ulangi
        </Button>
      </div>

      {pesan ? (
        <Feedback tone={pesan.tone} title={pesan.title}>
          {pesan.isi ? <MathText text={pesan.isi} /> : null}
        </Feedback>
      ) : null}

      <DragGhost item={drag.dragging} position={drag.ghost} />
    </div>
  );
}
