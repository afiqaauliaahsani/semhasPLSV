import { beforeEach, describe, expect, it } from "vitest";
import {
  STORAGE_KEY,
  allTopicsComplete,
  emptyProgress,
  hitungBintang,
  isTopicComplete,
  loadProgress,
  markMaterialOpened,
  markQuizCompleted,
  maxBintang,
  resetProgress,
  saveProgress,
  topicStatus,
  totalBintang,
} from "./progress";

const ids = ["topik-1", "topik-2"];
const semuaTopik = ["topik-1", "topik-2", "topik-3", "topik-4", "topik-5"];

describe("hitungBintang", () => {
  it("memberikan bintang sesuai ambang skor", () => {
    expect(hitungBintang(5, 5)).toBe(3);
    expect(hitungBintang(4, 5)).toBe(2);
    expect(hitungBintang(3, 5)).toBe(1);
    expect(hitungBintang(2, 5)).toBe(0);
    expect(hitungBintang(0, 0)).toBe(0);
  });
});

describe("progres topik", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("memberi status belum, lanjut, dan selesai", () => {
    expect(topicStatus(undefined)).toBe("belum");

    const materiSaja = markMaterialOpened(emptyProgress(), "topik-1");
    expect(topicStatus(materiSaja.topics["topik-1"])).toBe("lanjut");

    const kuisSaja = markQuizCompleted(emptyProgress(), "topik-2", 4, 5);
    expect(topicStatus(kuisSaja.topics["topik-2"])).toBe("lanjut");

    const lengkap = markQuizCompleted(materiSaja, "topik-1", 4, 5);
    expect(topicStatus(lengkap.topics["topik-1"])).toBe("selesai");
  });

  it("topik selesai hanya setelah materi dibuka dan kuis selesai", () => {
    let state = emptyProgress();
    state = markMaterialOpened(state, "topik-1");
    expect(isTopicComplete(state.topics["topik-1"])).toBe(false);
    expect(state.topics["topik-1"]?.status).toBe("lanjut");
    state = markQuizCompleted(state, "topik-1", 4, 5);
    expect(isTopicComplete(state.topics["topik-1"])).toBe(true);
    expect(state.topics["topik-1"]?.status).toBe("selesai");
    expect(state.topics["topik-1"]?.bintang).toBe(2);
  });

  it("menyimpan skor terakhir dan bintang terbaik", () => {
    let state = markQuizCompleted(emptyProgress(), "topik-1", 5, 5);
    expect(state.topics["topik-1"]?.bintang).toBe(3);
    state = markQuizCompleted(state, "topik-1", 2, 5);
    expect(state.topics["topik-1"]?.bintang).toBe(3);
    expect(state.topics["topik-1"]?.skorTerakhir).toEqual({
      benar: 2,
      total: 5,
    });
  });

  it("menghitung topik lengkap dan total bintang", () => {
    let state = emptyProgress();
    state = markMaterialOpened(state, "topik-1");
    state = markQuizCompleted(state, "topik-1", 5, 5);
    expect(allTopicsComplete(state, ids)).toBe(false);
    state = markMaterialOpened(state, "topik-2");
    state = markQuizCompleted(state, "topik-2", 3, 5);
    expect(allTopicsComplete(state, ids)).toBe(true);
    expect(totalBintang(state, ids)).toBe(4);
    expect(maxBintang(semuaTopik)).toBe(15);
  });

  it("menyimpan dan memuat progres dari localStorage", () => {
    let state = emptyProgress();
    state = markMaterialOpened(state, "topik-1");
    state = markQuizCompleted(state, "topik-1", 4, 5);
    saveProgress(state);
    const loaded = loadProgress();
    expect(loaded.topics["topik-1"]).toEqual({
      materiDibuka: true,
      kuisSelesai: true,
      skorTerakhir: { benar: 4, total: 5 },
      bintang: 2,
      status: "selesai",
    });
  });

  it("menormalkan data lama dan membatasi bintang", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        topics: {
          "topik-1": {
            materiDibuka: true,
            kuisSelesai: true,
            bintang: 9,
          },
        },
      }),
    );

    const loaded = loadProgress();
    expect(loaded.topics["topik-1"]).toEqual({
      materiDibuka: true,
      kuisSelesai: true,
      skorTerakhir: undefined,
      bintang: 3,
      status: "selesai",
    });
  });

  it("mengabaikan data rusak atau versi yang tidak dikenal", () => {
    window.localStorage.setItem(STORAGE_KEY, "{bukan json");
    expect(loadProgress()).toEqual(emptyProgress());
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 99, topics: {} }),
    );
    expect(loadProgress()).toEqual(emptyProgress());
  });

  it("tetap berjalan saat penyimpanan melempar error", () => {
    const storage = {
      getItem() {
        throw new Error("diblokir");
      },
      setItem() {
        throw new Error("diblokir");
      },
      removeItem() {
        throw new Error("diblokir");
      },
    } as unknown as Storage;

    expect(loadProgress(storage)).toEqual(emptyProgress());
    expect(() => saveProgress(emptyProgress(), storage)).not.toThrow();
    expect(() => resetProgress(storage)).not.toThrow();
  });

  it("menghapus progres tersimpan", () => {
    saveProgress(markMaterialOpened(emptyProgress(), "topik-1"));
    expect(loadProgress().topics["topik-1"]).toBeDefined();
    resetProgress();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(loadProgress()).toEqual(emptyProgress());
  });
});
