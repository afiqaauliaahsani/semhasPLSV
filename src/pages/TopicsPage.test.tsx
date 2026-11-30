import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProgressProvider } from "../hooks/useProgress";
import { TopicsPage } from "./TopicsPage";

function renderTopik() {
  return render(
    <MemoryRouter>
      <ProgressProvider>
        <TopicsPage />
      </ProgressProvider>
    </MemoryRouter>,
  );
}

function simpanProgres(topics: Record<string, object>) {
  window.localStorage.setItem(
    "plsv-progress-v1",
    JSON.stringify({ version: 1, topics }),
  );
}

function tuntas(bintang: number) {
  return {
    materiDibuka: true,
    kuisSelesai: true,
    skorTerakhir: { benar: bintang, total: 3 },
    bintang,
  };
}

function levelNode(nomor: number) {
  return screen.getByRole("button", { name: new RegExp(`^Level ${nomor}:`) });
}

const semuaId = ["topik-1", "topik-2", "topik-3", "topik-4", "topik-5"];

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("Daftar Topik sebagai peta perjalanan", () => {
  it("menampilkan semua level di peta dan menandai level yang sedang dimainkan", () => {
    renderTopik();

    expect(
      screen.getByRole("heading", { level: 1, name: "Daftar Topik" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^Level \d:/ })).toHaveLength(5);
    expect(levelNode(1)).toHaveAttribute("aria-current", "step");
    expect(levelNode(1)).toHaveAccessibleName(/Sedang dimainkan|Sekarang/);
    expect(levelNode(3)).toHaveAccessibleName(/Terkunci/);
    expect(screen.queryByRole("link", { name: /Mulai level/ })).not.toBeInTheDocument();
  });

  it("menampilkan pop-up level saat level diklik", () => {
    renderTopik();

    fireEvent.click(levelNode(1));
    const popup = screen.getByRole("dialog");
    expect(within(popup).getByText("Level 1 · Sedang dimainkan")).toBeInTheDocument();
    expect(within(popup).getByText("Misi level ini")).toBeInTheDocument();
    expect(within(popup).getByRole("link", { name: /Mainkan level/ })).toHaveAttribute(
      "href",
      "/topik/topik-1/materi",
    );
  });

  it("tetap membuka pop-up level terkunci dengan keterangan kunci", () => {
    renderTopik();

    fireEvent.click(levelNode(3));
    const popup = screen.getByRole("dialog");
    expect(within(popup).getByText("Level ini masih terkunci")).toBeInTheDocument();
    expect(
      within(popup).getByText(/Tuntaskan "Memahami Konsep Persamaan dan Kesetaraan" dulu/),
    ).toBeInTheDocument();
    expect(within(popup).queryByRole("link")).not.toBeInTheDocument();
  });

  it("membuka level berikutnya setelah level sebelumnya tuntas", () => {
    simpanProgres({ "topik-1": tuntas(3) });
    renderTopik();

    expect(levelNode(2)).toHaveAttribute("aria-current", "step");
    expect(levelNode(2)).toHaveAccessibleName(/Sekarang/);
    fireEvent.click(levelNode(1));
    expect(
      within(screen.getByRole("dialog")).getByRole("link", { name: /Ulangi level/ }),
    ).toHaveAttribute("href", "/topik/topik-1/materi");
  });

  it("menandai level yang sudah dimulai sebagai lanjutan", () => {
    simpanProgres({
      "topik-1": tuntas(3),
      "topik-2": { materiDibuka: true, kuisSelesai: false, bintang: 0 },
    });
    renderTopik();

    fireEvent.click(levelNode(2));
    expect(
      within(screen.getByRole("dialog")).getByRole("link", { name: /Mainkan level/ }),
    ).toHaveAttribute("href", "/topik/topik-2/materi");
  });

  it("merayakan semua level tuntas dan tetap menyediakan latihan", () => {
    simpanProgres(
      Object.fromEntries(semuaId.map((id, index) => [id, tuntas([3, 2, 3, 1, 2][index])])),
    );
    renderTopik();

    expect(screen.getByText("Semua level tuntas!")).toBeInTheDocument();
    expect(screen.getByLabelText("11 dari 15 bintang")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Buka Latihan Mandiri" })).toHaveAttribute(
      "href",
      "/latihan",
    );
  });

  it("tetap merender halaman saat localStorage memblokir akses", () => {
    vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
      throw new Error("storage diblokir");
    });
    vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new Error("storage diblokir");
    });

    renderTopik();

    expect(
      screen.getByRole("heading", { level: 1, name: "Daftar Topik" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^Level \d:/ })).toHaveLength(5);
  });
});
