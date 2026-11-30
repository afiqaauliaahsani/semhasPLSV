export type TopicStatus = "belum" | "lanjut" | "selesai";

export interface TopicProgress {
  materiDibuka: boolean;
  kuisSelesai: boolean;
  skorTerakhir?: { benar: number; total: number };
  bintang: number;
  /** Status ringkas yang ikut disimpan agar mudah dibaca dan dipulihkan. */
  status?: TopicStatus;
}

export interface ProgressState {
  version: 1;
  topics: Record<string, TopicProgress>;
}

export const STORAGE_KEY = "plsv-progress-v1";

export function emptyProgress(): ProgressState {
  return { version: 1, topics: {} };
}

function isTopicProgress(value: unknown): value is TopicProgress {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<TopicProgress>;
  return (
    typeof item.materiDibuka === "boolean" &&
    typeof item.kuisSelesai === "boolean" &&
    (item.bintang === undefined || typeof item.bintang === "number") &&
    (item.skorTerakhir === undefined ||
      (typeof item.skorTerakhir === "object" &&
        item.skorTerakhir !== null &&
        typeof item.skorTerakhir.benar === "number" &&
        typeof item.skorTerakhir.total === "number"))
  );
}

export function topicStatus(progress: TopicProgress | undefined): TopicStatus {
  if (!progress) return "belum";
  if (progress.materiDibuka && progress.kuisSelesai) return "selesai";
  if (progress.materiDibuka || progress.kuisSelesai) return "lanjut";
  return "belum";
}

/**
 * Akses localStorage selalu dibungkus try/catch. Di browser yang memblokir
 * penyimpanan (mode privat, kebijakan sekolah, atau iframe), aplikasi tetap
 * berjalan dengan progres di memori.
 */
export function loadProgress(storage?: Storage): ProgressState {
  try {
    const target = storage ?? window.localStorage;
    const raw = target.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    if (parsed.version !== 1 || !parsed.topics || typeof parsed.topics !== "object") {
      return emptyProgress();
    }
    const topics: Record<string, TopicProgress> = {};
    for (const [id, value] of Object.entries(parsed.topics)) {
      if (isTopicProgress(value)) {
        const normalized: TopicProgress = {
          materiDibuka: value.materiDibuka,
          kuisSelesai: value.kuisSelesai,
          skorTerakhir: value.skorTerakhir,
          bintang: Math.max(0, Math.min(3, value.bintang ?? 0)),
        };
        // Status dihitung ulang dari dua fakta utama agar data lama tetap
        // konsisten, lalu ikut disimpan pada penyimpanan berikutnya.
        normalized.status = topicStatus(normalized);
        topics[id] = normalized;
      }
    }
    return { version: 1, topics };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(state: ProgressState, storage?: Storage): void {
  try {
    const target = storage ?? window.localStorage;
    target.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Progres tetap berjalan di memori bila storage tidak tersedia.
  }
}

export function markMaterialOpened(
  state: ProgressState,
  topicId: string,
): ProgressState {
  const current = state.topics[topicId];
  const next: TopicProgress = {
    materiDibuka: true,
    kuisSelesai: current?.kuisSelesai ?? false,
    skorTerakhir: current?.skorTerakhir,
    bintang: current?.bintang ?? 0,
  };
  next.status = topicStatus(next);
  return {
    version: 1,
    topics: {
      ...state.topics,
      [topicId]: next,
    },
  };
}

export function hitungBintang(benar: number, total: number): number {
  if (total <= 0) return 0;
  const rasio = benar / total;
  if (rasio >= 0.9) return 3;
  if (rasio >= 0.7) return 2;
  if (rasio >= 0.5) return 1;
  return 0;
}

export function markQuizCompleted(
  state: ProgressState,
  topicId: string,
  benar: number,
  total: number,
): ProgressState {
  const current = state.topics[topicId];
  const bintang = Math.max(current?.bintang ?? 0, hitungBintang(benar, total));
  const next: TopicProgress = {
    materiDibuka: current?.materiDibuka ?? false,
    kuisSelesai: true,
    skorTerakhir: { benar, total },
    bintang,
  };
  next.status = topicStatus(next);
  return {
    version: 1,
    topics: {
      ...state.topics,
      [topicId]: next,
    },
  };
}

export function resetProgress(storage?: Storage): void {
  try {
    const target = storage ?? window.localStorage;
    target.removeItem(STORAGE_KEY);
  } catch {
    // Abaikan bila storage tidak tersedia.
  }
}

export function isTopicComplete(progress: TopicProgress | undefined): boolean {
  return topicStatus(progress) === "selesai";
}

export function allTopicsComplete(
  state: ProgressState,
  topicIds: readonly string[],
): boolean {
  return topicIds.length > 0 && topicIds.every((id) => isTopicComplete(state.topics[id]));
}

export function totalBintang(state: ProgressState, topicIds: readonly string[]): number {
  return topicIds.reduce((sum, id) => sum + (state.topics[id]?.bintang ?? 0), 0);
}

export function maxBintang(topicIds: readonly string[]): number {
  return topicIds.length * 3;
}

export interface BerkasTopik {
  nomor: number;
  judul: string;
  status: TopicStatus;
  materiDibuka: boolean;
  kuisSelesai: boolean;
  skor: string | null;
  bintang: number;
}

export interface BerkasProgres {
  format: "plsv-progres";
  versi: 1;
  dibuatPada: string;
  namaPanggilan: string;
  totalBintang: number;
  topik: BerkasTopik[];
}

/**
 * Menyusun berkas progres yang dikirim siswa ke guru. Berkas hanya memuat nama
 * panggilan yang diisi siswa sendiri, status topik, skor, dan bintang.
 */
export function buatBerkasProgres(
  state: ProgressState,
  topik: readonly { id: string; nomor: number; judul: string }[],
  namaPanggilan: string,
  sekarang: Date = new Date(),
): BerkasProgres {
  const daftar: BerkasTopik[] = topik.map((item) => {
    const progres = state.topics[item.id];
    return {
      nomor: item.nomor,
      judul: item.judul,
      status: topicStatus(progres),
      materiDibuka: progres?.materiDibuka ?? false,
      kuisSelesai: progres?.kuisSelesai ?? false,
      skor: progres?.skorTerakhir
        ? `${progres.skorTerakhir.benar}/${progres.skorTerakhir.total}`
        : null,
      bintang: progres?.bintang ?? 0,
    };
  });

  return {
    format: "plsv-progres",
    versi: 1,
    dibuatPada: sekarang.toISOString(),
    namaPanggilan: namaPanggilan.trim().slice(0, 40),
    totalBintang: daftar.reduce((sum, item) => sum + item.bintang, 0),
    topik: daftar,
  };
}

export function namaBerkasProgres(sekarang: Date = new Date()): string {
  return `progres-plsv-${sekarang.toISOString().slice(0, 10)}.json`;
}
