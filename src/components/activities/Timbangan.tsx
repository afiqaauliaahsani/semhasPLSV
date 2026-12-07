import type { EksplorasiTimbangan } from "../../content/types";
import { MathText } from "../math/MathText";
import { BalanceSimulator } from "../balance/BalanceSimulator";
import { Icon } from "../ui/Icon";

export function Timbangan({ data }: { data: EksplorasiTimbangan }) {
  return (
    <div>
      <div className="mb-4 rounded-2xl border border-brand/20 bg-brand-soft/40 p-3.5">
        <p className="flex items-center gap-2 text-sm font-extrabold text-brand-dark">
          <Icon name="scale" size={18} />
          <MathText text={data.judulPanel ?? data.judul} />
        </p>
        {data.instruksi ? (
          <p className="mt-1 text-xs leading-relaxed text-brand-dark/90">
            <MathText text={data.instruksi} />
          </p>
        ) : null}
        {data.langkahCepat.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-bold text-brand-dark/90">
            {data.langkahCepat.map((langkah) => (
              <span key={langkah} className="rounded-full bg-white/70 px-2 py-1">
                {langkah}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      <BalanceSimulator persamaanAwal={data.persamaanAwal} petunjuk tanpaTimbangan />
    </div>
  );
}
