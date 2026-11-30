export interface Frac {
  n: number;
  d: number;
}

export interface Linear {
  a: Frac;
  b: Frac;
}

export interface Equation {
  kiri: Linear;
  kanan: Linear;
}

export class EquationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EquationError";
  }
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x || 1;
}

export function frac(n: number, d = 1): Frac {
  if (d === 0) throw new EquationError("Pembagian dengan nol tidak diperbolehkan.");
  if (!Number.isFinite(n) || !Number.isFinite(d)) {
    throw new EquationError("Angka tidak valid.");
  }
  let numerator = Math.trunc(n);
  let denominator = Math.trunc(d);
  if (denominator < 0) {
    numerator = -numerator;
    denominator = -denominator;
  }
  const factor = gcd(numerator, denominator);
  return { n: numerator / factor, d: denominator / factor };
}

export const F0 = frac(0);
export const F1 = frac(1);

export function addF(a: Frac, b: Frac): Frac {
  return frac(a.n * b.d + b.n * a.d, a.d * b.d);
}

export function subF(a: Frac, b: Frac): Frac {
  return frac(a.n * b.d - b.n * a.d, a.d * b.d);
}

export function mulF(a: Frac, b: Frac): Frac {
  return frac(a.n * b.n, a.d * b.d);
}

export function divF(a: Frac, b: Frac): Frac {
  if (b.n === 0) throw new EquationError("Pembagian dengan nol tidak diperbolehkan.");
  return frac(a.n * b.d, a.d * b.n);
}

export function negF(a: Frac): Frac {
  return { n: -a.n, d: a.d };
}

export function absF(a: Frac): Frac {
  return { n: Math.abs(a.n), d: a.d };
}

export function eqF(a: Frac, b: Frac): boolean {
  return a.n * b.d === b.n * a.d;
}

export function isZeroF(a: Frac): boolean {
  return a.n === 0;
}

export function toNumberF(a: Frac): number {
  return a.n / a.d;
}

export function lin(a: Frac = F0, b: Frac = F0): Linear {
  return { a, b };
}

export function addL(a: Linear, b: Linear): Linear {
  return lin(addF(a.a, b.a), addF(a.b, b.b));
}

export function subL(a: Linear, b: Linear): Linear {
  return lin(subF(a.a, b.a), subF(a.b, b.b));
}

export function mulL(a: Linear, b: Frac): Linear {
  return lin(mulF(a.a, b), mulF(a.b, b));
}

export function divL(a: Linear, b: Frac): Linear {
  return lin(divF(a.a, b), divF(a.b, b));
}

export function isConstant(l: Linear): boolean {
  return isZeroF(l.a);
}

export function eqL(a: Linear, b: Linear): boolean {
  return eqF(a.a, b.a) && eqF(a.b, b.b);
}

type Token =
  | { type: "num"; value: Frac; text: string }
  | { type: "var" }
  | { type: "op"; value: "+" | "-" | "*" | "/" }
  | { type: "lp" }
  | { type: "rp" }
  | { type: "eq" };

function normalize(input: string): string {
  return input
    .normalize("NFKC")
    .replace(/[−–—]/g, "-")
    .replace(/[×·∙]/g, "*")
    .replace(/[÷]/g, "/")
    .replace(/\s+/g, "")
    .replace(/X/g, "x")
    .replace(/(\d)(x|\()/g, "$1*$2")
    .replace(/(x)(\()/g, "$1*$2")
    .replace(/(\))(\d|x|\()/g, "$1*$2");
}

function parseNumberToken(text: string): Frac {
  const normalized = text.replace(",", ".");
  const parts = normalized.split(".");
  if (parts.length > 2) {
    throw new EquationError("Format angka tidak valid.");
  }
  const whole = parts[0] === "" || parts[0] === undefined ? "0" : parts[0];
  const decimals = parts[1] ?? "";
  const denominator = 10 ** decimals.length;
  const numerator = Number(`${whole}${decimals}`);
  if (!Number.isFinite(numerator)) {
    throw new EquationError("Format angka tidak valid.");
  }
  return frac(numerator, denominator);
}

function tokenize(input: string): Token[] {
  const text = normalize(input);
  if (!text) throw new EquationError("Jawaban masih kosong.");
  const tokens: Token[] = [];
  let index = 0;
  while (index < text.length) {
    const char = text[index] as string;
    if (/\d/.test(char) || ((char === "." || char === ",") && /\d/.test(text[index + 1] ?? ""))) {
      let value = "";
      let separatorUsed = false;
      while (index < text.length) {
        const current = text[index] as string;
        if (/\d/.test(current)) {
          value += current;
          index += 1;
        } else if ((current === "." || current === ",") && !separatorUsed) {
          separatorUsed = true;
          value += ".";
          index += 1;
        } else {
          break;
        }
      }
      tokens.push({ type: "num", value: parseNumberToken(value), text: value });
      continue;
    }
    if (char === "x") {
      tokens.push({ type: "var" });
      index += 1;
      continue;
    }
    if (char === "+" || char === "-" || char === "*" || char === "/") {
      tokens.push({ type: "op", value: char });
      index += 1;
      continue;
    }
    if (char === "(") {
      tokens.push({ type: "lp" });
      index += 1;
      continue;
    }
    if (char === ")") {
      tokens.push({ type: "rp" });
      index += 1;
      continue;
    }
    if (char === "=") {
      tokens.push({ type: "eq" });
      index += 1;
      continue;
    }
    throw new EquationError(
      `Tanda "${char}" belum bisa dibaca. Gunakan angka, x, +, −, ×, ÷, dan tanda kurung.`,
    );
  }
  return tokens;
}

class Parser {
  private index = 0;

  constructor(private readonly tokens: Token[]) {}

  parseAll(): Linear {
    const result = this.parseExpr();
    if (this.peek()) {
      throw new EquationError("Ada bagian jawaban yang belum terbaca.");
    }
    return result;
  }

  private peek(): Token | undefined {
    return this.tokens[this.index];
  }

  private next(): Token | undefined {
    const token = this.tokens[this.index];
    this.index += 1;
    return token;
  }

  private parseExpr(): Linear {
    let result = this.parseTerm();
    while (true) {
      const token = this.peek();
      if (token?.type === "op" && (token.value === "+" || token.value === "-")) {
        this.next();
        const right = this.parseTerm();
        result = token.value === "+" ? addL(result, right) : subL(result, right);
      } else {
        break;
      }
    }
    return result;
  }

  private parseTerm(): Linear {
    let result = this.parseFactor();
    while (true) {
      const token = this.peek();
      if (token?.type === "op" && (token.value === "*" || token.value === "/")) {
        this.next();
        const right = this.parseFactor();
        result = this.combine(result, right, token.value);
      } else if (
        token?.type === "num" ||
        token?.type === "var" ||
        token?.type === "lp"
      ) {
        const right = this.parseFactor();
        result = this.combine(result, right, "*");
      } else {
        break;
      }
    }
    return result;
  }

  private combine(left: Linear, right: Linear, operator: "*" | "/"): Linear {
    if (operator === "/") {
      if (!isConstant(right)) {
        throw new EquationError("Pembagian dengan variabel belum didukung.");
      }
      if (isZeroF(right.b)) {
        throw new EquationError("Pembagian dengan nol tidak diperbolehkan.");
      }
      return divL(left, right.b);
    }
    if (!isConstant(left) && !isConstant(right)) {
      throw new EquationError("Hanya bentuk linear satu variabel yang didukung.");
    }
    if (isConstant(left)) return mulL(right, left.b);
    return mulL(left, right.b);
  }

  private parseFactor(): Linear {
    const token = this.peek();
    if (token?.type === "op" && (token.value === "+" || token.value === "-")) {
      this.next();
      const value = this.parseFactor();
      return token.value === "-" ? lin(negF(value.a), negF(value.b)) : value;
    }
    return this.parsePrimary();
  }

  private parsePrimary(): Linear {
    const token = this.next();
    if (!token) throw new EquationError("Jawaban belum lengkap.");
    if (token.type === "num") return lin(F0, token.value);
    if (token.type === "var") return lin(F1, F0);
    if (token.type === "lp") {
      const value = this.parseExpr();
      const close = this.next();
      if (close?.type !== "rp") {
        throw new EquationError("Tanda kurung belum ditutup.");
      }
      return value;
    }
    throw new EquationError("Ada tanda yang belum lengkap.");
  }
}

export function parseExpression(input: string): Linear {
  const tokens = tokenize(input);
  if (tokens.some((token) => token.type === "eq")) {
    throw new EquationError("Gunakan satu tanda sama dengan untuk persamaan.");
  }
  return new Parser(tokens).parseAll();
}

export function parseEquation(input: string): Equation {
  const parts = input.split("=");
  if (parts.length !== 2) {
    throw new EquationError("Persamaan harus memiliki tepat satu tanda sama dengan (=).");
  }
  const kiriText = parts[0]?.trim() ?? "";
  const kananText = parts[1]?.trim() ?? "";
  if (!kiriText || !kananText) {
    throw new EquationError("Kedua ruas persamaan harus diisi.");
  }
  return {
    kiri: parseExpression(kiriText),
    kanan: parseExpression(kananText),
  };
}

export function equationsSama(a: Equation, b: Equation): boolean {
  return (
    (eqL(a.kiri, b.kiri) && eqL(a.kanan, b.kanan)) ||
    (eqL(a.kiri, b.kanan) && eqL(a.kanan, b.kiri))
  );
}

export function equationsEkuivalen(a: Equation, b: Equation): boolean {
  const aVector = {
    a: subF(a.kiri.a, a.kanan.a),
    b: subF(a.kiri.b, a.kanan.b),
  };
  const bVector = {
    a: subF(b.kiri.a, b.kanan.a),
    b: subF(b.kiri.b, b.kanan.b),
  };
  if (isZeroF(aVector.a) && isZeroF(aVector.b)) return false;
  if (isZeroF(bVector.a) && isZeroF(bVector.b)) return false;
  return eqF(mulF(aVector.a, bVector.b), mulF(aVector.b, bVector.a));
}

export function formatFrac(value: Frac): string {
  if (value.d === 1) return String(value.n);
  if (value.n < 0) {
    return `-\\frac{${Math.abs(value.n)}}{${value.d}}`;
  }
  return `\\frac{${value.n}}{${value.d}}`;
}

/** Format pecahan sederhana untuk label non-LaTeX, misalnya 1/2 atau -3/4. */
export function formatFracAscii(value: Frac): string {
  if (value.d === 1) return String(value.n);
  return `${value.n}/${value.d}`;
}

export function formatLinear(value: Linear): string {
  if (isZeroF(value.a)) return formatFrac(value.b);
  let coefficient: string;
  if (eqF(value.a, F1)) coefficient = "x";
  else if (eqF(value.a, frac(-1))) coefficient = "-x";
  else coefficient = `${formatFrac(value.a)}x`;
  if (isZeroF(value.b)) return coefficient;
  if (value.b.n > 0) return `${coefficient} + ${formatFrac(value.b)}`;
  return `${coefficient} - ${formatFrac(absF(value.b))}`;
}

export function formatEquation(value: Equation): string {
  return `${formatLinear(value.kiri)} = ${formatLinear(value.kanan)}`;
}
