import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { PageHeader } from "../components/layout/PageHeader";
import { HadiahTopikOverlay, type HadiahTopik } from "../components/topics/HadiahTopik";
import { PetaPerjalanan } from "../components/topics/PetaPerjalanan";
import { LinkButton } from "../components/ui/Button";
import { ProgressBar } from "../components/ui/Card";
import { Icon, StarIcon } from "../components/ui/Icon";
import { topics } from "../content";
import { useProgress } from "../hooks/useProgress";
import { levelAktifIndex } from "../lib/levels";

export function TopicsPage() {
  const { topicProgress, isComplete, stars, maxStars, allComplete } =
    useProgress();
  const ids = topics.map((topik) => topik.id);
  const selesaiCount = topics.filter((topik) => isComplete(topik.id)).length;
  const aktifIndex = levelAktifIndex(ids, isComplete);
  const location = useLocation();
  const navigate = useNavigate();
  const [hadiah, setHadiah] = useState<HadiahTopik | null>(
    () => (location.state as { hadiah?: HadiahTopik } | null)?.hadiah ?? null,
  );

  /** Hadiah hanya muncul sekali. Setelah ditutup, riwayat halaman dibersihkan. */
  function tutupHadiah() {
    setHadiah(null);
    navigate(location.pathname, { replace: true, state: null });
  }

  return (
    <div>
      {hadiah ? <HadiahTopikOverlay hadiah={hadiah} onTutup={tutupHadiah} /> : null}
      <PageHeader eyebrow="Matematika · Kelas VII" title="Daftar Topik" />

      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <ProgressBar value={selesaiCount} max={topics.length} label="Level tuntas" />
        <span
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#fef3c7] px-3 py-1.5 text-sm font-black text-[#b45309]"
          aria-label={`${stars} dari ${maxStars} bintang`}
        >
          <StarIcon filled size={16} />
          {stars}
          <span className="text-xs font-bold text-[#b45309]/70">/{maxStars}</span>
        </span>
      </div>

      <PetaPerjalanan
        topics={topics}
        isSelesai={isComplete}
        aktifIndex={aktifIndex}
        bintangOf={(id) => topicProgress(id)?.bintang ?? 0}
      />

      <LatihanCard selesai={allComplete} />
    </div>
  );
}

/** Satu kartu Latihan Mandiri: tampilannya berubah saat semua level sudah tuntas. */
function LatihanCard({ selesai }: { selesai: boolean }) {
  return (
    <section
      aria-labelledby="judul-latihan-kartu"
      className={`mt-5 flex flex-col gap-3 rounded-[1.8rem] border-2 p-5 sm:p-6 ${
        selesai
          ? "animate-pop border-[#2f2a24] bg-good-soft text-center shadow-[5px_6px_0_rgb(47_42_36_/_0.2)]"
          : "border-dashed border-[#d9cfb8] bg-white sm:flex-row sm:items-center sm:gap-4"
      }`}
    >
      <span
        className={`grid shrink-0 place-items-center rounded-2xl border-2 border-[#2f2a24] bg-[#fef3c7] text-[#b45309] ${
          selesai ? "mx-auto h-14 w-14" : "h-11 w-11"
        }`}
        aria-hidden="true"
      >
        <Icon name={selesai ? "trophy" : "practice"} size={selesai ? 28 : 22} />
      </span>

      <div className="min-w-0 flex-1">
        <h2
          id="judul-latihan-kartu"
          className={`font-black tracking-tight text-ink ${selesai ? "text-2xl" : "text-base"}`}
        >
          {selesai ? "Semua level tuntas!" : "Arena Latihan Mandiri"}
        </h2>
        <p
          className={`font-semibold ${
            selesai ? "mt-1 text-sm text-slate-600" : "text-xs text-slate-500"
          }`}
        >
          {selesai
            ? "Kamu sudah menyelesaikan kelima level. Ulangi level mana pun, atau coba Latihan Mandiri."
            : "Tantang dirimu dengan cerita yang kamu pilih."}
        </p>
      </div>

      {selesai ? (
        <LinkButton to="/latihan" className="mx-auto mt-1">
          Buka Latihan Mandiri
          <Icon name="arrow-right" size={16} />
        </LinkButton>
      ) : (
        <Link
          to="/latihan"
          className="btn shrink-0 rounded-xl border-[#d9cfb8] bg-white px-3.5 text-sm text-slate-700 shadow-[0_3px_0_#e7dfcf] hover:bg-[#fff9e9]"
        >
          Coba
          <Icon name="arrow-right" size={16} />
        </Link>
      )}
    </section>
  );
}
