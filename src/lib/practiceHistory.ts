import type { KonteksId } from "../content/types";

export interface LatihanHistoryEntry {
  id: string;
  konteks: KonteksId;
  templateId: string;
  cerita: string;
  variabel: string;
  model: string;
  nilai: string;
  kesimpulan: string;
}

interface HistoryState {
  version: 1;
  entries: LatihanHistoryEntry[];
}

export const HISTORY_KEY = "plsv-latihan-riwayat-v1";

const KONTEKS_VALID: readonly KonteksId[] = [
  "olahraga",
  "makanan",
  "permainan",
  "musik",
  "belanja",
  "sekolah",
  "transportasi",
  "lingkungan",
];

function isEntry(value: unknown): value is LatihanHistoryEntry {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<LatihanHistoryEntry>;
  return (
    typeof item.id === "string" &&
    typeof item.konteks === "string" &&
    KONTEKS_VALID.includes(item.konteks as KonteksId) &&
    typeof item.templateId === "string" &&
    typeof item.cerita === "string" &&
    typeof item.variabel === "string" &&
    typeof item.model === "string" &&
    typeof item.nilai === "string" &&
    typeof item.kesimpulan === "string"
  );
}

export function loadPracticeHistory(storage?: Storage): LatihanHistoryEntry[] {
  try {
    const target = storage ?? window.localStorage;
    const raw = target.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<HistoryState>;
    if (parsed.version !== 1 || !Array.isArray(parsed.entries)) return [];
    return parsed.entries.filter(isEntry);
  } catch {
    return [];
  }
}

export function savePracticeHistory(
  entries: readonly LatihanHistoryEntry[],
  storage?: Storage,
): void {
  try {
    const target = storage ?? window.localStorage;
    const state: HistoryState = { version: 1, entries: [...entries] };
    target.setItem(HISTORY_KEY, JSON.stringify(state));
  } catch {
    // Riwayat tetap hidup di memori bila storage tidak tersedia.
  }
}

export function addPracticeHistory(
  entries: readonly LatihanHistoryEntry[],
  entry: LatihanHistoryEntry,
): LatihanHistoryEntry[] {
  return [entry, ...entries.filter((item) => item.id !== entry.id)];
}

export function clearPracticeHistory(storage?: Storage): void {
  try {
    const target = storage ?? window.localStorage;
    target.removeItem(HISTORY_KEY);
  } catch {
    // Abaikan bila storage tidak tersedia.
  }
}
