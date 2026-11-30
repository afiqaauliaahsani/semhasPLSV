import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ProgressProvider } from "../hooks/useProgress";
import { PracticePage } from "./PracticePage";

function renderLatihan() {
  return render(
    <MemoryRouter>
      <ProgressProvider>
        <PracticePage />
      </ProgressProvider>
    </MemoryRouter>,
  );
}

const HISTORY_KEY = "plsv-latihan-riwayat-v1";

describe("dialog Latihan Mandiri", () => {
  it("tampil saat topik belum lengkap dan bisa dilewati", () => {
    renderLatihan();

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Selesaikan topiknya dulu");
    expect(dialog).toHaveTextContent("tetap boleh masuk");
    expect(
      screen.getByRole("link", { name: /Ke Daftar Topik/ }),
    ).toHaveAttribute("href", "/topik");

    fireEvent.click(screen.getByRole("button", { name: /Masuk sekarang/ }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Pilih konteks cerita" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Olahraga/ }),
    ).toBeInTheDocument();
  });

  it("tidak tampil bila semua topik sudah selesai", () => {
    window.localStorage.setItem(
      "plsv-progress-v1",
      JSON.stringify({
        version: 1,
        topics: Object.fromEntries(
          ["topik-1", "topik-2", "topik-3", "topik-4", "topik-5"].map((id) => [
            id,
            {
              materiDibuka: true,
              kuisSelesai: true,
              skorTerakhir: { benar: 5, total: 5 },
              bintang: 3,
            },
          ]),
        ),
      }),
    );

    renderLatihan();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Pilih konteks cerita" }),
    ).toBeInTheDocument();
  });

  it("menampilkan dunia tanpa jumlah cerita tetap", () => {
    renderLatihan();
    fireEvent.click(screen.getByRole("button", { name: /Masuk sekarang/ }));

    expect(screen.getByText("Soal tanpa batas")).toBeInTheDocument();
    expect(screen.queryByText("3 variasi")).not.toBeInTheDocument();
    expect(screen.queryByText("3 cerita")).not.toBeInTheDocument();

    const olahraga = screen.getByRole("button", { name: /^Olahraga:/ });
    expect(olahraga).toHaveTextContent("Jarak & poin");
    expect(olahraga).toHaveAccessibleName(/Soal tanpa batas/);
    expect(olahraga).not.toHaveTextContent(
      "Jarak, putaran, dan poin pertandingan.",
    );
  });

  it("membuka soal pertama saat sebuah dunia dipilih", () => {
    renderLatihan();
    fireEvent.click(screen.getByRole("button", { name: /Masuk sekarang/ }));

    fireEvent.click(screen.getByRole("button", { name: /^Olahraga:/ }));

    expect(
      screen.getByRole("heading", { name: "Selesaikan cerita ini" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Latihan Mandiri · Olahraga/)).toBeInTheDocument();
    expect(screen.queryByText(/Langkah 1 dari/)).not.toBeInTheDocument();
    expect(screen.getByText("Pahami", { selector: "span" })).toBeInTheDocument();
    expect(
      screen.queryByText(/Kerjakan empat langkah secara berurutan/),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Soal ini dibuat otomatis dari template cerita/),
    ).not.toBeInTheDocument();
  });

  it("menampilkan peta langkah dan potongan jawaban tanpa tombol hint", () => {
    renderLatihan();
    fireEvent.click(screen.getByRole("button", { name: /Masuk sekarang/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Olahraga:/ }));

    expect(screen.queryByRole("button", { name: /Lihat petunjuk/ })).not.toBeInTheDocument();
    expect(screen.getByText("Memahami Permasalahan", { selector: "h2" })).toBeInTheDocument();

    const kotak = screen.getAllByRole("textbox")[0];
    fireEvent.change(kotak, {
      target: { value: "x = " },
    });
    expect(kotak).toHaveValue("x = ");

    const tandai = screen.getByRole("button", { name: /Tandai pertanyaan/ });
    expect(tandai).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(tandai);
    expect(tandai).toHaveAttribute("aria-pressed", "true");
  });

  it("memvalidasi langkah variabel tanpa mengulang kata tepat", () => {
    // Dikunci ke template pertama olahraga (olahraga-01) agar hasilnya tidak acak.
    const acak = vi.spyOn(Math, "random").mockReturnValue(0);
    try {
      renderLatihan();
      fireEvent.click(screen.getByRole("button", { name: /Masuk sekarang/ }));
      fireEvent.click(screen.getByRole("button", { name: /^Olahraga:/ }));

      // olahraga-01 dengan acak 0: a = 2, x = 2, b = 1, c = 5.
      // Urutan kotak langkah variabel: jumlah (a), total (c), lalu variabel (x).
      const kotak = screen.getAllByRole("textbox");
      fireEvent.change(kotak[0], { target: { value: "2" } });
      fireEvent.change(kotak[1], { target: { value: "5" } });
      fireEvent.change(kotak[2], { target: { value: "panjang satu putaran lintasan" } });
      fireEvent.click(screen.getByRole("button", { name: /Periksa Jawaban/ }));

      const status = screen.getByRole("status");
      expect(status).toHaveTextContent("Bagus!");
      expect(status).toHaveTextContent("Yang ditanyakan:");
      expect(status).not.toHaveTextContent("Tepat!Tepat!");
      expect(screen.getByRole("button", { name: /Lanjut/ })).toHaveFocus();
      expect(kotak[2]).toBeDisabled();
    } finally {
      acak.mockRestore();
    }
  });

  it("menampilkan riwayat latihan dari penyimpanan lokal", () => {
    window.localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify({
        version: 1,
        entries: [
          {
            id: "olahraga-01:3:300:1950:0",
            konteks: "olahraga",
            templateId: "olahraga-01",
            cerita:
              "Rian berlari 3 putaran di lintasan yang sama, lalu menambah 300 meter. Total jarak yang ia tempuh 1950 meter. Berapa panjang satu putaran lintasan?",
            variabel: "panjang satu putaran lintasan (x)",
            model: "3x + 300 = 1950",
            nilai: "550 meter",
            kesimpulan: "Jadi, panjang satu putaran lintasan 550 meter.",
          },
        ],
      }),
    );

    renderLatihan();
    fireEvent.click(screen.getByRole("button", { name: /Masuk sekarang/ }));

    const riwayat = screen.getByRole("region", { name: /Riwayat latihan/ });
    expect(within(riwayat).getByText("1 selesai")).toBeInTheDocument();
    expect(within(riwayat).getAllByText("550 meter").length).toBeGreaterThan(0);
    expect(
      within(riwayat).getAllByText(/Rian berlari/).length,
    ).toBeGreaterThan(0);
    expect(within(riwayat).getByText("4/4")).toBeInTheDocument();
  });

  it("mengosongkan riwayat setelah konfirmasi", async () => {
    window.localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify({
        version: 1,
        entries: [
          {
            id: "musik-01:2:500:1500:0",
            konteks: "musik",
            templateId: "musik-01",
            cerita: "Contoh cerita musik.",
            variabel: "durasi lagu (x)",
            model: "2x + 500 = 1500",
            nilai: "500 menit",
            kesimpulan: "Jadi, durasi lagu 500 menit.",
          },
        ],
      }),
    );

    renderLatihan();
    fireEvent.click(screen.getByRole("button", { name: /Masuk sekarang/ }));

    const riwayat = screen.getByRole("region", { name: /Riwayat latihan/ });
    fireEvent.click(
      within(riwayat).getByRole("button", { name: /Hapus semua riwayat/ }),
    );
    fireEvent.click(
      within(riwayat).getByRole("button", { name: "Ya, hapus" }),
    );

    expect(
      within(riwayat).getByText(/Belum ada cerita selesai/),
    ).toBeInTheDocument();
    await waitFor(() => {
      const raw = window.localStorage.getItem(HISTORY_KEY);
      expect(raw).not.toBeNull();
      expect(JSON.parse(raw ?? "{}").entries).toEqual([]);
    });
  });

});
