import topicsData from "./topics.json";
import templatesData from "./templates.json";
import quiz1 from "./quiz/topik-1.json";
import quiz2 from "./quiz/topik-2.json";
import quiz3 from "./quiz/topik-3.json";
import quiz4 from "./quiz/topik-4.json";
import quiz5 from "./quiz/topik-5.json";
import type { QuizFile, TemplatesFile, TopikFile } from "./types";

export const topicsFile = topicsData as TopikFile;
export const topics = topicsFile.topik;
export const templatesFile = templatesData as TemplatesFile;
export const templates = templatesFile.templates;
export const konteksList = templatesFile.konteks;

const quizMap: Record<string, QuizFile> = {
  "topik-1": quiz1 as QuizFile,
  "topik-2": quiz2 as QuizFile,
  "topik-3": quiz3 as QuizFile,
  "topik-4": quiz4 as QuizFile,
  "topik-5": quiz5 as QuizFile,
};

export function getTopik(id: string | undefined) {
  return topics.find((topik) => topik.id === id);
}

export function getQuiz(id: string | undefined): QuizFile | undefined {
  if (!id) return undefined;
  return quizMap[id];
}

export const topikIds = topics.map((topik) => topik.id);
