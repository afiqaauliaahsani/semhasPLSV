import type { CSSProperties } from "react";
import type { KonteksId } from "../../content/types";

export interface KonteksStyle {
  cue: string;
  aksen: string;
  lembut: string;
  miring: string;
}

export const KONTEKS_STYLE: Record<KonteksId, KonteksStyle> = {
  olahraga: {
    cue: "Jarak & poin",
    aksen: "#0f766e",
    lembut: "#d9f3ea",
    miring: "-1.2deg",
  },
  makanan: {
    cue: "Harga porsi",
    aksen: "#b45309",
    lembut: "#fdecc8",
    miring: "0.8deg",
  },
  permainan: {
    cue: "Kelereng & token",
    aksen: "#1d4ed8",
    lembut: "#dbeafe",
    miring: "-0.7deg",
  },
  musik: {
    cue: "Durasi & tiket",
    aksen: "#7e22ce",
    lembut: "#f3e8ff",
    miring: "1deg",
  },
  belanja: {
    cue: "Harga & paket",
    aksen: "#be123c",
    lembut: "#ffe4e6",
    miring: "-0.9deg",
  },
  sekolah: {
    cue: "Iuran kelas",
    aksen: "#15803d",
    lembut: "#dcfce7",
    miring: "0.7deg",
  },
  transportasi: {
    cue: "Tarif & tiket",
    aksen: "#0369a1",
    lembut: "#e0f2fe",
    miring: "-1.1deg",
  },
  lingkungan: {
    cue: "Bibit & daur ulang",
    aksen: "#4d7c0f",
    lembut: "#ecfccb",
    miring: "1.1deg",
  },
};

export function konteksVars(id: KonteksId): CSSProperties {
  const style = KONTEKS_STYLE[id];
  return {
    "--world-accent": style.aksen,
    "--world-soft": style.lembut,
    "--world-tilt": style.miring,
  } as CSSProperties;
}
