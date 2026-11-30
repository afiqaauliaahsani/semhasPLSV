import type { Topik } from "./types";

export interface RingkasTopik {
  judul: string;
}

export const ringkasTopik: Record<string, RingkasTopik> = {
  "topik-1": {
    judul: "Mengenal Unsur-Unsur Bentuk Aljabar",
  },
  "topik-2": {
    judul: "Memahami Konsep Persamaan dan Kesetaraan",
  },
  "topik-3": {
    judul: "Mengenal Persamaan Linear Satu Variabel",
  },
  "topik-4": {
    judul: "Menyelesaikan Persamaan Linear Satu Variabel",
  },
  "topik-5": {
    judul: "Menyelesaikan Masalah Kontekstual Persamaan Linear Satu Variabel",
  },
};

export function getRingkas(topik: Pick<Topik, "id" | "judul">): RingkasTopik {
  return ringkasTopik[topik.id] ?? { judul: topik.judul };
}
