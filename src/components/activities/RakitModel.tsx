import { useMemo, useState } from "react";
import type { EksplorasiRakitModel } from "../../content/types";
import { formatNumber } from "../../lib/format";
import { MathText } from "../math/MathText";
import { Button } from "../ui/Button";
import { Feedback } from "../ui/Feedback";
import { Icon } from "../ui/Icon";
import {
  DragGhost,
  DragInstructions,
  DraggableChip,
  DropSlot,
  useDragDrop,
} from "./dragDrop";

type SlotId = "a" | "b" | "c";
type Status = "correct" | "wrong" | null;

export function RakitModel({ data }: { data: EksplorasiRakitModel }) {
  const [answers, setAnswers] = useState<Partial<Record<SlotId, string>>>({});
  const [checked, setChecked] = useState(false);
  const [pesan, setPesan] = useState<
    { tone: "correct" | "wrong" | "info"; title: string; isi?: string } | null
  >(null);

  const pilihanById = useMemo(
    () => new Map(data.pilihan.map((pilihan) => [pilihan.id, pilihan])),
    [data.pilihan],
  );

  const usedChoiceIds = useMemo(
    () => new Set(Object.values(answers).filter(Boolean) as string[]),
    [answers],
  );

  const drag = useDragDrop((item, targetId) => {
    if (targetId !== "a" && targetId !== "b" && targetId !== "c") return;
    setAnswers((current) => ({ ...current, [targetId]: item.id }));
    setChecked(false);
    setPesan(null);
  });

  const semuaTerisi = data.slot.every((slot) => Boolean(answers[slot.id]));

  const nilai = (slotId: SlotId): number | undefined => {
    const pilihan = pilihanById.get(answers[slotId] ?? "");
    return pilihan?.nilai;
  };

  function cek() {
    if (!semuaTerisi) {
      setPesan({
        tone: "info",
        title: "Masih ada kotak yang kosong.",
        isi: "Isi ketiga kotak agar model matematika lengkap.",
      });
      return;
    }
    setChecked(true);
    const semuaBenar = data.slot.every(
      (slot) => nilai(slot.id) === data.jawaban[slot.id],
    );
    setPesan(
      semuaBenar
        ? {
            tone: "correct",
            title: "Tepat! Model matematikanya sudah sesuai cerita.",
            isi: data.pembahasan,
          }
        : {
            tone: "wrong",
            title: "Belum tepat. Periksa kotak yang merah.",
            isi: "Cari kelompok yang jumlahnya sama, tambahan yang berdiri sendiri, lalu total keseluruhan.",
          },
    );
  }

  function ulangi() {
    setAnswers({});
    setChecked(false);
    setPesan(null);
    drag.clearSelection();
  }

  function statusUntuk(slotId: SlotId): Status {
    if (!checked) return null;
    const terpilih = nilai(slotId);
    if (terpilih === undefined) return "wrong";
    return terpilih === data.jawaban[slotId] ? "correct" : "wrong";
  }

  const a = nilai("a");
  const b = nilai("b");
  const c = nilai("c");
  const previewLengkap = a !== undefined && b !== undefined && c !== undefined;

  return (
    <div>
      <DragInstructions>
        seret angka, atau ketuk angka lalu kotaknya.
      </DragInstructions>

      <div className="mb-4 rounded-2xl border border-line bg-white p-4">
        <p className="mb-2 text-xs font-extrabold tracking-wide text-brand uppercase">
          Cerita
        </p>
        <p className="text-[15px] leading-relaxed text-ink">{data.cerita}</p>
      </div>

      <div className="mb-4 rounded-2xl border border-line bg-slate-50 p-4">
        <p className="mb-3 text-xs font-extrabold tracking-wide text-brand uppercase">
          Susun model
        </p>
        <div className="flex flex-wrap items-start justify-center gap-1">
          {data.slot.map((slot, index) => {
            const pilihan = pilihanById.get(answers[slot.id] ?? "");
            return (
              <div key={slot.id} className="flex items-start gap-1">
                {index === 1 ? (
                  <span className="mt-8 px-0.5 text-lg font-extrabold text-muted">+</span>
                ) : null}
                {index === 2 ? (
                  <span className="mt-8 px-0.5 text-lg font-extrabold text-muted">=</span>
                ) : null}
                <div className="flex w-[82px] flex-col items-center gap-1">
                  <span className="text-center text-[10px] font-bold uppercase tracking-wide text-muted">
                    {slot.label}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <DropSlot
                      id={slot.id}
                      drag={drag}
                      status={statusUntuk(slot.id)}
                      ariaLabel={`Kotak ${slot.label}${
                        pilihan ? `, saat ini ${pilihan.teks}` : ", masih kosong"
                      }`}
                      onClear={() => {
                        setAnswers((current) => {
                          const next = { ...current };
                          delete next[slot.id];
                          return next;
                        });
                        setChecked(false);
                        setPesan(null);
                      }}
                      className="flex min-h-[52px] w-[62px] items-center justify-center px-1"
                    >
                      {pilihan ? (
                        <span className="text-base font-extrabold text-brand-dark">
                          {pilihan.teks}
                        </span>
                      ) : (
                        <span className="text-lg font-extrabold text-slate-300">?</span>
                      )}
                    </DropSlot>
                    {slot.id === "a" ? (
                      <span className="text-lg font-extrabold text-ink">x</span>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-dashed border-brand/30 bg-white px-3 py-2 text-center">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted">
            Pratinjau model
          </p>
          <p className="text-lg font-extrabold text-ink">
            {previewLengkap
              ? `${a}x + ${formatNumber(b)} = ${formatNumber(c)}`
              : "lengkapi kotak untuk melihat model"}
          </p>
        </div>
      </div>

      <div className="mb-4 rounded-2xl border border-line bg-white p-4">
        <p className="mb-3 text-xs font-extrabold tracking-wide text-brand uppercase">
          Bank angka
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
            : "Ketuk angka, lalu kotaknya."}
        </p>
      </div>

      <details className="mb-4 rounded-xl border border-accent/15 bg-accent-soft/50">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 px-3 text-xs font-bold text-accent">
          <Icon name="bulb" size={15} />
          Butuh petunjuk?
        </summary>
        <p className="px-3 pb-2.5 text-xs leading-relaxed text-accent">
          Kelompok yang jumlahnya sama menjadi koefisien x. Tambahan tetap menjadi
          konstanta di kiri, total menjadi konstanta di kanan.
        </p>
      </details>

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
