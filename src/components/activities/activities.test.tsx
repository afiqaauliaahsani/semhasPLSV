import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { topics } from "../../content";
import type {
  EksplorasiLabelBagian,
  EksplorasiPasangkan,
  EksplorasiPeriksaKeseimbangan,
  EksplorasiKartuPersamaan,
  EksplorasiGarisPasangan,
} from "../../content/types";
import { GarisPasangan } from "./GarisPasangan";
import { KartuPersamaan } from "./KartuPersamaan";
import { LabelBagian } from "./LabelBagian";
import { Pasangkan } from "./Pasangkan";
import { PeriksaKeseimbangan } from "./PeriksaKeseimbangan";

function topik(id: string) {
  const found = topics.find((item) => item.id === id);
  if (!found) throw new Error(`Topik ${id} tidak ditemukan.`);
  return found;
}

function klikAwal(prefix: string) {
  const target = screen
    .getAllByRole("button")
    .find((button) =>
      button.getAttribute("aria-label")?.startsWith(prefix),
    );
  if (!target) throw new Error(`Tombol dengan awalan "${prefix}" tidak ditemukan.`);
  fireEvent.click(target);
}

describe("aktivitas LabelBagian", () => {
  it("bisa diselesaikan dengan ketuk-pilih lalu ketuk tujuan", () => {
    const data = topik("topik-1").eksplorasi as EksplorasiLabelBagian;
    render(<LabelBagian data={data} />);

    const pasangan: [string, string][] = [
      ["koefisien.", "Bagian 3,"],
      ["variabel.", "Bagian x,"],
      ["konstanta.", "Bagian 4,"],
    ];
    for (const [label, tujuan] of pasangan) {
      klikAwal(label);
      klikAwal(tujuan);
    }

    expect(
      screen.getByText(/Tepat! Semua bagian sudah dilabeli dengan benar/),
    ).toBeInTheDocument();
  });

  it("belum menampilkan hasil sebelum semua bagian terisi", () => {
    const data = topik("topik-1").eksplorasi as EksplorasiLabelBagian;
    render(<LabelBagian data={data} />);

    klikAwal("koefisien.");
    klikAwal("Bagian 3,");

    expect(screen.queryByText(/Tepat!|Belum tepat/)).not.toBeInTheDocument();
  });
});

describe("aktivitas Pasangkan", () => {
  it("bisa menyelesaikan semua pasangan dengan ketuk", () => {
    const data: EksplorasiPasangkan = {
      tipe: "pasangkan",
      judul: "Pasangkan Bentuk Sederhana",
      instruksi: "Pasangkan setiap bentuk dengan hasil penyederhanaannya.",
      soal: [
        { id: "s1", ekspresi: "4a + 2a", jawaban: "6a" },
        { id: "s2", ekspresi: "7x − 3x", jawaban: "4x" },
        { id: "s3", ekspresi: "2(y + 3)", jawaban: "2y + 6" },
        { id: "s4", ekspresi: "(a + 5) − (a − 2)", jawaban: "7" },
        { id: "s5", ekspresi: "5b − 2b + b", jawaban: "4b" },
      ],
      pilihan: [
        { id: "p1", teks: "6a" },
        { id: "p2", teks: "4x" },
        { id: "p3", teks: "2y + 6" },
        { id: "p4", teks: "7" },
        { id: "p5", teks: "4b" },
      ],
      pembahasan: "Gabungkan suku sejenis dulu. Kalikan bilangan di luar kurung ke setiap suku.",
    };
    render(<Pasangkan data={data} />);

    const pasangan: [string, string][] = [
      ["6a.", "Hasil untuk 4a + 2a"],
      ["4x.", "Hasil untuk 7x − 3x"],
      ["2y + 6.", "Hasil untuk 2(y + 3)"],
      ["7.", "Hasil untuk (a + 5) − (a − 2)"],
      ["4b.", "Hasil untuk 5b − 2b + b"],
    ];
    for (const [pilihan, tujuan] of pasangan) {
      klikAwal(pilihan);
      klikAwal(tujuan);
    }

    fireEvent.click(screen.getByRole("button", { name: /Cek Jawaban/ }));
    expect(
      screen.getByText(/Tepat! Semua pasangan sudah benar/),
    ).toBeInTheDocument();
  });
});

describe("aktivitas PeriksaKeseimbangan", () => {
  it("menilai pilihan keadaan timbangan dan menjelaskan nilai kedua ruas", () => {
    const data = topik("topik-2").eksplorasi as EksplorasiPeriksaKeseimbangan;
    render(<PeriksaKeseimbangan data={data} />);

    const grup = screen.getByRole("group", { name: /Pilihan keadaan timbangan percobaan 1/ });
    fireEvent.click(grup.querySelector("button") as HTMLButtonElement);

    expect(screen.getByText("Tepat!")).toBeInTheDocument();
    expect(screen.getByText(/Ruas kiri bernilai 6, ruas kanan bernilai 6/)).toBeInTheDocument();
  });

  it("menandai jawaban salah dan menjelaskan ruas yang berbeda", () => {
    const data = topik("topik-2").eksplorasi as EksplorasiPeriksaKeseimbangan;
    render(<PeriksaKeseimbangan data={data} />);

    const grup = screen.getByRole("group", { name: /Pilihan keadaan timbangan percobaan 2/ });
    fireEvent.click(grup.querySelector("button") as HTMLButtonElement);

    expect(screen.getByText("Belum tepat.")).toBeInTheDocument();
    expect(screen.getByText(/Ruas kiri bernilai 8, ruas kanan bernilai 9/)).toBeInTheDocument();
  });
});

describe("aktivitas KartuPersamaan", () => {
  it("langsung menilai kartu begitu pilihan ditekan", () => {
    const data = topik("topik-3").eksplorasi as EksplorasiKartuPersamaan;
    render(<KartuPersamaan data={data} />);

    const kartu1 = screen.getByRole("group", { name: /Pilihan jenis kartu 1/ });
    fireEvent.click(kartu1.querySelectorAll("button")[0]);

    expect(screen.getByText(/Ada tanda sama dengan, hanya satu variabel/)).toBeInTheDocument();
    expect(screen.getByText("1/6 dijawab")).toBeInTheDocument();
  });

  it("menandai kartu yang salah dan memberi penjelasan", () => {
    const data = topik("topik-3").eksplorasi as EksplorasiKartuPersamaan;
    render(<KartuPersamaan data={data} />);

    const kartu2 = screen.getByRole("group", { name: /Pilihan jenis kartu 2/ });
    fireEvent.click(kartu2.querySelectorAll("button")[0]);

    expect(screen.getByText("Belum tepat")).toBeInTheDocument();
    expect(screen.getByText(/pangkat tertingginya bukan satu/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Ulangi/ })).toBeInTheDocument();
  });
});

describe("aktivitas GarisPasangan", () => {
  it("menampilkan situasi dan meminta garis lengkap sebelum dicek", () => {
    const data = topik("topik-5").eksplorasi as EksplorasiGarisPasangan;
    render(<GarisPasangan data={data} />);

    expect(screen.getByText(/Situasi A/)).toBeInTheDocument();
    expect(screen.getByText(/Situasi C/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Cek Jawaban/ }));
    expect(
      screen.getByText(/Masih ada situasi yang belum dihubungkan/),
    ).toBeInTheDocument();
  });
});
