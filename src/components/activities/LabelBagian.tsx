import { useEffect, useMemo, useState } from "react";
import type { EksplorasiLabelBagian } from "../../content/types";
import { MathText } from "../math/MathText";
import { Button } from "../ui/Button";
import { Feedback } from "../ui/Feedback";
import {
  DragGhost,
  DragInstructions,
  DraggableChip,
  DropSlot,
  useDragDrop,
  type DragItem,
} from "./dragDrop";

type Status = "correct" | "wrong" | null;

export function LabelBagian({ data }: { data: EksplorasiLabelBagian }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const labelById = useMemo(
    () => new Map(data.label.map((label) => [label.id, label])),
    [data.label],
  );
  const segmenById = useMemo(
    () => new Map(data.segmen.map((segmen) => [segmen.id, segmen])),
    [data.segmen],
  );

  const drag = useDragDrop((item, targetId) => {
    const target = segmenById.get(targetId);
    if (!target) return;
    setAnswers((current) => ({ ...current, [targetId]: item.id }));
  });

  // Contoh gerak: satu label di bank dan satu kotak yang cocok dengannya, diulang terus
  // sampai siswa mengisi kotak itu sendiri.
  const contoh = useMemo(() => {
    for (const segmen of data.segmen) {
      const label = data.label.find((item) => item.peran === segmen.peran);
      if (label) return { segmenId: segmen.id, labelId: label.id, teks: label.teks };
    }
    return null;
  }, [data.segmen, data.label]);

  // Contoh gerak berhenti begitu siswa pernah memilih label atau mengisi kotak,
  // dan tidak kembali walaupun tombol Ulangi ditekan.
  const [sudahMencoba, setSudahMencoba] = useState(false);
  useEffect(() => {
    if (!sudahMencoba && (Object.keys(answers).length > 0 || drag.selected)) {
      setSudahMencoba(true);
    }
  }, [answers, drag.selected, sudahMencoba]);

  const semuaTerisi = data.segmen.every((segmen) => Boolean(answers[segmen.id]));
  const semuaBenar =
    semuaTerisi &&
    data.segmen.every((segmen) => {
      const jawaban = labelById.get(answers[segmen.id] ?? "");
      return jawaban?.peran === segmen.peran;
    });

  // Hasil langsung terlihat setiap kali label dipasang atau dihapus, tanpa tombol cek.
  const pesan = !semuaTerisi
    ? null
    : semuaBenar
      ? {
          tone: "correct" as const,
          title: "Tepat! Semua bagian sudah dilabeli dengan benar.",
          isi: data.pembahasan,
        }
      : {
          tone: "wrong" as const,
          title: "Belum tepat. Periksa bagian yang merah.",
          isi: "Ingat: huruf adalah variabel, angka pengali huruf adalah koefisien, dan angka yang berdiri sendiri adalah konstanta.",
        };

  function ulangi() {
    setAnswers({});
    drag.clearSelection();
  }

  function statusUntuk(segmenId: string): Status {
    const segmen = segmenById.get(segmenId);
    const jawaban = labelById.get(answers[segmenId] ?? "");
    if (!segmen || !jawaban) return null;
    return jawaban.peran === segmen.peran ? "correct" : "wrong";
  }

  return (
    <div>
      <DragInstructions>
        ketuk label, lalu ketuk kotak di bentuk aljabar yang cocok.
      </DragInstructions>

      <div className="mb-4 rounded-2xl border border-line bg-white p-4">
        <p className="mb-3 text-xs font-extrabold tracking-wide text-brand uppercase">
          Bank label
        </p>
        <div className="flex flex-wrap gap-2">
          {data.label.map((label) => {
            const sedangContoh =
              contoh !== null &&
              contoh.labelId === label.id &&
              !answers[contoh.segmenId] &&
              !sudahMencoba;
            return (
              <span
                key={label.id}
                className={sedangContoh ? "demo-bank relative" : undefined}
              >
                <DraggableChip
                  item={{ id: label.id, label: label.teks }}
                  drag={drag}
                />
                {sedangContoh ? (
                  <span
                    aria-hidden="true"
                    className="demo-tangan pointer-events-none absolute -top-5 -right-3 text-xl leading-none"
                  >
                    👆
                  </span>
                ) : null}
              </span>
            );
          })}
        </div>
        <p className="mt-2 min-h-5 text-xs font-semibold text-muted" aria-live="polite">
          {drag.selected
            ? `Label "${drag.selected.label}" sudah dipilih. Sekarang ketuk kotak di bentuk aljabar yang cocok.`
            : ""}
        </p>
      </div>

      <div className="mb-4 rounded-2xl border border-line bg-slate-50 p-4">
        <p className="mb-3 text-xs font-extrabold tracking-wide text-brand uppercase">
          Bentuk aljabar
        </p>
        <p className="mb-3 text-center text-2xl font-black text-ink">{data.persamaan}</p>
        <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-3 sm:gap-x-2">
          {data.potongan.map((potongan, index) => {
            if (!potongan.segmenId) {
              return (
                <span
                  key={`${potongan.teks}-${index}`}
                  className="px-0.5 text-2xl font-extrabold text-muted"
                  aria-hidden="true"
                >
                  {potongan.teks}
                </span>
              );
            }
            const segmenId = potongan.segmenId;
            const segmen = segmenById.get(segmenId);
            const label = labelById.get(answers[segmenId] ?? "");
            if (!segmen) return null;
            return (
              <DropSlot
                key={segmenId}
                id={segmenId}
                drag={drag}
                status={statusUntuk(segmenId)}
                ariaLabel={`Bagian ${segmen.teks}${
                  label ? `, saat ini berlabel ${label.teks}` : ", belum berlabel"
                }`}
                className="inline-flex w-[70px] flex-col items-center justify-center gap-0.5 px-1 py-2 align-middle"
                onClear={() =>
                  setAnswers((current) => {
                    const next = { ...current };
                    delete next[segmenId];
                    return next;
                  })
                }
              >
                <span className="text-2xl font-extrabold leading-none text-ink">
                  {segmen.teks}
                </span>
                {label ? (
                  <span className="max-w-full truncate rounded-full bg-brand-soft px-1.5 py-0.5 text-[10px] font-bold text-brand-dark">
                    {label.teks}
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold text-slate-400">
                    isi di sini
                  </span>
                )}
              </DropSlot>
            );
          })}
        </div>
      </div>

      <p className="-mt-2 mb-4 text-center text-xs text-muted">
        Salah pasang? Ketuk dua kali label di kotak itu untuk menghapusnya.
      </p>

      <div className="mb-4 flex flex-wrap gap-2">
        <Button variant="secondary" onClick={ulangi}>
          Ulangi
        </Button>
      </div>

      {pesan ? (
        <Feedback tone={pesan.tone} title={pesan.title}>
          <MathText text={pesan.isi} />
        </Feedback>
      ) : null}

      <DragGhost item={drag.dragging} position={drag.ghost} />
    </div>
  );
}
