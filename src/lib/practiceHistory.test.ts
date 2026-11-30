import { describe, expect, it } from "vitest";
import {
  HISTORY_KEY,
  addPracticeHistory,
  clearPracticeHistory,
  loadPracticeHistory,
  savePracticeHistory,
  type LatihanHistoryEntry,
} from "./practiceHistory";

function entri(id: string): LatihanHistoryEntry {
  return {
    id,
    konteks: "olahraga",
    templateId: "olahraga-01",
    cerita: "Rian berlari 3 putaran lalu menambah 300 meter.",
    variabel: "panjang satu putaran (x)",
    model: "3x + 300 = 1950",
    nilai: "550 meter",
    kesimpulan: "Jadi, panjang satu putaran 550 meter.",
  };
}

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe("riwayat Latihan Mandiri", () => {
  it("mulai kosong dan membaca data yang tidak valid sebagai kosong", () => {
    const storage = memoryStorage();
    expect(loadPracticeHistory(storage)).toEqual([]);

    storage.setItem(HISTORY_KEY, "{bukan json");
    expect(loadPracticeHistory(storage)).toEqual([]);

    storage.setItem(
      HISTORY_KEY,
      JSON.stringify({ version: 1, entries: [{ id: 1 }] }),
    );
    expect(loadPracticeHistory(storage)).toEqual([]);

    storage.setItem(
      HISTORY_KEY,
      JSON.stringify({
        version: 1,
        entries: [{ ...entri("asing"), konteks: "tidak-ada" }],
      }),
    );
    expect(loadPracticeHistory(storage)).toEqual([]);
  });

  it("menyimpan dan memuat kembali riwayat", () => {
    const storage = memoryStorage();
    const data = [entri("satu"), entri("dua")];

    savePracticeHistory(data, storage);
    expect(loadPracticeHistory(storage)).toEqual(data);
  });

  it("menaruh soal terbaru di urutan pertama tanpa duplikat id", () => {
    const data = addPracticeHistory([entri("satu"), entri("dua")], entri("tiga"));
    expect(data.map((item) => item.id)).toEqual(["tiga", "satu", "dua"]);

    const ulang = addPracticeHistory(data, entri("dua"));
    expect(ulang.map((item) => item.id)).toEqual(["dua", "tiga", "satu"]);
  });

  it("menghapus seluruh riwayat dari penyimpanan", () => {
    const storage = memoryStorage();
    savePracticeHistory([entri("satu")], storage);
    expect(storage.getItem(HISTORY_KEY)).not.toBeNull();

    clearPracticeHistory(storage);
    expect(storage.getItem(HISTORY_KEY)).toBeNull();
  });
});
