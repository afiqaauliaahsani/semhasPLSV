import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BalanceSimulator } from "./BalanceSimulator";

/** Isi bilangan di samping tombol operasi, lalu tekan tombol operasinya. */
function jalankan(operasi: "Tambah" | "Kurang" | "Kali" | "Bagi", nilai: string) {
  fireEvent.change(screen.getByLabelText(`Bilangan untuk ${operasi.toLowerCase()}`), {
    target: { value: nilai },
  });
  fireEvent.click(screen.getByRole("button", { name: operasi }));
}

describe("BalanceSimulator", () => {
  it("tetap seimbang saat operasi diterapkan pada kedua ruas", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 15" />);

    expect(screen.getByText("Seimbang")).toBeInTheDocument();
    jalankan("Tambah", "3");

    expect(screen.getByText("Seimbang")).toBeInTheDocument();
  });

  it("menjadi miring saat operasi hanya diterapkan pada satu ruas", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 15" />);

    fireEvent.click(screen.getByRole("button", { name: "Kiri" }));
    jalankan("Tambah", "3");

    expect(screen.getByText(/Ruas kiri lebih berat/)).toBeInTheDocument();
    expect(screen.getByText("Miring")).toBeInTheDocument();
  });

  it("menemukan penyelesaian lewat dua operasi yang setara", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 15" />);

    jalankan("Kurang", "7");
    expect(screen.getByText("Seimbang")).toBeInTheDocument();

    jalankan("Bagi", "2");

    expect(
      screen.getByText(/Penyelesaian ditemukan: x = 4/),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Selesai").length).toBeGreaterThan(0);
  });

  it("mengurungkan langkah terakhir", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 15" />);

    fireEvent.click(screen.getByRole("button", { name: "Kiri" }));
    jalankan("Tambah", "1");
    expect(screen.getByText("Miring")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Urungkan/ }));
    expect(screen.getByText("Seimbang")).toBeInTheDocument();
  });
});
