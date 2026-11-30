import { Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { ProgressProvider } from "./hooks/useProgress";
import { HelpPage } from "./pages/HelpPage";
import { DaftarGuruPage } from "./pages/DaftarGuruPage";
import { HomePage } from "./pages/HomePage";
import { KelasPage } from "./pages/KelasPage";
import { MaterialPage } from "./pages/MaterialPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PracticePage } from "./pages/PracticePage";
import { QuizPage } from "./pages/QuizPage";
import { TopicsPage } from "./pages/TopicsPage";

export default function App() {
  return (
    <ProgressProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="topik" element={<TopicsPage />} />
          <Route path="topik/:topikId/materi" element={<MaterialPage />} />
          <Route path="topik/:topikId/kuis" element={<QuizPage />} />
          <Route path="latihan" element={<PracticePage />} />
          <Route path="petunjuk" element={<HelpPage />} />
          <Route path="kelas" element={<KelasPage />} />
          <Route path="kelas/buat-akun-guru" element={<DaftarGuruPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ProgressProvider>
  );
}
