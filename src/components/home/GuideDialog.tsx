import { useEffect, useRef, type RefObject } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../ui/Icon";

export const LANGKAH_PETUNJUK = [
  {
    icon: "book" as const,
    judul: "Pilih Topik Belajar",
    teks: "Mulai dari level yang terbuka. Selesaikan setiap level untuk membuka level berikutnya.",
  },
  {
    icon: "star" as const,
    judul: "Pelajari Materi dan Kerjakan Kuis",
    teks: "Tonton video, baca materi, coba eksplorasi, lalu kerjakan kuis untuk mendapatkan bintang.",
  },
  {
    icon: "practice" as const,
    judul: "Coba Latihan Mandiri",
    teks: "Pilih dunia cerita dan selesaikan soal melalui empat langkah: Pahami, Model, Selesaikan, dan Simpulan. Soal mencakup kelima topik, tetapi kamu tetap boleh mencoba meskipun belum menyelesaikan semuanya!",
  },
];

export function GuideDialog({
  open,
  onClose,
  triggerRef,
}: {
  open: boolean;
  onClose: () => void;
  triggerRef?: RefObject<HTMLButtonElement | null>;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const restoreFocusRef = useRef(true);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    previousFocusRef.current =
      triggerRef?.current ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    restoreFocusRef.current = true;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => closeRef.current?.focus(), 30);

    function padaTombol(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const items = Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.getClientRects().length > 0);
      if (items.length === 0) return;
      const pertama = items[0];
      const terakhir = items[items.length - 1];
      const aktif = document.activeElement as HTMLElement | null;
      if (!panelRef.current?.contains(aktif)) {
        event.preventDefault();
        pertama.focus();
        return;
      }
      if (event.shiftKey && aktif === pertama) {
        event.preventDefault();
        terakhir.focus();
      } else if (!event.shiftKey && aktif === terakhir) {
        event.preventDefault();
        pertama.focus();
      }
    }

    document.addEventListener("keydown", padaTombol);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", padaTombol);
      const previous = previousFocusRef.current;
      if (restoreFocusRef.current && previous?.isConnected) {
        window.setTimeout(() => {
          if (previous.isConnected) previous.focus();
        }, 0);
      }
    };
  }, [open, onClose, triggerRef]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 p-3 backdrop-blur-[2px] sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex min-h-full items-center justify-center">
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="petunjuk-beranda"
          className="home-paper animate-pop relative my-4 w-full max-w-md rounded-[1.6rem] border-2 border-[#d9cfb8] p-5 shadow-[8px_9px_0_rgb(15_23_42_/_0.12)] sm:p-6"
        >
          <span
            className="absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 -rotate-2 rounded-[2px] bg-[#f3d58a]/85 shadow-sm"
            aria-hidden="true"
          />

          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-black tracking-[0.16em] text-brand-dark uppercase">
                Petunjuk penggunaan
              </p>
              <h2
                id="petunjuk-beranda"
                className="mt-1 text-xl leading-tight font-black tracking-tight text-ink"
              >
                Cara Mainnya Singkat!
              </h2>
              <p className="mt-1 text-sm text-muted">
                Ikuti tiga langkah ini untuk memulai petualangan belajarmu.
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="btn min-h-10 min-w-11 shrink-0 rounded-xl border-[#d9cfb8] bg-white/70 px-2 text-slate-600 hover:bg-white"
              aria-label="Tutup petunjuk"
            >
              <Icon name="close" size={18} />
            </button>
          </div>

          <ol className="mt-4 space-y-2.5">
            {LANGKAH_PETUNJUK.map((langkah, index) => (
              <li
                key={langkah.judul}
                className="flex items-start gap-3 rounded-xl border border-[#e3dbc9] bg-white/75 px-3 py-2.5"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-white">
                  <Icon name={langkah.icon} size={17} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-ink">
                    <span className="mr-1.5 text-brand">{index + 1}.</span>
                    {langkah.judul}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    {langkah.teks}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-4">
            <p className="mb-2 text-center text-sm font-bold text-ink">Siap belajar?</p>
            <Link
              to="/topik"
              onClick={() => {
                restoreFocusRef.current = false;
                onClose();
              }}
              className="btn h-12 w-full justify-center whitespace-nowrap bg-brand text-sm text-white shadow-[0_3px_0_#115e59] hover:bg-brand-dark"
            >
              Yuk, mulai petualanganmu!
              <Icon name="arrow-right" size={17} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
