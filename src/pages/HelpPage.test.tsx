import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { HelpPage } from "./HelpPage";

describe("Petunjuk Penggunaan", () => {
  it("tampil sebagai popup dengan tiga langkah dan tombol mulai", () => {
    render(
      <MemoryRouter>
        <HelpPage />
      </MemoryRouter>,
    );

    const dialog = screen.getByRole("dialog", { name: "Cara Mainnya Singkat!" });
    expect(within(dialog).getByText("Petunjuk penggunaan")).toBeInTheDocument();
    const daftar = within(dialog).getByRole("list");
    expect(within(daftar).getAllByRole("listitem")).toHaveLength(3);
    for (const judul of [
      "Pilih Topik Belajar",
      "Pelajari Materi dan Kerjakan Kuis",
      "Coba Latihan Mandiri",
    ]) {
      expect(within(daftar).getByText(judul)).toBeInTheDocument();
    }
    expect(
      within(dialog).getByRole("link", { name: /Yuk, mulai petualanganmu/ }),
    ).toHaveAttribute("href", "/topik");
  });
});
