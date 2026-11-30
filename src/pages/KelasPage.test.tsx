import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as kelas from "../lib/kelas";
import { KelasPage } from "./KelasPage";

vi.mock("../lib/kelas", () => ({
  layananTersedia: vi.fn(() => true),
  ambilPeran: vi.fn(),
  masukGuru: vi.fn(),
  daftarGuru: vi.fn(),
  namaPenggunaGuru: (email: string) => email.replace(/@plsv\.local$/, ""),
  keluarGuru: vi.fn(),
  daftarKelasSaya: vi.fn(),
  buatKelas: vi.fn(),
  gabungKelas: vi.fn(),
  ambilProgresKelas: vi.fn(),
}));

function renderKelas() {
  return render(
    <MemoryRouter>
      <KelasPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(kelas.layananTersedia).mockReturnValue(true);
  vi.mocked(kelas.ambilPeran).mockResolvedValue({ jenis: "tamu" });
  vi.mocked(kelas.daftarKelasSaya).mockResolvedValue([]);
  vi.mocked(kelas.ambilProgresKelas).mockResolvedValue([]);
  vi.mocked(kelas.gabungKelas).mockResolvedValue(undefined);
  vi.mocked(kelas.masukGuru).mockResolvedValue(undefined);
});

describe("Halaman Kelas", () => {
  it("menampilkan form siswa lebih dulu dan bisa beralih ke form guru", async () => {
    const user = userEvent.setup();
    renderKelas();

    expect(await screen.findByLabelText(/Kode kelas/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Nama pengguna")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Guru" }));

    expect(screen.getByLabelText("Nama pengguna")).toBeInTheDocument();
    expect(screen.getByLabelText("Kata sandi")).toBeInTheDocument();
    expect(screen.queryByLabelText(/Kode kelas/)).not.toBeInTheDocument();
  });

  it("memberi tahu bila layanan kelas belum aktif", async () => {
    vi.mocked(kelas.layananTersedia).mockReturnValue(false);
    renderKelas();

    expect(
      await screen.findByText("Fitur kelas belum aktif di perangkat ini."),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText(/Kode kelas/)).not.toBeInTheDocument();
  });

  it("menampilkan kode kelas milik guru yang sudah masuk", async () => {
    vi.mocked(kelas.ambilPeran).mockResolvedValue({
      jenis: "guru",
      email: "guru@contoh.id",
    });
    vi.mocked(kelas.daftarKelasSaya).mockResolvedValue([
      { id: "1", nama: "VII A", kode: "K7MQ2A" },
    ]);
    const user = userEvent.setup();
    renderKelas();

    await user.click(await screen.findByRole("button", { name: "Buat kelas" }));

    expect(screen.getByText("K7MQ2A")).toBeInTheDocument();
    expect(screen.getByText("VII A")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Simpan" })).toBeInTheDocument();
  });

  it("menampilkan posisi level dan bintang setiap siswa untuk guru", async () => {
    vi.mocked(kelas.ambilPeran).mockResolvedValue({
      jenis: "guru",
      email: "guru@contoh.id",
    });
    vi.mocked(kelas.daftarKelasSaya).mockResolvedValue([
      { id: "1", nama: "VII A", kode: "K7MQ2A" },
    ]);
    vi.mocked(kelas.ambilProgresKelas).mockResolvedValue([
      {
        userId: "siswa-1",
        nama: "Rina",
        topik: {
          "topik-1": { mulai: true, tuntas: true, bintang: 3, skorBenar: 3, skorTotal: 3 },
        },
        latihan: [],
      },
    ]);
    renderKelas();

    expect(await screen.findByText("Rina")).toBeInTheDocument();
    expect(screen.getByText(/^1\/\d+ selesai$/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Rina/ }));
    expect(screen.getByText(/Sudah selesai/)).toBeInTheDocument();
    expect(screen.getByText(/Skor kuis: 3 dari 3 benar, 3 bintang/)).toBeInTheDocument();
    expect(screen.getByText("Belum ada soal latihan yang selesai.")).toBeInTheDocument();
    expect(kelas.ambilProgresKelas).toHaveBeenCalledWith("1");
  });

  it("mengirim kode dan nama panggilan siswa lalu menampilkan status terhubung", async () => {
    const user = userEvent.setup();
    vi.mocked(kelas.ambilPeran)
      .mockResolvedValueOnce({ jenis: "tamu" })
      .mockResolvedValue({ jenis: "siswa", panggilan: "Rina" });
    renderKelas();

    await screen.findByLabelText(/Kode kelas/);
    await user.type(screen.getByLabelText(/Kode kelas/), "k7mq2a");
    await user.type(screen.getByLabelText(/^Nama$/), "Rina");
    await user.click(screen.getByRole("button", { name: "Gabung kelas" }));

    await waitFor(() =>
      expect(kelas.gabungKelas).toHaveBeenCalledWith("K7MQ2A", "Rina"),
    );
    expect(await screen.findByText(/Halo, Rina/)).toBeInTheDocument();
  });
});
