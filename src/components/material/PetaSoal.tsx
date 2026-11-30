import { Icon } from "../ui/Icon";

/**
 * Penanda progres soal di akhir materi. Teks soal tidak ditampilkan di sini,
 * baru terlihat di halaman kuis setelah siswa menekan Mulai.
 */
export function PetaSoal({
  soal,
  jumlahBenar,
  kuisSelesai,
}: {
  soal: { id: string }[];
  jumlahBenar: number;
  kuisSelesai: boolean;
}) {
  const sudahBenar = (i: number) => kuisSelesai && i < jumlahBenar;

  return (
    <div className="mt-4 flex items-center gap-1.5">
      {soal.map((item, i) => {
        const lulus = sudahBenar(i);
        return (
          <span
            key={item.id}
            role="img"
            aria-label={`Soal ${i + 1}${lulus ? ", sudah benar" : ", belum tuntas"}`}
            className={`grid h-10 flex-1 place-items-center rounded-full border-2 text-xs font-black shadow-[0_2px_0_rgb(47_42_36_/_0.18)] ${
              lulus
                ? "border-[#2f2a24] bg-good text-white"
                : "border-dashed border-[#2f2a24]/50 bg-white/80 text-slate-500"
            }`}
          >
            {lulus ? <Icon name="check" size={14} /> : i + 1}
          </span>
        );
      })}
    </div>
  );
}
