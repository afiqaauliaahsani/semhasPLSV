import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { ProgressProvider } from "../hooks/useProgress";
import { MaterialPage } from "./MaterialPage";

const urutanTopik = ["topik-1", "topik-2", "topik-3", "topik-4", "topik-5"];
const JUMLAH_LANGKAH = 7;

function tuntaskanSebelum(id: string) {
  const index = urutanTopik.indexOf(id);
  window.localStorage.setItem(
    "plsv-progress-v1",
    JSON.stringify({
      version: 1,
      topics: Object.fromEntries(
        urutanTopik.slice(0, index).map((topikId) => [
          topikId,
          {
            materiDibuka: true,
            kuisSelesai: true,
            skorTerakhir: { benar: 3, total: 3 },
            bintang: 3,
          },
        ]),
      ),
    }),
  );
}

function renderMateri(id = "topik-1") {
  if (!window.localStorage.getItem("plsv-progress-v1")) tuntaskanSebelum(id);
  return render(
    <MemoryRouter initialEntries={[`/topik/${id}/materi`]}>
      <ProgressProvider>
        <Routes>
          <Route path="/topik/:topikId/materi" element={<MaterialPage />} />
          <Route path="/topik/:topikId/kuis" element={<p>Halaman kuis</p>} />
        </Routes>
      </ProgressProvider>
    </MemoryRouter>,
  );
}

/** Menyelesaikan langkah aktif: video ditonton sampai habis, atau tantangan dijawab. */
function selesaikanLangkah() {
  const video = screen.queryByTestId("video-player");
  if (video) fireEvent.ended(video);
  const kotak = screen.queryByRole("button", { name: /Kotak jawaban/ });
  if (kotak) {
    const pilihan = screen
      .getAllByRole("button")
      .find((button) =>
        button.getAttribute("aria-label")?.includes("Tekan untuk memilih, atau seret ke kotak jawaban."),
      );
    if (pilihan) fireEvent.click(pilihan);
    fireEvent.click(kotak);
  }
}

/** Pindah ke langkah berikutnya lewat tombol Berikutnya di navigasi langkah. */
function langkahBerikutnya() {
  selesaikanLangkah();
  const tombol = screen.getAllByRole("button", { name: /Berikutnya/ });
  fireEvent.click(tombol[tombol.length - 1]);
}

/** Dari langkah 1, pindah ke langkah nomor tertentu. */
function keLangkah(nomor: number) {
  for (let i = 1; i < nomor; i += 1) langkahBerikutnya();
}

afterEach(() => {
  window.localStorage.clear();
});

describe("Halaman Materi", () => {
  it("menampilkan satu langkah per layar dengan tombol sebelumnya dan berikutnya", () => {
    renderMateri();

    expect(
      screen.getByRole("heading", { level: 1, name: /Mengenal Unsur-Unsur Bentuk Aljabar/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(`Langkah 1 dari ${JUMLAH_LANGKAH} · Tonton`),
    ).toBeInTheDocument();
    expect(screen.getByText("Video animasi")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sebelumnya/ })).toBeDisabled();
    expect(screen.queryByText("Catatan lengkap")).not.toBeInTheDocument();
    expect(screen.queryByText(/Kartu kilat/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Ronde kilat/)).not.toBeInTheDocument();
  });

  it("membiarkan lanjut dari video tanpa harus menontonnya sampai habis", () => {
    renderMateri();

    expect(screen.getByRole("button", { name: /Berikutnya/ })).not.toBeDisabled();
    expect(
      screen.queryByText("Tonton videonya sampai selesai dulu, ya."),
    ).not.toBeInTheDocument();
  });

  it("tetap menahan materi tertulis sampai tantangan dijawab", () => {
    renderMateri();

    keLangkah(2);
    expect(screen.getByRole("button", { name: /Berikutnya/ })).toBeDisabled();
    expect(
      screen.getByText("Jawab tantangan cepat dulu, ya."),
    ).toBeInTheDocument();
  });

  it("menampilkan satu bagian materi saja dan kembali dengan Sebelumnya", () => {
    renderMateri();

    keLangkah(2);
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Mengenal Variabel",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Bagian 1 dari 4/)).toBeInTheDocument();
    expect(screen.queryByText("Mengenal Koefisien")).not.toBeInTheDocument();
    expect(screen.queryByText(/Bilangan yang nilainya tetap/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Sebelumnya/ }));
    expect(
      screen.getByText(`Langkah 1 dari ${JUMLAH_LANGKAH} · Tonton`),
    ).toBeInTheDocument();
  });

  it("menampilkan bagian berikutnya tanpa bagian sebelumnya", () => {
    renderMateri();

    keLangkah(3);
    expect(screen.getByText(/bilangan yang nilainya tetap/)).toBeInTheDocument();
    expect(screen.getByText(/Bagian 2 dari 4/)).toBeInTheDocument();
  });

  it("menilai tantangan cepat di akhir bagian", () => {
    renderMateri();

    keLangkah(2);
    fireEvent.click(screen.getByRole("button", { name: /^Jumlah apel Andi\./ }));
    fireEvent.click(screen.getByRole("button", { name: /Kotak jawaban/ }));
    expect(screen.getByText("Tepat!")).toBeInTheDocument();
    expect(
      screen.getByText(/mewakili jumlah apel Andi yang belum diketahui/),
    ).toBeInTheDocument();
  });

  it("menilai tantangan koefisien pada bagian ketiga", () => {
    renderMateri();

    keLangkah(4);
    expect(
      screen.getByRole("heading", { level: 2, name: /Koefisien/ }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^6\./ }));
    fireEvent.click(screen.getByRole("button", { name: /Kotak jawaban/ }));
    expect(screen.getByText("Tepat!")).toBeInTheDocument();
  });

  it("menampilkan langkah kuis terakhir dengan tautan ke kuis", () => {
    renderMateri();

    keLangkah(JUMLAH_LANGKAH);
    expect(screen.getByRole("link", { name: /Level berikutnya/ })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Cek pemahaman" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Mulai kuis/ })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Level berikutnya/ }),
    ).toBeInTheDocument();
  });

  it("menanyakan kesiapan siswa sebelum kuis dimulai", () => {
    renderMateri();

    keLangkah(JUMLAH_LANGKAH);
    fireEvent.click(screen.getByRole("button", { name: /Mulai kuis/ }));
    expect(
      screen.getByRole("dialog", { name: "Sudah siap mengerjakan kuis?" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/tidak dapat kembali ke halaman materi/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Belajar lagi" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Mulai kuis/ }));
    fireEvent.click(screen.getByRole("button", { name: "Ya, saya siap!" }));
    expect(screen.getByText("Halaman kuis")).toBeInTheDocument();
  });

  it("tidak menampilkan teks soal di halaman materi, hanya penanda progres", () => {
    renderMateri();

    keLangkah(JUMLAH_LANGKAH);
    expect(screen.getByRole("img", { name: "Soal 2, belum tuntas" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("img", { name: "Soal 2, belum tuntas" }));
    expect(screen.queryByText(/Belum tuntas/)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Jawab soal ini/ })).not.toBeInTheDocument();
  });

  it("berpindah ke topik berikutnya dan mulai dari langkah pertama", () => {
    tuntaskanSebelum("topik-2");
    renderMateri();

    keLangkah(JUMLAH_LANGKAH);
    fireEvent.click(screen.getByRole("link", { name: /Level berikutnya/ }));

    expect(
      screen.getByRole("heading", { level: 1, name: /Memahami Konsep Persamaan dan Kesetaraan/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(`Langkah 1 dari ${JUMLAH_LANGKAH} · Tonton`),
    ).toBeInTheDocument();
  });

  it("menampilkan status selesai dan skor dari progres tersimpan", () => {
    window.localStorage.setItem(
      "plsv-progress-v1",
      JSON.stringify({
        version: 1,
        topics: {
          "topik-1": {
            materiDibuka: true,
            kuisSelesai: true,
            skorTerakhir: { benar: 3, total: 3 },
            bintang: 3,
          },
        },
      }),
    );

    renderMateri();

    expect(screen.getByText("Topik selesai")).toBeInTheDocument();
    expect(screen.getByText("3/3")).toBeInTheDocument();
    keLangkah(JUMLAH_LANGKAH);
    expect(screen.getByRole("button", { name: /Ulangi/ })).toBeInTheDocument();
    expect(
      screen.getByText(/Skor 3\/3\. Setiap jawaban benar/),
    ).toBeInTheDocument();
  });
});
