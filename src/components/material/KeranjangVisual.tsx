import { useState } from "react";
import type { VisualKeranjang } from "../../content/types";

const MAKS_X = 5;

/**
 * Visual benda untuk memahami variabel, koefisien, dan konstanta.
 * Setiap keranjang berisi x buah, sedangkan buah lepas adalah konstanta.
 */
export function KeranjangVisual({ visual }: { visual: VisualKeranjang }) {
  const [x, setX] = useState(2);
  const totalKoefisien = visual.koefisien * x;
  const total = totalKoefisien + visual.konstanta;

  return (
    <div className="mt-5 rounded-2xl border-2 border-[#2f2a24] bg-white p-4 shadow-[3px_4px_0_rgb(47_42_36_/_0.12)]">
      <p className="text-xs font-black tracking-wide text-slate-500 uppercase">
        Coba isi x dengan angka
      </p>
      <p className="mt-1 text-sm font-semibold text-ink">{visual.keterangan}</p>

      <label className="mt-3 flex items-center gap-3 text-sm font-black text-ink">
        <span className="w-8 shrink-0 text-center text-lg">x =</span>
        <input
          type="range"
          min={0}
          max={MAKS_X}
          step={1}
          value={x}
          onChange={(event) => setX(Number(event.target.value))}
          aria-label="Nilai x"
          className="w-full accent-brand"
        />
        <span className="w-6 text-center text-lg font-black text-brand-dark">{x}</span>
      </label>

      <div className="mt-4 flex flex-wrap items-end gap-3" aria-live="polite">
        {Array.from({ length: visual.koefisien }, (_, i) => (
          <div
            key={`wadah-${i}`}
            className="flex min-h-[72px] min-w-[84px] flex-wrap content-start items-start justify-center gap-0.5 rounded-xl border-2 border-[#2f2a24] bg-[#fff3cf] p-2"
            aria-label={`Keranjang ${i + 1} berisi ${x} buah`}
          >
            {x === 0 ? (
              <span className="text-[11px] font-bold text-slate-500">kosong</span>
            ) : (
              Array.from({ length: x }, (_, j) => (
                <span key={j} className="text-lg leading-none" aria-hidden="true">
                  {visual.ikon}
                </span>
              ))
            )}
          </div>
        ))}

        {Array.from({ length: visual.konstanta }, (_, i) => (
          <span key={`lepas-${i}`} className="text-2xl leading-none" aria-hidden="true">
            {visual.ikon}
          </span>
        ))}
      </div>

      <p className="mt-4 rounded-xl bg-brand-soft/50 px-3 py-2 text-sm font-extrabold text-brand-dark">
        {visual.koefisien > 0 ? `${visual.koefisien}x` : "0"}
        {visual.konstanta > 0 ? ` + ${visual.konstanta}` : ""} saat x = {x}:{" "}
        {visual.koefisien > 0 ? `${visual.koefisien} × ${x}` : "0"}
        {visual.konstanta > 0 ? ` + ${visual.konstanta}` : ""} = {total} buah
      </p>
    </div>
  );
}
