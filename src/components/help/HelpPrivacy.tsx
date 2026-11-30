import { useState } from "react";
import { topics } from "../../content";
import { useProgress } from "../../hooks/useProgress";
import { buatBerkasProgres, namaBerkasProgres } from "../../lib/progress";
import { Button } from "../ui/Button";
import { Feedback } from "../ui/Feedback";
import { Modal } from "../ui/Modal";

export function HelpPrivacy() {
  const { progress, stars, maxStars, resetProgress } = useProgress();
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [pesan, setPesan] = useState("");
  const [namaPanggilan, setNamaPanggilan] = useState("");

  const persen = Math.min(100, Math.round((stars / maxStars) * 100));

  function hapusProgres() {
    resetProgress();
    setKonfirmasi(false);
    setPesan("Progres belajar di perangkat ini sudah dihapus.");
  }

  function unduhProgres() {
    try {
      const berkas = buatBerkasProgres(progress, topics, namaPanggilan);
      const blob = new Blob([JSON.stringify(berkas, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const tautan = document.createElement("a");
      tautan.href = url;
      tautan.download = namaBerkasProgres(new Date(berkas.dibuatPada));
      tautan.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setPesan("Berkas progres sudah diunduh. Kirim berkas ini ke guru.");
    } catch {
      setPesan("Berkas tidak bisa diunduh di browser ini.");
    }
  }

  return (
    <section
      aria-labelledby="progres-judul"
      className="rounded-[1.5rem] border-2 border-[#2f2a24] bg-white p-4 shadow-[4px_5px_0_rgb(47_42_36_/_0.16)]"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="progres-judul" className="font-black text-ink">
          Progres kamu
        </h2>
        <span className="text-sm font-black text-ink">
          {stars} / {maxStars} bintang
        </span>
      </div>
      <div
        className="mt-3 h-3 overflow-hidden rounded-full border-2 border-[#2f2a24] bg-[#f4efe2]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={maxStars}
        aria-valuenow={stars}
        aria-label={`Progres tersimpan: ${stars} dari ${maxStars} bintang`}
      >
        <span className="block h-full bg-good" style={{ width: `${persen}%` }} />
      </div>

      <div className="mt-4">
        <label htmlFor="nama-panggilan" className="text-sm font-bold text-ink">
          Nama panggilan (opsional)
        </label>
        <input
          id="nama-panggilan"
          type="text"
          maxLength={40}
          value={namaPanggilan}
          onChange={(event) => setNamaPanggilan(event.target.value)}
          placeholder="Contoh: Rina"
          className="input mt-1.5"
        />
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Button onClick={unduhProgres} className="w-full">
          Unduh Progres
        </Button>
        <Button
          variant="secondary"
          onClick={() => setKonfirmasi(true)}
          className="w-full"
        >
          Hapus Progres
        </Button>
      </div>

      {pesan ? (
        <div className="mt-3">
          <Feedback tone="info" title={pesan} />
        </div>
      ) : null}

      <Modal
        open={konfirmasi}
        title="Hapus semua progres?"
        onClose={() => setKonfirmasi(false)}
        footer={
          <>
            <Button variant="danger" onClick={hapusProgres}>
              Ya, Hapus
            </Button>
            <Button variant="secondary" onClick={() => setKonfirmasi(false)}>
              Batal
            </Button>
          </>
        }
      >
        <p>
          Tanda topik selesai, skor kuis, dan bintang di perangkat ini akan
          dihapus. Materi dan soal tetap bisa dibuka lagi.
        </p>
      </Modal>
    </section>
  );
}
