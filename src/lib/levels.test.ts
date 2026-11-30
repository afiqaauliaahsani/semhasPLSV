import { describe, expect, it } from "vitest";
import { levelAktifIndex, levelTerbuka } from "./levels";

const ids = ["topik-1", "topik-2", "topik-3"];

function selesai(...daftar: string[]) {
  return (id: string) => daftar.includes(id);
}

describe("aturan level", () => {
  it("hanya membuka level pertama saat belum ada yang tuntas", () => {
    const tuntas = selesai();
    expect(levelAktifIndex(ids, tuntas)).toBe(0);
    expect(levelTerbuka(ids, "topik-1", tuntas)).toBe(true);
    expect(levelTerbuka(ids, "topik-2", tuntas)).toBe(false);
    expect(levelTerbuka(ids, "topik-3", tuntas)).toBe(false);
  });

  it("membuka level berikutnya setelah level sebelumnya tuntas", () => {
    const tuntas = selesai("topik-1");
    expect(levelAktifIndex(ids, tuntas)).toBe(1);
    expect(levelTerbuka(ids, "topik-2", tuntas)).toBe(true);
    expect(levelTerbuka(ids, "topik-3", tuntas)).toBe(false);
  });

  it("tetap membuka level yang sudah tuntas untuk diulang", () => {
    const tuntas = selesai("topik-1", "topik-2");
    expect(levelTerbuka(ids, "topik-1", tuntas)).toBe(true);
    expect(levelTerbuka(ids, "topik-3", tuntas)).toBe(true);
  });

  it("membuka semua level setelah semuanya tuntas", () => {
    const tuntas = selesai(...ids);
    expect(levelAktifIndex(ids, tuntas)).toBe(-1);
    expect(levelTerbuka(ids, "topik-3", tuntas)).toBe(true);
  });

  it("menolak id yang tidak ada di daftar", () => {
    expect(levelTerbuka(ids, "topik-9", selesai())).toBe(false);
  });
});
