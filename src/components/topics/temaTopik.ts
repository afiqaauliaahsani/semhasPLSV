export type TemaKartu = {
  card: string;
  paper: string;
  badge: string;
  accent: string;
  tape: string;
  tilt: string;
  aksen: string;
  lembut: string;
};

export const TEMA: Record<number, TemaKartu> = {
  1: {
    card: "border-[#b7e3d8] bg-[#f2fbf7] shadow-[5px_6px_0_#d5ebe4] hover:shadow-[7px_9px_0_#c7e3da]",
    paper: "border-[#b7e3d8] bg-[#f2fbf7] shadow-[5px_6px_0_#d5ebe4]",
    badge: "bg-[#0f766e] text-white",
    accent: "text-[#0f766e]",
    tape: "bg-[#f3d58a]/90",
    tilt: "-rotate-1",
    aksen: "#0f766e",
    lembut: "#d5f2ea",
  },
  2: {
    card: "border-[#ead8a8] bg-[#fff9e9] shadow-[5px_6px_0_#efe4c6] hover:shadow-[7px_9px_0_#e7d9b4]",
    paper: "border-[#ead8a8] bg-[#fff9e9] shadow-[5px_6px_0_#efe4c6]",
    badge: "bg-[#b45309] text-white",
    accent: "text-[#a16207]",
    tape: "bg-[#b7e4d4]/90",
    tilt: "rotate-1",
    aksen: "#a16207",
    lembut: "#fbefc9",
  },
  3: {
    card: "border-[#c9d9f2] bg-[#f2f6ff] shadow-[5px_6px_0_#dce7f8] hover:shadow-[7px_9px_0_#d0dff5]",
    paper: "border-[#c9d9f2] bg-[#f2f6ff] shadow-[5px_6px_0_#dce7f8]",
    badge: "bg-[#1d4ed8] text-white",
    accent: "text-[#1d4ed8]",
    tape: "bg-[#f3c6d4]/90",
    tilt: "-rotate-1",
    aksen: "#1d4ed8",
    lembut: "#dbe7fb",
  },
  4: {
    card: "border-[#f0ccd6] bg-[#fff4f6] shadow-[5px_6px_0_#f3dfe5] hover:shadow-[7px_9px_0_#eed3dc]",
    paper: "border-[#f0ccd6] bg-[#fff4f6] shadow-[5px_6px_0_#f3dfe5]",
    badge: "bg-[#be123c] text-white",
    accent: "text-[#be123c]",
    tape: "bg-[#f3d58a]/90",
    tilt: "rotate-1",
    aksen: "#be123c",
    lembut: "#fbe0e7",
  },
  5: {
    card: "border-[#d8c8f2] bg-[#f9f5ff] shadow-[5px_6px_0_#e9def7] hover:shadow-[7px_9px_0_#dfd1f2]",
    paper: "border-[#d8c8f2] bg-[#f9f5ff] shadow-[5px_6px_0_#e9def7]",
    badge: "bg-[#6d28d9] text-white",
    accent: "text-[#6d28d9]",
    tape: "bg-[#b7e4d4]/90",
    tilt: "-rotate-1",
    aksen: "#6d28d9",
    lembut: "#eadcff",
  },
};

export function getTema(nomor: number): TemaKartu {
  return TEMA[nomor] ?? TEMA[1];
}
