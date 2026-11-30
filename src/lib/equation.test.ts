import { describe, expect, it } from "vitest";
import {
  EquationError,
  addF,
  divF,
  equationsEkuivalen,
  equationsSama,
  formatEquation,
  formatLinear,
  frac,
  lin,
  mulF,
  parseEquation,
  parseExpression,
  subF,
  toNumberF,
} from "./equation";

describe("pecahan", () => {
  it("menyederhanakan pecahan dan memindahkan tanda ke pembilang", () => {
    expect(frac(6, 8)).toEqual({ n: 3, d: 4 });
    expect(frac(3, -6)).toEqual({ n: -1, d: 2 });
    expect(frac(0, 9)).toEqual({ n: 0, d: 1 });
  });

  it("melakukan operasi pecahan secara eksak", () => {
    expect(addF(frac(1, 2), frac(1, 3))).toEqual({ n: 5, d: 6 });
    expect(subF(frac(3, 4), frac(1, 2))).toEqual({ n: 1, d: 4 });
    expect(mulF(frac(2, 3), frac(9, 4))).toEqual({ n: 3, d: 2 });
    expect(divF(frac(1, 2), frac(3, 4))).toEqual({ n: 2, d: 3 });
    expect(toNumberF(frac(7, 2))).toBe(3.5);
  });

  it("menolak pembagian dengan nol", () => {
    expect(() => frac(1, 0)).toThrow(EquationError);
    expect(() => divF(frac(1), frac(0))).toThrow(EquationError);
  });
});

describe("parser ekspresi linear", () => {
  it("menggabungkan suku sejenis", () => {
    expect(parseExpression("3x + 2x - 4")).toEqual(lin(frac(5), frac(-4)));
  });

  it("mendukung koefisien implisit, unary minus, dan kurung", () => {
    expect(parseExpression("-x + 5")).toEqual(lin(frac(-1), frac(5)));
    expect(parseExpression("2(x + 3)")).toEqual(lin(frac(2), frac(6)));
    expect(parseExpression("2x - (-3)")).toEqual(lin(frac(2), frac(3)));
    expect(parseExpression("x/2 + 1")).toEqual(lin(frac(1, 2), frac(1)));
  });

  it("mengubah koma desimal Indonesia menjadi pecahan", () => {
    expect(parseExpression("0,5x + 1,25")).toEqual(
      lin(frac(1, 2), frac(5, 4)),
    );
  });

  it("menolak ekspresi yang tidak valid", () => {
    expect(() => parseExpression("2x +")).toThrow(EquationError);
    expect(() => parseExpression("2y + 1")).toThrow(EquationError);
    expect(() => parseExpression("2x = 4")).toThrow(EquationError);
    expect(() => parseExpression("")).toThrow(EquationError);
  });
});

describe("persamaan dan ekuivalensi", () => {
  it("membaca persamaan dan memformatnya kembali", () => {
    const equation = parseEquation("2x + 7 = 15");
    expect(equation.kiri).toEqual(lin(frac(2), frac(7)));
    expect(equation.kanan).toEqual(lin(frac(0), frac(15)));
    expect(formatEquation(equation)).toBe("2x + 7 = 15");
    expect(formatLinear(lin(frac(-1), frac(-3)))).toBe("-x - 3");
  });

  it("menerima ruas bertukar dan urutan suku berbeda sebagai model yang sama", () => {
    const kunci = parseEquation("3x + 2000 = 17000");
    expect(equationsSama(parseEquation("17000 = 3x + 2000"), kunci)).toBe(true);
    expect(equationsSama(parseEquation("2000 + 3x = 17000"), kunci)).toBe(true);
  });

  it("menolak model yang dikalikan atau suku yang tertukar", () => {
    const kunci = parseEquation("3x + 2000 = 17000");
    expect(equationsSama(parseEquation("6x + 4000 = 34000"), kunci)).toBe(false);
    expect(equationsSama(parseEquation("3x + 17000 = 2000"), kunci)).toBe(false);
  });

  it("mempertahankan ekuivalensi saat operasi dilakukan pada kedua ruas", () => {
    const awal = parseEquation("2x + 7 = 15");
    expect(equationsEkuivalen(awal, parseEquation("2x + 10 = 18"))).toBe(true);
    expect(equationsEkuivalen(awal, parseEquation("4x + 14 = 30"))).toBe(true);
    expect(equationsEkuivalen(awal, parseEquation("x + 3,5 = 7,5"))).toBe(true);
  });

  it("menandai operasi satu ruas sebagai tidak setara", () => {
    const awal = parseEquation("2x + 7 = 15");
    expect(equationsEkuivalen(awal, parseEquation("2x + 10 = 15"))).toBe(false);
    expect(equationsEkuivalen(awal, parseEquation("2x + 7 = 18"))).toBe(false);
  });

  it("menolak persamaan degenerate 0 = 0 sebagai ekuivalen", () => {
    expect(
      equationsEkuivalen(parseEquation("x + 1 = 3"), parseEquation("0 = 0")),
    ).toBe(false);
  });

  it("menolak persamaan dengan dua tanda sama dengan", () => {
    expect(() => parseEquation("x = 2 = 3")).toThrow(EquationError);
    expect(() => parseEquation("x + 1")).toThrow(EquationError);
  });
});
