import { useCallback, useEffect, useState } from "react";
import { simpanLatihanKeServer } from "../lib/kelas";
import {
  addPracticeHistory,
  clearPracticeHistory,
  loadPracticeHistory,
  savePracticeHistory,
  type LatihanHistoryEntry,
} from "../lib/practiceHistory";

export function usePracticeHistory() {
  const [riwayat, setRiwayat] = useState<LatihanHistoryEntry[]>(() =>
    loadPracticeHistory(),
  );

  useEffect(() => {
    savePracticeHistory(riwayat);
    void simpanLatihanKeServer(riwayat);
  }, [riwayat]);

  const tambahRiwayat = useCallback((entry: LatihanHistoryEntry) => {
    setRiwayat((current) => addPracticeHistory(current, entry));
  }, []);

  const hapusRiwayat = useCallback(() => {
    clearPracticeHistory();
    setRiwayat([]);
  }, []);

  return { riwayat, tambahRiwayat, hapusRiwayat };
}
