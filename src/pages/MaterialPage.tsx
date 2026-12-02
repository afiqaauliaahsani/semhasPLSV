import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ActivitySwitch } from "../components/activities/ActivitySwitch";
import { BagianLayar } from "../components/material/BagianLayar";
import { LangkahMateri } from "../components/material/LangkahMateri";
import { PetaSoal } from "../components/material/PetaSoal";
import { MediaBlock } from "../components/media/MediaBlock";
import { TopicDoodle } from "../components/topics/TopicDoodle";
import { getTema } from "../components/topics/temaTopik";
import { Button, LinkButton } from "../components/ui/Button";
import { Card, Stars } from "../components/ui/Card";
import { Icon } from "../components/ui/Icon";
import { getQuiz, getTopik, topics } from "../content";
import { getRingkas } from "../content/topikRingkas";
import { LevelTerkunci } from "../components/topics/LevelTerkunci";
import { levelTerbuka } from "../lib/levels";
import { useProgress } from "../hooks/useProgress";

const ZONA_HINT: Record<string, string> = {
  "topik-1": "Seret label ke bagian bentuk aljabar yang tepat.",
  "topik-2": "",
  "topik-3": "",
  "topik-4": "",
  "topik-5": "",
};

export function MaterialPage() {
  const { topikId } = useParams<{ topikId: string }>();
  const topik = getTopik(topikId);
  // Dari kuis, "Kembali ke materi" membuka langkah eksplorasi, bukan video.
  const lokasi = useLocation();
  const kembaliKeEksplorasi = (lokasi.state as { langkah?: string } | null)?.langkah === "eksplorasi";
  const { markMaterial, isComplete, topicProgress } = useProgress();
  const navigate = useNavigate();
  const [konfirmasiKuis, setKonfirmasiKuis] = useState(false);
  const terbuka = topik
    ? levelTerbuka(
        topics.map((item) => item.id),
        topik.id,
        isComplete,
      )
    : false;

  useEffect(() => {
    if (topik && terbuka) markMaterial(topik.id);
  }, [topik, terbuka, markMaterial]);

  if (!topik) {
    return (
      <Card className="p-6 text-center">
        <h1 className="text-xl font-extrabold text-ink">Topik tidak ditemukan</h1>
        <p className="mt-1 text-sm text-muted">
          Topik yang kamu cari tidak tersedia. Kembali ke daftar topik, ya.
        </p>
        <LinkButton to="/topik" className="mt-4">
          Kembali ke Daftar Topik
        </LinkButton>
      </Card>
    );
  }

  if (!terbuka) {
    return <LevelTerkunci />;
  }

  const quiz = getQuiz(topik.kuis);
  const progress = topicProgress(topik.id);
  const selesai = isComplete(topik.id);
  const index = topics.findIndex((item) => item.id === topik.id);
  const nextTopic = topics[index + 1];
  const ringkas = getRingkas(topik);
  const tema = getTema(topik.nomor);
  const skor = progress?.skorTerakhir;

  return (
    <div>
      <section
        className={`relative overflow-hidden rounded-[1.5rem] border-2 p-3 sm:p-4 ${tema.paper}`}
        aria-labelledby="judul-topik"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgb(47 42 36 / 0.18) 1px, transparent 0)",
            backgroundSize: "17px 17px",
          }}
          aria-hidden="true"
        />
        <span
          className={`pointer-events-none absolute -top-2 left-8 h-4 w-20 -rotate-3 rounded-[2px] shadow-sm sm:left-12 ${tema.tape}`}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-12 -bottom-16 h-40 w-40 rounded-full bg-white/35"
          aria-hidden="true"
        />

        <div className="relative flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p
              className={`inline-flex -rotate-1 items-center gap-1.5 rounded-md border border-[#2f2a24]/15 bg-white/70 px-2.5 py-1 text-[10px] font-black tracking-[0.14em] uppercase ${tema.accent}`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: tema.aksen }}
                aria-hidden="true"
              />
              Topik {topik.nomor}
            </p>

            <h1
              id="judul-topik"
              className="mt-1.5 text-lg leading-snug font-black tracking-tight text-ink sm:text-xl"
            >
              {ringkas.judul}
            </h1>

            <svg
              viewBox="0 0 140 12"
              preserveAspectRatio="none"
              className="mt-1 h-2.5 w-32"
              fill="none"
              aria-hidden="true"
              style={{ color: tema.aksen, opacity: 0.45 }}
            >
              <path
                d="M3 8c22-5 44-6 66-4 21 2 42 4 68 1"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {selesai ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-good-soft px-2.5 py-1 text-[11px] font-black text-good">
                  <Icon name="trophy" size={12} />
                  Topik selesai
                </span>
              ) : null}

              {progress?.kuisSelesai && skor ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/75 px-2.5 py-1 text-[11px] font-black text-slate-600">
                  <Stars value={progress.bintang} size={13} />
                  {skor.benar}/{skor.total}
                </span>
              ) : null}
            </div>
          </div>

          <TopicDoodle id={topik.id} delay={80} ukuran="xs" />
        </div>
      </section>

      <LangkahMateri
        key={topik.id}
        indeksAwal={kembaliKeEksplorasi && topik ? topik.materi.bagian.length + 1 : 0}
        akhir={
          nextTopic ? (
            <LinkButton to={`/topik/${nextTopic.id}/materi`} size="sm" className="min-w-0 rounded-xl">
              Level berikutnya
              <Icon name="arrow-right" size={16} />
            </LinkButton>
          ) : (
            <LinkButton to="/latihan" size="sm" variant="secondary" className="min-w-0 rounded-xl">
              Latihan Mandiri
              <Icon name="arrow-right" size={16} />
            </LinkButton>
          )
        }
        bebas={selesai}
        langkah={[
          {
            id: "video",
            kelompok: "Tonton",
            judul: "Video animasi",
            konten: (onSelesai) => (
              <section className="mt-5" aria-labelledby="judul-media">
                <h2 id="judul-media" className="sr-only">
                  Video dan audio
                </h2>
                <MediaBlock
                  kind="video"
                  media={topik.materi.video}
                  transcript={topik.materi.transkripAudio}
                  onSelesai={onSelesai}
                />
              </section>
            ),
          },
          ...topik.materi.bagian.map((bagian, i) => ({
            id: `bagian-${i + 1}`,
            kelompok: "Baca",
            judul: bagian.judul,
            wajib: bagian.tantangan ? "Jawab tantangan cepat dulu, ya." : undefined,
            konten: (onJawab: (nilai?: number) => void, jawabanAwal?: number) => (
              <BagianLayar
                topik={topik}
                bagian={bagian}
                nomor={i + 1}
                total={topik.materi.bagian.length}
                onJawab={onJawab}
                jawabanAwal={jawabanAwal}
              />
            ),
          })),
          {
            id: "coba",
            kelompok: "Eksplorasi",
            judul: topik.eksplorasi.judul,
            konten: () => (
              <>
        <section
          id="zona-coba"
          className="mt-5 scroll-mt-24 rounded-[1.75rem] border-2 border-dashed border-[#d9cfb8] bg-[#fffdf6] p-4 shadow-[4px_5px_0_#efe7d4] sm:p-6"
          aria-labelledby="judul-zona"
        >
          <div className="flex items-start gap-3">
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-[#2f2a24] bg-accent-soft text-accent shadow-[2px_2px_0_rgb(47_42_36_/_0.14)]"
              aria-hidden="true"
            >
              <Icon name="sparkles" size={22} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-black tracking-[0.16em] text-accent uppercase">
                Aktivitas eksplorasi
              </p>
              <h2
                id="judul-zona"
                className="text-lg leading-tight font-black tracking-tight text-ink sm:text-xl"
              >
                {topik.eksplorasi.judul}
              </h2>
              {ZONA_HINT[topik.id] === "" ? null : (
                <p className="mt-0.5 text-xs leading-snug font-semibold text-slate-500">
                  {ZONA_HINT[topik.id] ?? topik.eksplorasi.instruksi}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <ActivitySwitch eksplorasi={topik.eksplorasi} />
          </div>

  
        </section>
              </>
            ),
          },
          {
            id: "kuis",
            kelompok: "Kuis",
            judul: "Cek pemahaman",
            konten: () => (
              <>
        <section
          className={`relative mt-5 overflow-hidden rounded-[1.75rem] border-2 border-[#2f2a24] p-4 pt-5 shadow-[4px_5px_0_rgb(47_42_36_/_0.16)] sm:p-6 ${tema.paper}`}
          aria-labelledby="judul-kuis"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgb(47 42 36 / 0.18) 1px, transparent 0)",
              backgroundSize: "17px 17px",
            }}
            aria-hidden="true"
          />
          <div className="relative">
            <div className="flex items-center gap-3">
              <span
                className="grid h-12 w-12 shrink-0 -rotate-6 place-items-center rounded-2xl border-2 border-[#2f2a24] bg-[#f3d58a] text-ink shadow-[2px_2px_0_rgb(47_42_36_/_0.16)]"
                aria-hidden="true"
              >
                <Icon name="trophy" size={24} />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-black tracking-[0.16em] text-slate-600 uppercase">
                  Misi kuis
                </p>
                <h2 id="judul-kuis" className="text-lg leading-tight font-black tracking-tight text-ink">
                  {progress?.kuisSelesai ? "Kuis sudah selesai!" : "Cek pemahaman"}
                </h2>
              </div>
            </div>

            <PetaSoal
              soal={quiz?.soal ?? []}
              jumlahBenar={skor?.benar ?? 0}
              kuisSelesai={Boolean(progress?.kuisSelesai)}
            />
            <p className="mt-2 text-xs leading-snug font-semibold text-slate-600">
              {progress?.kuisSelesai && skor
                ? `Skor ${skor.benar}/${skor.total}. Setiap jawaban benar mengisi satu lingkaran.`
                : "Setiap jawaban benar mengisi satu lingkaran. Bisa diulang kapan saja."}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 rounded-full border-2 border-[#2f2a24] bg-white px-3 py-1.5">
                <Stars value={progress?.kuisSelesai ? progress.bintang : 0} size={18} />
              </div>
              <Button
                size="sm"
                onClick={() => setKonfirmasiKuis(true)}
                className="min-w-28 rounded-xl border-2 border-[#2f2a24] shadow-[0_3px_0_#0d4f4b]"
              >
                {progress?.kuisSelesai ? "Ulangi" : "Mulai kuis"}
                <Icon name={progress?.kuisSelesai ? "refresh" : "arrow-right"} size={16} />
              </Button>
            </div>
          </div>

        </section>
              </>
            ),
          },
        ]}
      />

      {konfirmasiKuis ? (
        <KonfirmasiKuis
          onBatal={() => setKonfirmasiKuis(false)}
          onMulai={() => navigate(`/topik/${topik.id}/kuis`)}
        />
      ) : null}
    </div>
  );
}

/** Menanyakan kesiapan siswa, karena setelah kuis dimulai siswa tidak bisa kembali ke materi. */
function KonfirmasiKuis({ onBatal, onMulai }: { onBatal: () => void; onMulai: () => void }) {
  useEffect(() => {
    function tekanEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onBatal();
    }
    window.addEventListener("keydown", tekanEscape);
    return () => window.removeEventListener("keydown", tekanEscape);
  }, [onBatal]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2f2a24]/30 px-3" onClick={onBatal}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-konfirmasi-kuis"
        onClick={(event) => event.stopPropagation()}
        className="animate-pop w-full max-w-md rounded-[2rem] border-[3px] border-[#2f2a24] bg-[#fffdf6] p-5 text-center shadow-[6px_7px_0_rgb(47_42_36_/_0.25)] sm:p-6"
      >
        <span
          className="mx-auto grid h-14 w-14 -rotate-6 place-items-center rounded-2xl border-2 border-[#2f2a24] bg-[#f3d58a] text-ink shadow-[2px_3px_0_rgb(47_42_36_/_0.16)]"
          aria-hidden="true"
        >
          <Icon name="trophy" size={26} />
        </span>
        <h2 id="judul-konfirmasi-kuis" className="mt-3 text-lg leading-tight font-black text-ink">
          Sudah siap mengerjakan kuis?
        </h2>
        <p className="mt-2 text-sm leading-relaxed font-semibold text-slate-600">
          Setelah memulai kuis, kamu tidak dapat kembali ke halaman materi hingga kuis selesai.
          Pastikan kamu sudah mempelajari dan memahami materi sebelum melanjutkan, ya!
        </p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={onBatal}
            className="min-h-11 rounded-2xl border-2 border-[#2f2a24] bg-white px-4 text-sm font-black text-ink transition hover:bg-slate-50"
          >
            Belajar lagi
          </button>
          <button
            type="button"
            onClick={onMulai}
            autoFocus
            className="min-h-11 rounded-2xl border-2 border-[#2f2a24] bg-brand px-4 text-sm font-black text-white shadow-[0_4px_0_#0d4f4b] transition hover:brightness-105"
          >
            Ya, saya siap!
          </button>
        </div>
      </div>
    </div>
  );
}
