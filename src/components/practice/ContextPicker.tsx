import { useEffect, useRef, useState, type CSSProperties } from "react";
import { konteksList } from "../../content";
import type { KonteksId } from "../../content/types";
import { KONTEKS_STYLE, konteksVars } from "./konteksStyle";
import { Icon, type IconName } from "../ui/Icon";

export function ContextPicker({ onPick }: { onPick: (id: KonteksId) => void }) {
  const [mengocok, setMengocok] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  function acak() {
    if (mengocok) return;

    const pilihan =
      konteksList[Math.floor(Math.random() * konteksList.length)];
    if (!pilihan) return;

    const kurangiGerak =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (kurangiGerak) {
      onPick(pilihan.id);
      return;
    }

    setMengocok(true);
    timer.current = window.setTimeout(() => onPick(pilihan.id), 620);
  }

  return (
    <div>
      <section className="practice-hero practice-hero-in relative overflow-hidden rounded-[2rem] border border-[#ded6c3] px-4 pt-6 pb-4 shadow-[0_2px_0_#e7dfcf,0_28px_60px_-42px_rgba(15,23,42,0.45)] sm:px-7 sm:pt-7 sm:pb-5">
        <span
          className="absolute -top-2 left-8 h-5 w-24 -rotate-2 rounded-[2px] bg-[#f3d58a]/85 shadow-sm sm:left-12"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-16 -right-10 h-44 w-44 rounded-full bg-brand-soft/40"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 -left-12 h-36 w-36 rounded-full bg-accent-soft/45"
          aria-hidden="true"
        />

        <div className="relative grid gap-5 sm:grid-cols-[minmax(0,1fr)_16rem] sm:items-center sm:gap-6 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-8">
          <div>
            <span className="inline-flex -rotate-1 items-center gap-1.5 rounded-md border border-[#e7d9b8] bg-[#fff3cf] px-2.5 py-1 text-[10px] font-black tracking-[0.14em] text-[#8a5a12] uppercase shadow-[0_2px_0_#eadbb5]">
              <Icon name="practice" size={12} />
              Latihan Mandiri
            </span>

            <h1 className="mt-3 text-[2rem] leading-[1.03] font-black tracking-tight text-ink sm:text-4xl lg:text-[2.7rem]">
              Pilih konteks{" "}
              <span className="relative inline-block text-brand">
                cerita
                <svg
                  viewBox="0 0 160 12"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1.5 left-0 h-2.5 w-full text-accent/60"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8c25-5 51-6 78-4 25 2 49 4 76 1"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    className="practice-title-underline"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-2.5 max-w-md text-[13px] font-bold tracking-wide text-slate-500 sm:text-sm">
              Delapan dunia. Soal baru tanpa batas.
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {[
                { teks: "8 dunia", ikon: "sparkles" as IconName },
                { teks: "Soal tanpa batas", ikon: "infinity" as IconName },
                { teks: "4 langkah", ikon: "practice" as IconName },
              ].map((item) => (
                <span key={item.teks} className="practice-stat">
                  <Icon name={item.ikon} size={12} />
                  {item.teks}
                </span>
              ))}
            </div>
          </div>

          <div className="relative">
            <span
              className="pointer-events-none absolute -top-4 -right-1 hidden text-accent/60 sm:block"
              aria-hidden="true"
            >
              <Icon name="sparkles" size={20} />
            </span>

            <button
              type="button"
              onClick={acak}
              disabled={mengocok}
              aria-busy={mengocok}
              aria-label="Pilih konteks acak"
              className={`practice-shuffle group relative flex w-full items-center gap-3 rounded-[1.3rem] border-2 border-dashed border-[#d9cfb8] bg-[#fffdf8]/95 p-3 text-left shadow-[3px_4px_0_#efe7d4] ${
                mengocok ? "is-shuffling" : ""
              }`}
            >
              <span className="practice-deck shrink-0" aria-hidden="true">
                {(["run", "food", "music"] as IconName[]).map((ikon, index) => (
                  <span
                    key={ikon}
                    className={`practice-deck-card practice-deck-card-${index + 1}`}
                  >
                    <Icon name={ikon} size={19} />
                  </span>
                ))}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[9px] font-black tracking-[0.15em] text-accent uppercase">
                  {mengocok ? "Mengocok..." : "Pilih acak"}
                </span>
                <span className="mt-0.5 block text-sm font-black tracking-tight whitespace-nowrap text-ink sm:text-[15px]">
                  Kejutkan aku
                </span>
              </span>

              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#e7dfcf] bg-white text-brand transition group-hover:border-brand/30 group-hover:bg-brand-soft">
                <Icon name="sparkles" size={16} />
              </span>
            </button>

            <p className="sr-only" aria-live="polite">
              {mengocok ? "Mengocok cerita." : ""}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="daftar-dunia" className="mt-5">
        <div className="mb-2.5 flex items-end justify-between gap-3">
          <h2
            id="daftar-dunia"
            className="flex items-center gap-1.5 text-sm font-black tracking-tight text-ink"
          >
            <Icon name="sparkles" size={15} className="text-accent" />
            Pilih dunia cerita
          </h2>
          <span className="text-[11px] font-bold text-slate-400">
            8 pilihan
          </span>
        </div>

        <ul className="grid list-none grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {konteksList.map((item, index) => {
            const dunia = KONTEKS_STYLE[item.id];

            return (
              <li
                key={item.id}
                className="practice-world-wrap"
                style={
                  { "--practice-delay": `${index * 55}ms` } as CSSProperties
                }
              >
                <button
                  type="button"
                  onClick={() => onPick(item.id)}
                  aria-label={`${item.nama}: ${dunia.cue}. Soal tanpa batas, 4 langkah.`}
                  className="practice-world"
                  style={konteksVars(item.id)}
                >
                  <span className="practice-world-inner relative z-10 flex h-full flex-col">
                    <span className="flex items-start justify-between gap-2">
                      <span className="practice-world-icon" aria-hidden="true">
                        <Icon name={item.ikon as IconName} size={23} />
                      </span>
                      <span className="practice-world-infinity" aria-hidden="true">
                        <Icon name="infinity" size={17} />
                      </span>
                    </span>

                    <span className="practice-world-name mt-3 block">
                      {item.nama}
                    </span>
                    <span className="practice-world-cue mt-0.5 block">
                      {dunia.cue}
                    </span>

                    <span className="practice-world-go mt-auto flex items-center gap-1.5 pt-3 text-[10px] font-black tracking-[0.1em] uppercase">
                      Mulai
                      <span className="practice-world-arrow" aria-hidden="true">
                        <Icon name="arrow-right" size={14} />
                      </span>
                    </span>
                  </span>

                  <span className="practice-world-ghost" aria-hidden="true">
                    <Icon name={item.ikon as IconName} size={76} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

    </div>
  );
}
