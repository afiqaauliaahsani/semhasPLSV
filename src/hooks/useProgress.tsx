import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { topikIds } from "../content";
import { simpanProgresKeServer } from "../lib/kelas";
import {
  allTopicsComplete,
  emptyProgress,
  isTopicComplete,
  loadProgress,
  markMaterialOpened,
  markQuizCompleted,
  maxBintang,
  resetProgress as resetStoredProgress,
  saveProgress,
  topicStatus,
  totalBintang,
  type ProgressState,
  type TopicProgress,
  type TopicStatus,
} from "../lib/progress";

interface ProgressContextValue {
  progress: ProgressState;
  markMaterial: (topicId: string) => void;
  markQuiz: (topicId: string, benar: number, total: number) => void;
  resetProgress: () => void;
  topicProgress: (topicId: string) => TopicProgress | undefined;
  statusFor: (topicId: string) => TopicStatus;
  isComplete: (topicId: string) => boolean;
  allComplete: boolean;
  stars: number;
  maxStars: number;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
    // Jeda singkat agar beberapa perubahan beruntun hanya dikirim sekali.
    const timer = window.setTimeout(() => {
      void simpanProgresKeServer(progress);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [progress]);

  const markMaterial = useCallback((topicId: string) => {
    setProgress((current) => markMaterialOpened(current, topicId));
  }, []);

  const markQuiz = useCallback((topicId: string, benar: number, total: number) => {
    setProgress((current) => markQuizCompleted(current, topicId, benar, total));
  }, []);

  const resetProgress = useCallback(() => {
    resetStoredProgress();
    setProgress(emptyProgress());
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      markMaterial,
      markQuiz,
      resetProgress,
      topicProgress: (topicId) => progress.topics[topicId],
      statusFor: (topicId) => topicStatus(progress.topics[topicId]),
      isComplete: (topicId) => isTopicComplete(progress.topics[topicId]),
      allComplete: allTopicsComplete(progress, topikIds),
      stars: totalBintang(progress, topikIds),
      maxStars: maxBintang(topikIds),
    }),
    [progress, markMaterial, markQuiz, resetProgress],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("useProgress harus dipakai di dalam ProgressProvider.");
  return context;
}
