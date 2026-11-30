import { describe, expect, it } from "vitest";
import {
  buatBerkasProgres,
  namaBerkasProgres,
  type ProgressState,
} from "./progress";

const topik = [
  { id: "topik-1", nomor: 1, judul: "Variabel" },
  { id: "topik-2", nomor: 2, judul: "Bentuk aljabar" },
];

describe("berkas progres", () => {
  it("memuat status, skor, dan bintang per topik", () => {
    const state: ProgressState = {
      version: 1,
      topics: {
        "topik-1": {
          materiDibuka: true,
          kuisSelesai: true,
          skorTerakhir: { benar: 4, total: 5 },
          bintang: 2,
        },
        "topik-2": { materiDibuka: true, kuisSelesai: false, bintang: 0 },
      },
    };

    const berkas = buatBerkasProgres(
      state,
      topik,
      " Rina ",
      new Date("2026-11-09T08:00:00Z"),
    );

    expect(berkas.format).toBe("plsv-progres");
    expect(berkas.namaPanggilan).toBe("Rina");
    expect(berkas.totalBintang).toBe(2);
    expect(berkas.topik[0]).toEqual({
      nomor: 1,
      judul: "Variabel",
      status: "selesai",
      materiDibuka: true,
      kuisSelesai: true,
      skor: "4/5",
      bintang: 2,
    });
    expect(berkas.topik[1].status).toBe("lanjut");
    expect(berkas.topik[1].skor).toBeNull();
  });

  it("hanya memuat kolom yang diizinkan", () => {
    const berkas = buatBerkasProgres(
      { version: 1, topics: {} },
      topik,
      "",
      new Date("2026-11-09T08:00:00Z"),
    );

    expect(Object.keys(berkas).sort()).toEqual(
      ["dibuatPada", "format", "namaPanggilan", "topik", "totalBintang", "versi"],
    );
    expect(berkas.topik[0].status).toBe("belum");
  });

  it("memberi nama berkas berdasarkan tanggal", () => {
    expect(namaBerkasProgres(new Date("2026-11-09T08:00:00Z"))).toBe(
      "progres-plsv-2026-11-09.json",
    );
  });
});
