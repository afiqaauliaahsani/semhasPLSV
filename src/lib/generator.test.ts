import { describe, expect, it } from "vitest";
import { konteksList, templates } from "../content";
import type { KonteksId } from "../content/types";
import { equationsSama, parseEquation } from "./equation";
import {
  generateSoal,
  templateUntukKonteks,
  validasiTemplate,
} from "./generator";
import { mulberry32 } from "./rng";

const konteksIds = konteksList.map((konteks) => konteks.id);

describe("bank soal Latihan Mandiri", () => {
  it("menyediakan 8 konteks dengan 5 soal per konteks", () => {
    expect(konteksList).toHaveLength(8);
    for (const konteks of konteksList) {
      const pola = templateUntukKonteks(templates, konteks.id).filter((t) => t.pola !== "kombinasi");
      expect(pola).toHaveLength(5);
    }
  });

  it("menyediakan soal kombinasi (HOTS) untuk konteks yang memilikinya", () => {
    const kombinasi = templates.filter((t) => t.pola === "kombinasi");
    expect(kombinasi.length).toBeGreaterThan(0);
    for (const t of kombinasi) {
      expect(t.model).toContain("{p}x + {q}x");
    }
  });

  it("semua soal lolos validasi struktur", () => {
    for (const template of templates) {
      expect(validasiTemplate(template), template.id).toEqual([]);
    }
  });

  it("model setiap soal sesuai dengan a, b, c, dan x hasil acak", () => {
    for (const konteks of konteksIds) {
      for (let seed = 1; seed <= 30; seed += 1) {
        const soal = generateSoal({
          konteks: konteks as KonteksId,
          templates,
          rng: mulberry32(seed * 131),
        });
        const { a, b, c, x } = soal;
        expect(a * x + b, soal.templateId).toBe(c);
        const kunci =
          b === 0
            ? `${a}x = ${c}`
            : `${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${c}`;
        expect(
          equationsSama(parseEquation(soal.model), parseEquation(kunci)),
          soal.templateId,
        ).toBe(true);
      }
    }
  });
});

describe("generateSoal", () => {
  it.each(konteksIds)(
    "memilih soal dari bank pada konteks %s",
    (konteks) => {
      for (let seed = 1; seed <= 12; seed += 1) {
        const soal = generateSoal({
          konteks: konteks as KonteksId,
          templates,
          rng: mulberry32(seed * 97),
        });
        expect(soal.konteks).toBe(konteks);
        expect(soal.c).toBe(soal.a * soal.x + soal.b);
        expect(soal.cerita).not.toMatch(/\{[abcx]\}/);
        expect(soal.model).not.toMatch(/\{[abcx]\}/);
        for (const langkah of [
          "variabel",
          "model",
          "selesaikan",
          "kesimpulan",
        ] as const) {
          expect(soal.hint[langkah].length).toBeGreaterThan(0);
        }
      }
    },
  );

  it("mengganti soal bila soal sebelumnya dikecualikan", () => {
    const pertama = generateSoal({
      konteks: "belanja",
      templates,
      rng: mulberry32(42),
    });
    const kedua = generateSoal({
      konteks: "belanja",
      templates,
      rng: mulberry32(43),
      excludeIds: [pertama.templateId],
    });
    expect(kedua.templateId).not.toBe(pertama.templateId);
  });

  it("tidak mengulang token soal yang sama", () => {
    const pertama = generateSoal({
      konteks: "olahraga",
      templates,
      rng: mulberry32(7),
    });
    const kedua = generateSoal({
      konteks: "olahraga",
      templates,
      rng: mulberry32(7),
      excludeToken: pertama.token,
    });
    expect(kedua.token).not.toBe(pertama.token);
  });

  it("melempar pesan jelas untuk konteks tanpa soal", () => {
    expect(() =>
      generateSoal({
        konteks: "olahraga",
        templates: [],
        rng: mulberry32(1),
      }),
    ).toThrow(/Belum ada soal/);
  });
});
