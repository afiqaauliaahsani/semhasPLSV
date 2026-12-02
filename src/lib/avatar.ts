/** Pilihan tampilan avatar siswa di peta perjalanan. Disimpan di perangkat siswa. */

export type JenisKelamin = "laki-laki" | "perempuan";
export type GayaKepala = "rambut-pendek" | "topi" | "rambut-kuncir" | "kerudung";

export interface PilihanAvatar {
  jenis: JenisKelamin;
  kepala: GayaKepala;
  kulit: string;
  baju: string;
  kacamata: boolean;
}

export const WARNA_KULIT = [
  { id: "#fde7c7", nama: "Terang" },
  { id: "#e8b98a", nama: "Sawo matang" },
  { id: "#b07a4f", nama: "Gelap" },
];

export const WARNA_BAJU = [
  { id: "#0f766e", nama: "Hijau" },
  { id: "#2563eb", nama: "Biru" },
  { id: "#e11d48", nama: "Merah" },
  { id: "#7c3aed", nama: "Ungu" },
  { id: "#ea580c", nama: "Oranye" },
  { id: "#f8fafc", nama: "Putih" },
];

export const GAYA_KEPALA: Record<JenisKelamin, { id: GayaKepala; nama: string }[]> = {
  "laki-laki": [
    { id: "rambut-pendek", nama: "Rambut pendek" },
    { id: "topi", nama: "Pakai topi" },
  ],
  perempuan: [
    { id: "rambut-kuncir", nama: "Rambut kuncir" },
    { id: "kerudung", nama: "Pakai kerudung" },
  ],
};

export const AVATAR_AWAL: PilihanAvatar = {
  jenis: "laki-laki",
  kepala: "rambut-pendek",
  kulit: WARNA_KULIT[0].id,
  baju: WARNA_BAJU[0].id,
  kacamata: false,
};

const KUNCI = "plsv-avatar-v1";

/** Memastikan nilai tersimpan masih cocok dengan pilihan yang tersedia. */
export function rapikanAvatar(data: Partial<PilihanAvatar> | null | undefined): PilihanAvatar {
  const jenis: JenisKelamin = data?.jenis === "perempuan" ? "perempuan" : "laki-laki";
  const gaya = GAYA_KEPALA[jenis];
  const kepala = gaya.some((g) => g.id === data?.kepala) ? (data!.kepala as GayaKepala) : gaya[0].id;
  const kulit = WARNA_KULIT.some((w) => w.id === data?.kulit) ? data!.kulit! : AVATAR_AWAL.kulit;
  const baju = WARNA_BAJU.some((w) => w.id === data?.baju) ? data!.baju! : AVATAR_AWAL.baju;
  return { jenis, kepala, kulit, baju, kacamata: data?.kacamata === true };
}

export function bacaAvatar(): PilihanAvatar {
  try {
    const mentah = window.localStorage.getItem(KUNCI);
    return rapikanAvatar(mentah ? (JSON.parse(mentah) as Partial<PilihanAvatar>) : null);
  } catch {
    return AVATAR_AWAL;
  }
}

export function simpanAvatar(avatar: PilihanAvatar): void {
  try {
    window.localStorage.setItem(KUNCI, JSON.stringify(rapikanAvatar(avatar)));
  } catch {
    // Penyimpanan tidak tersedia; avatar tetap dipakai selama halaman terbuka.
  }
}
