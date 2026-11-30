import { Icon } from "../ui/Icon";
import { Stars } from "../ui/Card";

export interface HadiahTopik {
  judul: string;
  bintang: number;
  skor: number;
  total: number;
}

const WARNA_KONFETI = ["#f3d58a", "#86cfa0", "#7ab8f5", "#f29b8b", "#c4a7f0"];

/** Potongan konfeti dengan posisi tetap, supaya tampilannya sama setiap kali muncul. */
const KONFETI = Array.from({ length: 28 }, (_, i) => ({
  kiri: (i * 37) % 100,
  tunda: (i % 7) * 0.12,
  warna: WARNA_KONFETI[i % WARNA_KONFETI.length],
}));

/**
 * Animasi hadiah saat sebuah topik pertama kali tuntas. Ditutup dengan mengetuk
 * tombol atau area di luar kartu.
 */
export function HadiahTopikOverlay({
  hadiah,
  onTutup,
}: {
  hadiah: HadiahTopik;
  onTutup: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden bg-[#2f2a24]/35 px-4"
      onClick={onTutup}
    >
      {KONFETI.map((potongan, i) => (
        <span
          key={i}
          className="konfeti-piece"
          style={{
            left: `${potongan.kiri}%`,
            animationDelay: `${potongan.tunda}s`,
            backgroundColor: potongan.warna,
          }}
          aria-hidden="true"
        />
      ))}

      <div
        role="dialog"
        aria-labelledby="judul-hadiah"
        onClick={(event) => event.stopPropagation()}
        className="animate-pop relative w-full max-w-sm rounded-[2rem] border-[3px] border-[#2f2a24] bg-white p-6 text-center shadow-[6px_7px_0_rgb(47_42_36_/_0.25)]"
      >
        <span
          className="mx-auto grid h-20 w-20 place-items-center rounded-3xl border-[3px] border-[#2f2a24] bg-[#f3d58a] text-ink shadow-[3px_4px_0_rgb(47_42_36_/_0.2)] -rotate-6"
          aria-hidden="true"
        >
          <Icon name="trophy" size={40} />
        </span>
        <p className="mt-4 text-[11px] font-black tracking-[0.16em] text-good uppercase">
          Topik tuntas!
        </p>
        <h2 id="judul-hadiah" className="mt-1 text-xl leading-snug font-black text-ink">
          {hadiah.judul}
        </h2>
        <div className="mt-3 flex items-center justify-center gap-3">
          <Stars value={hadiah.bintang} size={22} />
          <span className="text-sm font-black text-slate-600">
            Skor {hadiah.skor}/{hadiah.total}
          </span>
        </div>
        <button
          type="button"
          onClick={onTutup}
          className="btn btn-primary mt-5 w-full rounded-2xl border-2 border-[#2f2a24] shadow-[0_4px_0_#0d4f4b]"
        >
          Lanjut ke daftar topik
          <Icon name="arrow-right" size={16} />
        </button>
      </div>
    </div>
  );
}
