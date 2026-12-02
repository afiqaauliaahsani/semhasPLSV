import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BalanceSimulator } from "./BalanceSimulator";

/** Pilih operasi, isi bilangan, lalu tekan Terapkan. */
function jalankan(operasi: "Tambah" | "Kurang" | "Kali" | "Bagi", nilai: string) {
  fireEvent.click(screen.getByRole("button", { name: operasi }));
  fireEvent.change(screen.getByLabelText("Bilangan"), { target: { value: nilai } });
  fireEvent.click(screen.getByRole("button", { name: /Terapkan/ }));
}

describe("BalanceSimulator", () => {
  it("tetap seimbang saat operasi diterapkan pada kedua ruas", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 15" />);

    expect(screen.getByText("Seimbang")).toBeInTheDocument();
    jalankan("Tambah", "3");

    expect(screen.getByText("Seimbang")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Kedua ruas setara" })).toBeInTheDocument();
  });

  it("menjadi miring saat operasi hanya diterapkan pada satu ruas", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 15" />);

    // Mengetuk kartu ruas kanan melepas pilihannya, sehingga tinggal ruas kiri.
    fireEvent.click(screen.getByRole("button", { name: /^Ruas kanan:/ }));
    expect(screen.getByText(/Kamu baru memilih ruas kiri/)).toBeInTheDocument();
    jalankan("Tambah", "3");

    expect(screen.getByText(/Ruas kiri lebih berat/)).toBeInTheDocument();
    expect(screen.getByText("Miring")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Kedua ruas tidak setara" })).toBeInTheDocument();
  });

  it("menampilkan setiap suku dalam bungkusnya dan pratinjau operasi", () => {
    render(<BalanceSimulator persamaanAwal="7x + 5000 = 117000" tanpaTimbangan />);

    expect(screen.getByText("+ 5.000")).toBeInTheDocument();
    expect(screen.getByText("117.000")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Kurang" }));
    fireEvent.change(screen.getByLabelText("Bilangan"), { target: { value: "5.000" } });
    expect(screen.getAllByText("− 5.000")).toHaveLength(2);
    expect(screen.getByText(/Kamu akan mengurangkan 5\.000 dari kedua ruas/)).toBeInTheDocument();
  });

  it("bisa mengoperasikan satu suku saja dan timbangan menjadi miring", () => {
    render(<BalanceSimulator persamaanAwal="8x + 2 = 18" />);

    // Hanya suku 8x yang dibagi 2, ruas kanan tidak dipilih.
    fireEvent.click(screen.getByRole("button", { name: /^Ruas kanan:/ }));
    fireEvent.click(screen.getByRole("button", { name: "Suku 8x" }));
    expect(screen.getByText(/Kamu baru memilih ruas kiri/)).toBeInTheDocument();
    jalankan("Bagi", "2");

    expect(screen.getByText("Miring")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Kedua ruas tidak setara" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Suku 4x" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Suku + 2" })).toBeInTheDocument();
  });

  it("menemukan penyelesaian lewat dua operasi yang setara", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 15" />);

    jalankan("Kurang", "7");
    expect(screen.getByText("Seimbang")).toBeInTheDocument();

    jalankan("Bagi", "2");

    expect(screen.getByText(/Penyelesaian ditemukan: x = 4/)).toBeInTheDocument();
    expect(screen.getAllByText("Selesai").length).toBeGreaterThan(0);
  });

  it("menandai persamaan selesai dengan centang hijau, juga di mode Latihan Mandiri", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 15" compact tanpaTimbangan />);

    jalankan("Kurang", "7");
    jalankan("Bagi", "2");

    expect(screen.getByRole("img", { name: "Persamaan selesai" })).toBeInTheDocument();
  });

  it("tidak menyatakan penyelesaian bila operasi hanya diterapkan pada satu ruas", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 15" />);

    jalankan("Kurang", "7");
    // Ruas kanan dilepas, lalu bagi hanya ruas kiri: x sudah sendirian di kiri, tetapi tidak setara.
    fireEvent.click(screen.getByRole("button", { name: /^Ruas kanan:/ }));
    jalankan("Bagi", "2");

    expect(screen.getByText("Miring")).toBeInTheDocument();
    expect(screen.queryByText(/Penyelesaian ditemukan/)).not.toBeInTheDocument();
  });

  it("memberi pesan bila operasi atau angka belum dipilih", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 15" />);

    fireEvent.click(screen.getByRole("button", { name: /Terapkan/ }));
    expect(screen.getByRole("alert")).toHaveTextContent(/Pilih operasinya dulu/);
  });

  it("membatalkan suku di ruas kiri saat suku khusus di ruas kanan dipilih", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 3x + 15" />);

    fireEvent.click(screen.getByRole("button", { name: "Suku 2x" }));
    fireEvent.click(screen.getByRole("button", { name: "Suku 3x" }));

    expect(screen.getByRole("button", { name: "Suku 2x" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Suku 3x" })).toHaveAttribute("aria-pressed", "true");
  });

  it("tetap memilih suku di ruas kiri saat seluruh ruas kanan ditambahkan", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 15" />);

    fireEvent.click(screen.getByRole("button", { name: "Suku 2x" }));
    fireEvent.click(screen.getByRole("button", { name: /^Ruas kanan:/ }));

    expect(screen.getByRole("button", { name: "Suku 2x" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /^Ruas kanan:/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("memilih kedua suku di satu ruas bila keduanya diketuk", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 15" />);

    fireEvent.click(screen.getByRole("button", { name: "Suku 2x" }));
    fireEvent.click(screen.getByRole("button", { name: "Suku + 7" }));

    expect(screen.getByRole("button", { name: /^Ruas kiri:/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("mengurungkan langkah terakhir", () => {
    render(<BalanceSimulator persamaanAwal="2x + 7 = 15" />);

    fireEvent.click(screen.getByRole("button", { name: "Ruas kiri" }));
    jalankan("Tambah", "1");
    expect(screen.getByText("Miring")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Urungkan/ }));
    expect(screen.getByText("Seimbang")).toBeInTheDocument();
  });
});
