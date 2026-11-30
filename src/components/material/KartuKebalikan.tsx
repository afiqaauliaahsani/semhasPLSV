import { MathText } from "../math/MathText";

const PASANGAN = [
  { satu: "Penjumlahan", dua: "Pengurangan", tex: "+ \\leftrightarrow -" },
  { satu: "Perkalian", dua: "Pembagian", tex: "\\times \\leftrightarrow \\div" },
];

/** Pasangan operasi kebalikan: setiap operasi dibatalkan oleh lawannya. */
export function KartuKebalikan() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {PASANGAN.map((pasangan) => (
        <div key={pasangan.satu} className="rounded-2xl border-2 border-brand/30 bg-white p-4 text-ink">
          <p className="text-[10px] font-black tracking-wide text-brand uppercase">Pasangan kebalikan</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="rounded-xl bg-blue-100 px-3 py-2 text-sm font-extrabold text-blue-700">{pasangan.satu}</span>
            <span className="text-lg font-black text-ink/60">
              <MathText text={`$${pasangan.tex}$`} />
            </span>
            <span className="rounded-xl bg-green-100 px-3 py-2 text-sm font-extrabold text-green-700">{pasangan.dua}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
