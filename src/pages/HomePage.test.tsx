import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { HomePage } from "./HomePage";

function renderBeranda() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe("Beranda", () => {
  it("menampilkan judul dan CTA utama", () => {
    renderBeranda();

    expect(screen.getByRole("heading", { name: /Belajar Persamaan Linear Satu Variabel/ })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Mulai Belajar/ }),
    ).toHaveAttribute("href", "/topik");
  });

  it("mengembalikan fokus ke tombol petunjuk setelah dialog ditutup", async () => {
    const user = userEvent.setup();
    renderBeranda();

    const trigger = screen.getByRole("button", { name: /Petunjuk Penggunaan/ });
    await user.click(trigger);

    expect(
      screen.getByRole("dialog", { name: "Cara Mainnya Singkat!" }),
    ).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Tutup petunjuk" })).toHaveFocus(),
    );

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
    await waitFor(() => expect(trigger).toHaveFocus());
  });
});
