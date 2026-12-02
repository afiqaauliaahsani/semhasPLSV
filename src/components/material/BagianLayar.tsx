import { useState, type CSSProperties } from "react";
import type { GambarBagianJenis, MateriBagian, TantanganBagian, Topik } from "../../content/types";
import { MathBlock, MathText } from "../math/MathText";
import { getTema } from "../topics/temaTopik";
import { DragGhost, DropSlot, useDragDrop, type DragController, type DragItem } from "../activities/dragDrop";
import { Feedback } from "../ui/Feedback";
import { KeranjangVisual } from "./KeranjangVisual";
import { GambarBagian, KartuContohPLSV, KartuKoefisien, KartuKonstanta, KartuRuas, KartuSuku } from "./GambarBagian";
import { Icon } from "../ui/Icon";
import { CobaNilai, LangkahInteraktif } from "./LangkahInteraktif";
import { KartuKebalikan } from "./KartuKebalikan";

/** Satu bagian materi tampil penuh di satu layar. */
export function BagianLayar({
  topik,
  bagian,
  nomor,
  total,
  onJawab,
  jawabanAwal,
}: {
  topik: Topik;
  bagian: MateriBagian;
  nomor: number;
  total: number;
  /** Dipanggil saat tantangan cepat sudah dijawab, dengan nomor pilihan yang dipilih. */
  onJawab?: (nilai: number) => void;
  /** Pilihan yang sudah pernah dijawab, supaya tetap tampil saat layar dibuka lagi. */
  jawabanAwal?: number;
}) {
  const tema = getTema(topik.nomor);

  return (
    <section
      aria-labelledby={`judul-bagian-${nomor}`}
      className="materi-reader relative overflow-hidden rounded-[1.75rem] border-2 border-[#e6ddc9] p-4 shadow-[4px_5px_0_#efe7d4] sm:p-6"
      style={
        {
          "--reader-accent": tema.aksen,
          "--reader-soft": tema.lembut,
        } as CSSProperties
      }
    >
      <span
        className={`pointer-events-none absolute -top-2 left-8 h-4 w-20 -rotate-2 rounded-[2px] shadow-sm sm:left-12 ${tema.tape}`}
        aria-hidden="true"
      />

      <p className="flex items-center gap-1.5 text-[10px] font-black tracking-[0.16em] uppercase text-[var(--reader-accent)]">
        <span className="reader-icon" aria-hidden="true">
          <Icon name="book" size={13} />
        </span>
        Baca singkat · Bagian {nomor} dari {total}
      </p>

      {bagian.gambar ? (
        <div className="mt-3">
          <GambarBagian jenis={bagian.gambar} judul={bagian.judul} />
        </div>
      ) : null}

      <div className="reader-page relative mt-3 grid gap-3">
        <div className="min-w-0">
          <h2
            id={`judul-bagian-${nomor}`}
            className="reader-title text-lg leading-snug font-black tracking-tight text-ink sm:text-xl"
          >
            {bagian.judul}
          </h2>
          {bagian.subjudul ? (
            <p className="mt-1 text-sm font-bold text-ink/70">{bagian.subjudul}</p>
          ) : null}
          <svg
            viewBox="0 0 160 10"
            preserveAspectRatio="none"
            className="reader-underline mt-1 h-2 w-36"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3 7c26-4 54-5 79-3 25 2 49 3 76 0"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="reader-copy min-w-0">
          {bagian.paragraf.map((paragraf, i) => {
            const penanda = /^\[gambar:(variabel|konstanta|koefisien|suku)\]$/.exec(paragraf);
            if (penanda) {
              return (
                <div key={i} className="my-3">
                  <GambarBagian jenis={penanda[1] as GambarBagianJenis} judul={bagian.judul} />
                </div>
              );
            }
            if (paragraf === "[kartu:konstanta]") {
              return (
                <div key={i} className="my-3">
                  <KartuKonstanta />
                </div>
              );
            }
            if (paragraf === "[kartu:suku]") {
              return (
                <div key={i} className="my-3">
                  <KartuSuku />
                </div>
              );
            }
            if (paragraf === "[kartu:contoh-plsv]") {
              return (
                <div key={i} className="my-3">
                  <KartuContohPLSV />
                </div>
              );
            }
            if (paragraf === "[kartu:kebalikan]") {
              return (
                <div key={i} className="my-3">
                  <KartuKebalikan />
                </div>
              );
            }
            if (paragraf === "[kartu:koefisien]") {
              return (
                <div key={i} className="my-3">
                  <KartuKoefisien />
                </div>
              );
            }
            const ruasSisip = /^\[kartu:ruas:(.+)\|(.+)\]$/.exec(paragraf);
            if (ruasSisip) {
              return (
                <div key={i} className="my-3">
                  <KartuRuas kiri={ruasSisip[1]} kanan={ruasSisip[2]} />
                </div>
              );
            }
            const langkahSisip = /^\[langkah:([a-z0-9-]+)\]$/.exec(paragraf);
            if (langkahSisip) {
              return (
                <div key={i} className="my-3">
                  <LangkahInteraktif id={langkahSisip[1]} />
                </div>
              );
            }
            const cobaSisip = /^\[coba:([a-z-]+)\]$/.exec(paragraf);
            if (cobaSisip) {
              return (
                <div key={i} className="my-3">
                  <CobaNilai id={cobaSisip[1]} />
                </div>
              );
            }
            const rumusSisip = /^\[rumus:(.+)\]$/.exec(paragraf);
            if (rumusSisip) {
              return (
                <div key={i} className="my-3">
                  <MathBlock tex={rumusSisip[1]} />
                </div>
              );
            }
            return (
              <p
                key={i}
                className={`reader-line ${i === 0 ? "is-lead" : ""}`}
                style={{ animationDelay: `${100 + i * 110}ms` }}
              >
                <MathText text={paragraf} />
              </p>
            );
          })}

          {bagian.rumus && bagian.rumus.length > 0 ? (
            <div className="reader-formula mt-3">
              {bagian.rumus.map((rumus, i) => (
                <MathBlock
                  key={i}
                  tex={rumus}
                  className={i > 0 ? "border-t border-line/70 pt-1" : ""}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {bagian.visual ? <KeranjangVisual visual={bagian.visual} /> : null}

      {bagian.tantangan ? (
        <Tantangan tantangan={bagian.tantangan} onJawab={onJawab} jawabanAwal={jawabanAwal} />
      ) : null}
    </section>
  );
}

/**
 * Tantangan cepat di akhir bagian. Jawaban diseret ke kotak lalu langsung dinilai.
 * Bisa juga dipilih lalu ditempatkan lewat ketukan atau keyboard.
 */
function Tantangan({
  tantangan,
  onJawab,
  jawabanAwal,
}: {
  tantangan: TantanganBagian;
  onJawab?: (nilai: number) => void;
  jawabanAwal?: number;
}) {
  const [pilihan, setPilihan] = useState<number | null>(jawabanAwal ?? null);
  const drag = useDragDrop((item) => {
    const nilai = Number(item.id);
    setPilihan(nilai);
    onJawab?.(nilai);
  });
  const benar = pilihan === tantangan.jawaban;
  const kartu: DragItem[] = tantangan.opsi.map((opsi, nomor) => ({
    id: String(nomor),
    label: opsi,
  }));

  return (
    <div className="mt-5 rounded-2xl border-2 border-dashed border-accent/50 bg-accent-soft/50 p-4">
      <p className="flex items-center gap-1.5 text-[11px] font-black tracking-[0.14em] text-accent uppercase">
        <Icon name="target" size={13} />
        Tantangan cepat
      </p>
      <p className="mt-1.5 text-sm font-extrabold text-ink">
        <MathText text={tantangan.pertanyaan} />
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <DropSlot
          id="jawaban"
          drag={drag}
          ariaLabel="Kotak jawaban"
          status={pilihan === null ? null : benar ? "correct" : "wrong"}
          disabled={pilihan !== null}
          emptyHint="Seret jawaban ke sini"
          className="min-h-14 rounded-2xl bg-white"
        >
          {pilihan !== null ? (
            <span className="block px-2 py-2 text-center text-sm font-extrabold text-ink">
              <MathText text={tantangan.opsi[pilihan]} />
            </span>
          ) : undefined}
        </DropSlot>

        {pilihan === null ? (
          <div className="flex flex-wrap content-start gap-2">
            {kartu.map((item) => (
              <KartuJawaban key={item.id} item={item} drag={drag} />
            ))}
          </div>
        ) : null}
      </div>

      <DragGhost item={drag.dragging} position={drag.ghost} />

      {pilihan !== null ? (
        <div className="mt-3">
          <Feedback
            tone={benar ? "correct" : "wrong"}
            title={benar ? "Tepat!" : "Belum tepat, ayo coba lagi."}
          >
            <MathText
              text={
                benar
                  ? tantangan.pembahasan
                  : (tantangan.petunjuk ?? "Coba ingat kembali konsep pada materi di atas, lalu pilih jawaban yang lain.")
              }
            />
          </Feedback>
          {!benar ? (
            <button
              type="button"
              onClick={() => setPilihan(null)}
              className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-extrabold text-accent hover:underline"
            >
              <Icon name="refresh" size={15} />
              Coba lagi
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function KartuJawaban({ item, drag }: { item: DragItem; drag: DragController }) {
  const dipilih = drag.selected?.id === item.id;
  return (
    <button
      type="button"
      className={`chip touch-none select-none ${dipilih ? "chip-selected" : ""}`}
      onPointerDown={drag.beginDrag(item)}
      onClick={() => drag.selectItem(item)}
      aria-pressed={dipilih}
      aria-label={`${item.label}. Tekan untuk memilih, atau seret ke kotak jawaban.`}
    >
      <MathText text={item.label} />
    </button>
  );
}
