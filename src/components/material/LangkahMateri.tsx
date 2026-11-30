import { useRef, useState, type ReactNode } from "react";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

export interface Langkah {
  id: string;
  kelompok: string;
  judul: string;
  /**
   * `tandai` menyatakan langkah sudah dikerjakan, sekaligus menyimpan nilai jawaban.
   * `nilaiAwal` adalah jawaban yang tersimpan saat siswa kembali ke langkah ini.
   */
  konten: (tandai: (nilai?: number) => void, nilaiAwal?: number) => ReactNode;
  /** Bila ada, langkah wajib dikerjakan dulu sebelum "Berikutnya" bisa dipakai. */
  wajib?: string;
}

/**
 * Menampilkan satu langkah materi per layar, dengan tombol sebelumnya dan berikutnya.
 * Di langkah terakhir, `akhir` menggantikan tombol berikutnya.
 */
export function LangkahMateri({
  langkah,
  akhir,
  bebas = false,
  indeksAwal = 0,
}: {
  langkah: Langkah[];
  akhir?: ReactNode;
  /** Bila true, langkah wajib tidak dikunci. Dipakai saat topik sudah tuntas dan hanya diulang. */
  bebas?: boolean;
  /** Langkah yang pertama kali dibuka, misalnya eksplorasi saat kembali dari kuis. */
  indeksAwal?: number;
}) {
  const [indeks, setIndeks] = useState(indeksAwal);
  /** Langkah yang sudah dikerjakan, beserta nilai jawabannya (0 bila tidak ada jawaban). */
  const [tuntas, setTuntas] = useState<Record<string, number>>({});
  const area = useRef<HTMLDivElement>(null);
  const aktif = langkah[Math.min(indeks, langkah.length - 1)];
  const terakhir = indeks === langkah.length - 1;
  const terkunci = !bebas && Boolean(aktif.wajib) && !(aktif.id in tuntas);

  function pindah(ke: number) {
    setIndeks(ke);
    area.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }

  function tandai(id: string, nilai = 0) {
    setTuntas((sekarang) => (id in sekarang ? sekarang : { ...sekarang, [id]: nilai }));
  }

  return (
    <div ref={area} className="mt-5 scroll-mt-20">
      <div className="rounded-[1.5rem] border-2 border-[#2f2a24] bg-white p-3.5 shadow-[3px_4px_0_rgb(47_42_36_/_0.14)] sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-black tracking-[0.14em] text-brand-dark uppercase">
            Langkah {indeks + 1} dari {langkah.length} · {aktif.kelompok}
          </p>
          <span className="text-xs font-black text-slate-500">
            {Math.round(((indeks + 1) / langkah.length) * 100)}%
          </span>
        </div>
        <div className="mt-2.5 flex gap-1" aria-hidden="true">
          {langkah.map((item, i) => (
            <span
              key={item.id}
              className={`h-2 flex-1 rounded-full transition-colors ${
                i < indeks ? "bg-good" : i === indeks ? "bg-brand" : "bg-[#e7dfcc]"
              }`}
            />
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          Langkah {indeks + 1}: {aktif.judul}
        </p>
      </div>

      <div key={aktif.id} className="animate-rise mt-4" id={`langkah-${aktif.id}`}>
        {aktif.konten((nilai) => tandai(aktif.id, nilai), tuntas[aktif.id])}
      </div>

      {terkunci && !terakhir ? (
        <p
          role="status"
          className="mt-4 flex items-center gap-2 rounded-xl border-2 border-dashed border-accent/50 bg-accent-soft/60 px-3 py-2 text-sm font-extrabold text-accent"
        >
          <Icon name="lock" size={15} />
          {aktif.wajib}
        </p>
      ) : null}

      <div className="mt-5 flex items-center justify-between gap-2">
        <Button
          variant="secondary"
          disabled={indeks === 0}
          onClick={() => pindah(Math.max(0, indeks - 1))}
          className="min-w-28 bg-white"
        >
          <Icon name="arrow-left" size={16} />
          Sebelumnya
        </Button>
        {terakhir ? (
          akhir ?? <span className="text-xs font-bold text-slate-500">Langkah terakhir</span>
        ) : (
          <Button
            disabled={terkunci}
            onClick={() => pindah(Math.min(langkah.length - 1, indeks + 1))}
            className="min-w-28"
          >
            Berikutnya
            <Icon name="arrow-right" size={16} />
          </Button>
        )}
      </div>
    </div>
  );
}
