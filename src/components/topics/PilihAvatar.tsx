import { useEffect, useState, type ReactNode } from "react";
import {
  GAYA_KEPALA,
  WARNA_BAJU,
  WARNA_KULIT,
  rapikanAvatar,
  type JenisKelamin,
  type PilihanAvatar,
} from "../../lib/avatar";
import { Icon } from "../ui/Icon";
import { AvatarGambar } from "./AvatarGambar";

/** Jendela untuk mengubah jenis kelamin, gaya kepala, warna kulit, baju, dan kacamata avatar. */
export function PilihAvatar({
  awal,
  onSimpan,
  onTutup,
}: {
  awal: PilihanAvatar;
  onSimpan: (avatar: PilihanAvatar) => void;
  onTutup: () => void;
}) {
  const [draf, setDraf] = useState<PilihanAvatar>(awal);

  useEffect(() => {
    function tekanEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onTutup();
    }
    window.addEventListener("keydown", tekanEscape);
    return () => window.removeEventListener("keydown", tekanEscape);
  }, [onTutup]);

  function ubah(bagian: Partial<PilihanAvatar>) {
    setDraf((lama) => rapikanAvatar({ ...lama, ...bagian }));
  }

  function gantiJenis(jenis: JenisKelamin) {
    ubah({ jenis, kepala: GAYA_KEPALA[jenis][0].id });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2f2a24]/30 px-3"
      onClick={onTutup}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-avatar"
        onClick={(event) => event.stopPropagation()}
        className="animate-pop max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[2rem] border-[3px] border-[#2f2a24] bg-[#fffdf6] p-5 shadow-[6px_7px_0_rgb(47_42_36_/_0.25)] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-black tracking-[0.16em] text-brand-dark uppercase">
              Avatar kamu
            </p>
            <h2 id="judul-avatar" className="text-lg leading-tight font-black text-ink">
              Ubah tampilan avatar
            </h2>
          </div>
          <button
            type="button"
            onClick={onTutup}
            aria-label="Tutup"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-[#2f2a24] bg-white text-ink transition hover:scale-105"
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="mt-4 grid place-items-center rounded-2xl border-2 border-[#2f2a24]/15 bg-[#eef8f1] py-4">
          <AvatarGambar avatar={draf} lebar={84} />
        </div>

        <Bagian judul="Jenis kelamin">
          {(["laki-laki", "perempuan"] as const).map((jenis) => (
            <Pilihan key={jenis} aktif={draf.jenis === jenis} onPilih={() => gantiJenis(jenis)}>
              {jenis === "laki-laki" ? "Laki-laki" : "Perempuan"}
            </Pilihan>
          ))}
        </Bagian>

        <Bagian judul="Gaya kepala">
          {GAYA_KEPALA[draf.jenis].map((gaya) => (
            <Pilihan key={gaya.id} aktif={draf.kepala === gaya.id} onPilih={() => ubah({ kepala: gaya.id })}>
              {gaya.nama}
            </Pilihan>
          ))}
        </Bagian>

        <Bagian judul="Warna kulit">
          {WARNA_KULIT.map((warna) => (
            <Warna
              key={warna.id}
              warna={warna.id}
              nama={warna.nama}
              aktif={draf.kulit === warna.id}
              onPilih={() => ubah({ kulit: warna.id })}
            />
          ))}
        </Bagian>

        <Bagian judul={draf.kepala === "topi" ? "Warna baju dan topi" : "Warna baju"}>
          {WARNA_BAJU.map((warna) => (
            <Warna
              key={warna.id}
              warna={warna.id}
              nama={warna.nama}
              aktif={draf.baju === warna.id}
              onPilih={() => ubah({ baju: warna.id })}
            />
          ))}
        </Bagian>

        <Bagian judul="Kacamata">
          <Pilihan aktif={!draf.kacamata} onPilih={() => ubah({ kacamata: false })}>
            Tanpa kacamata
          </Pilihan>
          <Pilihan aktif={draf.kacamata} onPilih={() => ubah({ kacamata: true })}>
            Pakai kacamata
          </Pilihan>
        </Bagian>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onTutup}
            className="min-h-11 flex-1 rounded-2xl border-2 border-[#2f2a24] bg-white px-4 text-sm font-black text-ink transition hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onSimpan(draf)}
            className="min-h-11 flex-1 rounded-2xl border-2 border-[#2f2a24] bg-brand px-4 text-sm font-black text-white shadow-[0_4px_0_#0d4f4b] transition hover:brightness-105"
          >
            Simpan avatar
          </button>
        </div>
      </div>
    </div>
  );
}

function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <fieldset className="mt-4">
      <legend className="text-xs font-black tracking-wide text-slate-500 uppercase">{judul}</legend>
      <div className="mt-2 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Pilihan({
  aktif,
  onPilih,
  children,
}: {
  aktif: boolean;
  onPilih: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={aktif}
      onClick={onPilih}
      className={`min-h-10 rounded-xl border-2 px-3 text-sm font-extrabold transition ${
        aktif
          ? "border-[#2f2a24] bg-[#f3d58a] text-ink shadow-[2px_3px_0_rgb(47_42_36_/_0.2)]"
          : "border-[#d9cfb8] bg-white text-slate-600 hover:border-[#2f2a24]/50"
      }`}
    >
      {children}
    </button>
  );
}

function Warna({
  warna,
  nama,
  aktif,
  onPilih,
}: {
  warna: string;
  nama: string;
  aktif: boolean;
  onPilih: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={aktif}
      aria-label={nama}
      title={nama}
      onClick={onPilih}
      className={`grid h-10 w-10 place-items-center rounded-full border-2 transition hover:scale-105 ${
        aktif ? "border-[#2f2a24] ring-4 ring-[#f3d58a]" : "border-[#2f2a24]/30"
      }`}
      style={{ backgroundColor: warna }}
    >
      {aktif ? (
        <span className="grid h-5 w-5 place-items-center rounded-full bg-white/90 text-ink">
          <Icon name="check" size={12} />
        </span>
      ) : null}
    </button>
  );
}
