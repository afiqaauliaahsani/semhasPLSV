import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AVATAR_AWAL, bacaAvatar, rapikanAvatar, simpanAvatar } from "../../lib/avatar";
import { PilihAvatar } from "./PilihAvatar";

afterEach(() => {
  window.localStorage.clear();
});

describe("Pilih avatar", () => {
  it("mengganti gaya kepala sesuai jenis kelamin lalu menyimpan pilihan", () => {
    const onSimpan = vi.fn();
    render(<PilihAvatar awal={AVATAR_AWAL} onSimpan={onSimpan} onTutup={() => {}} />);

    expect(screen.getByRole("button", { name: "Rambut pendek" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Perempuan" }));
    expect(screen.queryByRole("button", { name: "Pakai topi" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Pakai kerudung" }));
    fireEvent.click(screen.getByRole("button", { name: "Ungu" }));
    fireEvent.click(screen.getByRole("button", { name: "Pakai kacamata" }));
    fireEvent.click(screen.getByRole("button", { name: "Simpan avatar" }));

    expect(onSimpan).toHaveBeenCalledWith({
      ...AVATAR_AWAL,
      jenis: "perempuan",
      kepala: "kerudung",
      baju: "#7c3aed",
      kacamata: true,
    });
  });

  it("menyimpan avatar di perangkat dan merapikan data yang tidak cocok", () => {
    simpanAvatar({ ...AVATAR_AWAL, jenis: "perempuan", kepala: "rambut-kuncir" });
    expect(bacaAvatar()).toMatchObject({ jenis: "perempuan", kepala: "rambut-kuncir" });

    // Gaya kepala laki-laki tidak berlaku untuk perempuan, warna asing diganti bawaan.
    expect(rapikanAvatar({ jenis: "perempuan", kepala: "topi", baju: "#123456" })).toMatchObject({
      kepala: "rambut-kuncir",
      baju: AVATAR_AWAL.baju,
    });
  });
});
