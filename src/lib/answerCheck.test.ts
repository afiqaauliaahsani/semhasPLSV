import { describe, expect, it } from "vitest";
import type { KesimpulanSpec, VariabelSpec } from "../content/types";
import {
  cekAngka,
  cekEkspresi,
  cekKesimpulan,
  cekModel,
  cekVariabel,
  extractNumbers,
  parseNumberInput,
} from "./answerCheck";

const variabel: VariabelSpec = {
  utama: "panjang satu putaran lintasan (x)",
  kataKunci: [
    ["panjang", "jarak"],
    ["putaran", "lintasan"],
  ],
  alternatif: ["x", "misalkan x", "panjang putaran"],
};

const kesimpulan: KesimpulanSpec = {
  format: "Jadi, panjang satu putaran lintasan adalah {x} meter.",
  kataKunci: [
    ["panjang", "jarak"],
    ["putaran", "lintasan"],
  ],
};

describe("parseNumberInput", () => {
  it("membaca berbagai format jawaban siswa", () => {
    expect(parseNumberInput("4")).toBe(4);
    expect(parseNumberInput("x = 4")).toBe(4);
    expect(parseNumberInput("= 4")).toBe(4);
    expect(parseNumberInput("−2")).toBe(-2);
    expect(parseNumberInput("3,5")).toBe(3.5);
    expect(parseNumberInput("3.5")).toBe(3.5);
    expect(parseNumberInput("Rp17.000")).toBe(17000);
    expect(parseNumberInput("17.000,00")).toBe(17000);
  });

  it("mengembalikan NaN untuk format yang tidak dikenali", () => {
    expect(Number.isNaN(parseNumberInput("empat"))).toBe(true);
    expect(Number.isNaN(parseNumberInput("4x"))).toBe(true);
    expect(Number.isNaN(parseNumberInput(""))).toBe(true);
  });
});

describe("cekAngka", () => {
  it("menerima jawaban tepat dan menolak jawaban lain", () => {
    expect(cekAngka("4", 4).benar).toBe(true);
    expect(cekAngka("x = 4", 4).benar).toBe(true);
    expect(cekAngka("4,0", 4).benar).toBe(true);
    expect(cekAngka("5", 4).benar).toBe(false);
    expect(cekAngka("empat", 4).benar).toBe(false);
  });
});

describe("cekModel", () => {
  const kunci = "3x + 2000 = 17000";

  it("menerima model yang setara termasuk ruas bertukar", () => {
    expect(cekModel("3x + 2000 = 17000", kunci).benar).toBe(true);
    expect(cekModel("17000 = 3x + 2000", kunci).benar).toBe(true);
    expect(cekModel("2000 + 3x = 17000", kunci).benar).toBe(true);
    expect(cekModel("Rp3x + Rp2.000 = Rp17.000", kunci).benar).toBe(true);
    expect(cekModel("2.000 + 3x = 17.000", kunci).benar).toBe(true);
  });

  it("menolak model yang salah, diskalakan, atau tidak lengkap", () => {
    expect(cekModel("3x + 17000 = 2000", kunci).benar).toBe(false);
    expect(cekModel("6x + 4000 = 34000", kunci).benar).toBe(false);
    expect(cekModel("3x + 2000", kunci).benar).toBe(false);
  });
});

describe("cekEkspresi", () => {
  it("menerima bentuk sederhana yang setara", () => {
    expect(cekEkspresi("5x", "2x + 3x").benar).toBe(true);
    expect(cekEkspresi("3x + 2", "4x + 2 - x").benar).toBe(true);
    expect(cekEkspresi("2 + 3x", "3x + 2").benar).toBe(true);
  });

  it("menolak bentuk yang nilainya berbeda", () => {
    expect(cekEkspresi("6x", "5x").benar).toBe(false);
    expect(cekEkspresi("5x + 5", "5x").benar).toBe(false);
  });
});

describe("cekVariabel", () => {
  it("menerima deskripsi besaran yang ditanyakan", () => {
    expect(cekVariabel("panjang satu putaran lintasan (x)", variabel).benar).toBe(
      true,
    );
    expect(cekVariabel("misalkan x adalah panjang satu putaran lintasan", variabel).benar).toBe(
      true,
    );
    expect(cekVariabel("jarak satu lintasan", variabel).benar).toBe(true);
  });

  it("menolak x saja dan kata besaran umum yang menggantikan besaran soal", () => {
    expect(cekVariabel("x", variabel).benar).toBe(false);
    expect(cekVariabel("misalkan x", variabel).benar).toBe(false);
    expect(cekVariabel("jumlah putaran", variabel).benar).toBe(false);
    expect(cekVariabel("total lintasan", variabel).benar).toBe(false);
  });

  it("menerima jumlah di depan besaran soal yang sudah disebut lengkap", () => {
    const doni: VariabelSpec = {
      utama: "uang Doni sebelum membeli penggaris (x)",
      kataKunci: [["Doni", "membeli", "penggaris"]],
      alternatif: ["x", "misalkan x"],
    };
    expect(cekVariabel("uang Doni sebelum membeli penggaris", doni).benar).toBe(true);
    expect(cekVariabel("jumlah uang Doni sebelum membeli penggaris", doni).benar).toBe(true);
    expect(cekVariabel("misalkan x adalah jumlah uang Doni sebelum membeli penggaris", doni).benar).toBe(true);
    expect(cekVariabel("sisa uang Doni setelah membeli penggaris", doni).benar).toBe(false);
  });

  it("menerima sinonim jumlah dan banyak dalam besaran yang sama", () => {
    const kue: VariabelSpec = {
      utama: "jumlah kue dalam satu kotak (x)",
      kataKunci: [["kue", "kotak"]],
      alternatif: [],
    };
    expect(cekVariabel("banyak kue dalam satu kotak", kue).benar).toBe(true);
    expect(cekVariabel("jumlah kue dalam satu kotak", kue).benar).toBe(true);
    expect(cekVariabel("total kue dalam satu kotak", kue).benar).toBe(false);
  });

  it("menolak variabel yang tidak berkaitan dengan cerita", () => {
    expect(cekVariabel("harga buku", variabel).benar).toBe(false);
    expect(cekVariabel("y", variabel).benar).toBe(false);
    expect(cekVariabel("", variabel).benar).toBe(false);
  });
});

describe("cekKesimpulan", () => {
  it("menerima kesimpulan yang memuat nilai dan satuan konteks", () => {
    expect(
      cekKesimpulan(
        "Jadi, panjang satu putaran lintasan adalah 150 meter.",
        150,
        kesimpulan,
      ).benar,
    ).toBe(true);
    expect(
      cekKesimpulan("Jarak satu putaran 150 m.", 150, kesimpulan).benar,
    ).toBe(true);
  });

  it("menolak kesimpulan tanpa nilai x atau tanpa konteks", () => {
    expect(
      cekKesimpulan("Jadi, panjang lintasan adalah 120 meter.", 150, kesimpulan)
        .benar,
    ).toBe(false);
    expect(cekKesimpulan("150", 150, kesimpulan).benar).toBe(false);
    expect(cekKesimpulan("", 150, kesimpulan).benar).toBe(false);
  });

  it("menolak kesimpulan yang memuat angka lain selain nilai x", () => {
    expect(
      cekKesimpulan(
        "Jadi, panjang satu putaran lintasan adalah 150 meter dari 2000 meter.",
        150,
        kesimpulan,
      ).benar,
    ).toBe(false);
  });

  it("mengekstrak angka dari teks termasuk format ribuan", () => {
    expect(extractNumbers("Harganya Rp17.000 dan sisanya 2.500")).toEqual([
      17000, 2500,
    ]);
  });
});
