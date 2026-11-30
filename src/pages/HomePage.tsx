import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { GuideDialog } from "../components/home/GuideDialog";
import { Icon } from "../components/ui/Icon";

/** Ilustrasi belajar PLSV: timbangan di atas tumpukan buku, dengan simbol x dan angka melayang. */
function IlustrasiBelajar() {
  return (
    <svg viewBox="0 0 300 250" className="block h-auto w-full" role="img" aria-label="Timbangan PLSV di atas tumpukan buku">
      <text x="34" y="92" fontSize="64" fontWeight="900" fill="#0f766e" opacity="0.14" fontFamily="serif">x</text>
      <text x="236" y="84" fontSize="56" fontWeight="900" fill="#0f766e" opacity="0.14">+</text>
      <text x="226" y="222" fontSize="60" fontWeight="900" fill="#0f766e" opacity="0.14">=</text>

      <rect x="62" y="206" width="176" height="22" rx="6" fill="#0f766e" stroke="#2f2a24" strokeWidth="2.5" />
      <rect x="74" y="186" width="152" height="20" rx="6" fill="#f6c453" stroke="#2f2a24" strokeWidth="2.5" />
      <rect x="88" y="168" width="124" height="18" rx="6" fill="#f4a7b9" stroke="#2f2a24" strokeWidth="2.5" />

      <rect x="146" y="84" width="8" height="84" fill="#2f2a24" />
      <ellipse cx="150" cy="168" rx="34" ry="6" fill="#2f2a24" />

      <path d="M76 98 H224" stroke="#2f2a24" strokeWidth="6" strokeLinecap="round" />
      <circle cx="150" cy="92" r="9" fill="#f6c453" stroke="#2f2a24" strokeWidth="2.5" />

      <path d="M76 98 L50 134 M76 98 L102 134 M224 98 L198 134 M224 98 L250 134" stroke="#2f2a24" strokeWidth="2" />
      <path d="M36 134 H116 Q110 156 76 156 Q42 156 36 134Z" fill="#ffffff" stroke="#2f2a24" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M184 134 H264 Q258 156 224 156 Q190 156 184 134Z" fill="#ffffff" stroke="#2f2a24" strokeWidth="2.5" strokeLinejoin="round" />

      <rect x="44" y="116" width="28" height="20" rx="5" fill="#f6c453" stroke="#2f2a24" strokeWidth="2" />
      <text x="58" y="131" fontSize="14" fontWeight="900" fill="#2f2a24" textAnchor="middle">x</text>
      <rect x="78" y="116" width="26" height="20" rx="5" fill="#86cfa0" stroke="#2f2a24" strokeWidth="2" />
      <text x="91" y="131" fontSize="14" fontWeight="900" fill="#14532d" textAnchor="middle">3</text>
      <rect x="200" y="116" width="48" height="20" rx="5" fill="#ffffff" stroke="#2f2a24" strokeWidth="2" />
      <text x="224" y="131" fontSize="14" fontWeight="900" fill="#2f2a24" textAnchor="middle">7</text>

      <circle cx="40" cy="58" r="5" fill="#f6c453" />
      <circle cx="262" cy="46" r="4" fill="#f4a7b9" />
      <circle cx="270" cy="128" r="3" fill="#0f766e" />
    </svg>
  );
}

export function HomePage() {
  const [petunjukTerbuka, setPetunjukTerbuka] = useState(false);
  const guideButtonRef = useRef<HTMLButtonElement | null>(null);
  const tutupPetunjuk = useCallback(() => setPetunjukTerbuka(false), []);

  return (
    <div className="mx-auto w-full max-w-md pb-2 sm:max-w-xl lg:max-w-5xl">
      <div className="grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-12">
        <header className="pt-2 text-center lg:col-start-1 lg:row-start-1 lg:text-left">
          <p className="text-[11px] font-black tracking-[0.2em] text-brand-dark uppercase">
            Matematika · Kelas VII
          </p>
          <h1 className="mt-2 text-[2.3rem] leading-[1.02] font-black tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Belajar{" "}
            <span className="relative inline-block whitespace-nowrap text-brand">
              PLSV
              <svg
                viewBox="0 0 120 12"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-2.5 w-full text-[#f6c453]"
                fill="none"
                aria-hidden="true"
              >
                <path d="M3 8c25-5 51-6 78-3 20 2 30 2 36 0" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>{" "}
            setiap hari
          </h1>
          <p className="mt-3 text-sm font-semibold text-slate-500 lg:text-base">
            Langkah demi langkah.
          </p>
        </header>

        <section
          className="relative overflow-hidden rounded-[2.2rem] border-2 border-[#2f2a24] bg-[#d7f0ea] px-5 pt-6 pb-4 shadow-[6px_7px_0_#2f2a24] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:px-10 lg:pt-10 lg:pb-8"
          aria-label="Ilustrasi belajar"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, #0f766e 1px, transparent 0)",
              backgroundSize: "18px 18px",
            }}
            aria-hidden="true"
          />
          <div className="relative">
            <IlustrasiBelajar />
          </div>
        </section>

        <nav
          className="flex items-center gap-3 lg:col-start-1 lg:row-start-2 lg:max-w-md"
          aria-label="Menu utama"
        >
          <Link
            to="/topik"
            className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#2f2a24] bg-[#f6c453] text-base font-black text-ink shadow-[0_5px_0_#b98a2c] transition hover:-translate-y-0.5 hover:shadow-[0_6px_0_#b98a2c] active:translate-y-0.5 active:shadow-[0_2px_0_#b98a2c]"
          >
            Mulai Belajar
            <Icon name="arrow-right" size={20} />
          </Link>

          <Link
            to="/kelas"
            className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#2f2a24] bg-[#0f766e] text-base font-black text-white shadow-[0_5px_0_#0a4d47] transition hover:-translate-y-0.5 hover:shadow-[0_6px_0_#0a4d47] active:translate-y-0.5 active:shadow-[0_2px_0_#0a4d47]"
          >
            <Icon name="school" size={20} />
            Gabung Kelas
          </Link>
        </nav>

        <div className="flex justify-center lg:col-start-1 lg:row-start-3 lg:max-w-md">
          <button
            ref={guideButtonRef}
            type="button"
            onClick={() => setPetunjukTerbuka(true)}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#2f2a24] bg-white px-4 py-2 text-sm font-black text-ink shadow-[0_3px_0_#2f2a24] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <Icon name="help" size={18} />
            Petunjuk Penggunaan
          </button>
        </div>
      </div>

      <GuideDialog
        open={petunjukTerbuka}
        onClose={tutupPetunjuk}
        triggerRef={guideButtonRef}
      />
    </div>
  );
}
