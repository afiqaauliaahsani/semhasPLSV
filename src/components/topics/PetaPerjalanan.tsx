import { useEffect, useRef, useState } from "react";
import { getRingkas } from "../../content/topikRingkas";
import type { Topik } from "../../content/types";
import { matikanMusik, nyalakanMusik, pastikanMusikBerjalan } from "../../lib/musikLatar";
import { LinkButton } from "../ui/Button";
import { Stars } from "../ui/Card";
import { Icon } from "../ui/Icon";
import { TopicDoodle } from "./TopicDoodle";
import { getTema } from "./temaTopik";

/** Tinggi satu baris peta, dalam piksel. */
const BARIS = 152;
/** Diameter lingkaran level, dalam piksel. */
const LINGKARAN = 56;
const POSISI_X = [28, 72];
/** Ruang kosong di atas level pertama, agar avatar yang berdiri tidak terpotong. */
const ATAS = 56;
const HIASAN = ["🌳", "🌸", "🌲", "🍄", "🌿", "🌼", "🪨", "🌻"];

/** Hiasan di kiri dan kanan jalan. Posisinya tetap agar tampilan stabil. */
function hiasanPeta(jumlahLevel: number) {
  return Array.from({ length: jumlahLevel }, (_, i) => [
    { emoji: HIASAN[(i * 2) % HIASAN.length], x: i % 2 ? 92 : 7, y: ATAS + i * BARIS + 58 },
    { emoji: HIASAN[(i * 2 + 1) % HIASAN.length], x: i % 2 ? 6 : 93, y: ATAS + i * BARIS + 118 },
  ]).flat();
}

export function PetaPerjalanan({
  topics,
  isSelesai,
  aktifIndex,
  bintangOf,
}: {
  topics: Topik[];
  isSelesai: (id: string) => boolean;
  aktifIndex: number;
  bintangOf: (id: string) => number;
}) {
  const [melayang, setMelayang] = useState<number | null>(null);
  const [musik, setMusik] = useState(false);
  const tinggi = ATAS + topics.length * BARIS;

  const peta = useRef<HTMLElement | null>(null);
  /** Bila siswa sudah mematikan musik sendiri, musik tidak dinyalakan lagi otomatis. */
  const dimatikanSiswa = useRef(false);

  useEffect(() => {
    // Musik langsung menyala saat masuk daftar topik.
    if (!dimatikanSiswa.current) setMusik(nyalakanMusik());

    // Browser memblokir audio sampai ada sentuhan, jadi musik dilanjutkan di sentuhan pertama.
    function saatSentuh() {
      if (dimatikanSiswa.current) return;
      pastikanMusikBerjalan();
      setMusik(true);
    }
    window.addEventListener("pointerdown", saatSentuh);
    window.addEventListener("keydown", saatSentuh);
    return () => {
      window.removeEventListener("pointerdown", saatSentuh);
      window.removeEventListener("keydown", saatSentuh);
      matikanMusik();
    };
  }, []);

  useEffect(() => {
    if (melayang === null) return;
    function tekanEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMelayang(null);
    }
    window.addEventListener("keydown", tekanEscape);
    return () => window.removeEventListener("keydown", tekanEscape);
  }, [melayang]);

  useEffect(() => {
    const avatar = peta.current?.querySelector("[data-sekarang]");
    avatar?.scrollIntoView?.({ block: "center", behavior: "smooth" });
  }, []);

  function gantiMusik() {
    if (musik) {
      dimatikanSiswa.current = true;
      matikanMusik();
      setMusik(false);
    } else {
      dimatikanSiswa.current = false;
      setMusik(nyalakanMusik());
    }
  }
  const titik = topics.map((_, i) => ({
    x: POSISI_X[i % 2],
    y: ATAS + i * BARIS + LINGKARAN / 2 + 26,
  }));
  const jalur = titik
    .slice(1)
    .map((p, i) => {
      const awal = titik[i];
      const tengah = (awal.y + p.y) / 2;
      return `C ${awal.x} ${tengah}, ${p.x} ${tengah}, ${p.x} ${p.y}`;
    })
    .join(" ");
  const d = titik.length > 0 ? `M ${titik[0].x} ${titik[0].y} ${jalur}` : "";

  const dipilih = melayang === null ? null : topics[melayang];

  /** Klik level membuka kartunya. Klik level yang sama lagi akan menutupnya. */
  function pilihLevel(index: number) {
    setMelayang((aktif) => (aktif === index ? null : index));
  }

  function tutupKartu() {
    setMelayang(null);
  }

  return (
    <section
      ref={peta}
      aria-labelledby="judul-peta"
      className="relative mt-5 overflow-hidden rounded-[2rem] border-2 border-[#2f2a24] bg-[#eef8f1] px-3 pt-5 pb-4 shadow-[5px_6px_0_rgb(47_42_36_/_0.18)] sm:px-6"
    >
      <h2 id="judul-peta" className="sr-only">
        Peta perjalanan
      </h2>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          aria-pressed={musik}
          aria-label={musik ? "Matikan musik" : "Nyalakan musik"}
          title={musik ? "Matikan musik" : "Nyalakan musik"}
          onClick={gantiMusik}
          className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#2f2a24] bg-white text-ink shadow-[2px_3px_0_rgb(47_42_36_/_0.16)] transition hover:scale-105"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor" fillOpacity="0.15" />
            {musik ? (
              <>
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M19 5a9 9 0 0 1 0 14" />
              </>
            ) : (
              <>
                <path d="m22 9-6 6" />
                <path d="m16 9 6 6" />
              </>
            )}
          </svg>
        </button>
      </div>

      <div
        className="relative mx-auto mt-2 w-full overflow-hidden rounded-[1.5rem]"
        style={{
          height: tinggi,
          backgroundImage:
            "radial-gradient(ellipse at 18% 22%, #d3efd9 0 26%, transparent 27%), radial-gradient(ellipse at 84% 58%, #cde9f3 0 22%, transparent 23%), radial-gradient(ellipse at 40% 92%, #d9f0c9 0 30%, transparent 31%)",
        }}
      >
        <svg
          viewBox={`0 0 100 ${tinggi}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <path
            d={d}
            fill="none"
            stroke="#e4d3a6"
            strokeWidth="14"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: 16 }}
          />
          <path
            d={d}
            fill="none"
            stroke="#fff8e7"
            strokeLinecap="round"
            strokeDasharray="1 12"
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: 5 }}
          />
        </svg>

        {hiasanPeta(topics.length).map((hiasan) => (
          <span
            key={`${hiasan.emoji}-${hiasan.x}-${hiasan.y}`}
            className="pointer-events-none absolute -translate-x-1/2 text-[26px] drop-shadow-sm"
            style={{ left: `${hiasan.x}%`, top: hiasan.y }}
            aria-hidden="true"
          >
            {hiasan.emoji}
          </span>
        ))}

        {topics.length > 0 ? (
          <span
            className="pointer-events-none absolute -translate-x-1/2 text-[30px]"
            style={{ left: "50%", top: tinggi - 40 }}
            aria-hidden="true"
          >
            🏁
          </span>
        ) : null}

        {topics.map((topik, index) => {
          const selesai = isSelesai(topik.id);
          const sedangDimainkan = index === aktifIndex;
          // Saat semua level tuntas, avatar tetap berdiri di level terakhir.
          const berdiri = index === (aktifIndex === -1 ? topics.length - 1 : aktifIndex);
          return (
            <Node
              key={topik.id}
              topik={topik}
              nomor={index + 1}
              x={POSISI_X[index % 2]}
              top={ATAS + index * BARIS + 26}
              selesai={selesai}
              bintang={bintangOf(topik.id)}
              sedangDimainkan={sedangDimainkan}
              berdiri={berdiri}
              terkunci={!selesai && !sedangDimainkan}
              petunjuk={sedangDimainkan}
              onKlik={() => pilihLevel(index)}
            />
          );
        })}

        {dipilih && melayang !== null ? (
          <LevelPopup
            topik={dipilih}
            nomor={melayang + 1}
            status={statusOf(dipilih.id, melayang, isSelesai, aktifIndex)}
            bintang={bintangOf(dipilih.id)}
            levelSebelumnya={melayang ? topics[melayang - 1] : undefined}
            onTutup={tutupKartu}
          />
        ) : null}
      </div>
    </section>
  );
}

type Status = "selesai" | "sekarang" | "terkunci";

function statusOf(
  id: string,
  index: number,
  isSelesai: (id: string) => boolean,
  aktifIndex: number,
): Status {
  if (index === aktifIndex) return "sekarang";
  return isSelesai(id) ? "selesai" : "terkunci";
}

function Node({
  topik,
  nomor,
  x,
  top,
  selesai,
  bintang,
  sedangDimainkan,
  berdiri,
  terkunci,
  petunjuk,
  onKlik,
}: {
  topik: Topik;
  nomor: number;
  x: number;
  top: number;
  selesai: boolean;
  bintang: number;
  sedangDimainkan: boolean;
  berdiri: boolean;
  terkunci: boolean;
  petunjuk: boolean;
  onKlik: () => void;
}) {
  // Balon petunjuk dibuka ke arah tengah peta agar tidak keluar dari layar.
  const kePusat = x < 50 ? "left-full ml-3" : "right-full mr-3";
  const arahPanah = x < 50 ? "-left-1.5" : "-right-1.5";
  const ringkas = getRingkas(topik);
  const status = selesai ? "Tuntas" : sedangDimainkan ? "Sekarang" : "Terkunci";

  const lingkaran = selesai
    ? "border-[#2f2a24] bg-[#86cfa0] text-[#14532d]"
    : sedangDimainkan
      ? "border-[#2f2a24] bg-[#f3d58a] text-[#7c4a03] ring-4 ring-[#f3d58a]/60"
      : "border-[#d9cfb8] bg-[#f4efe2] text-slate-400";

  return (
    <button
      type="button"
      onClick={onKlik}
      aria-label={`Level ${nomor}: ${ringkas.judul}. ${status}.`}
      aria-current={sedangDimainkan ? "step" : undefined}
      data-sekarang={berdiri ? "" : undefined}
      className={`absolute flex -translate-x-1/2 flex-col items-center rounded-xl outline-none transition hover:scale-105 focus-visible:ring-4 focus-visible:ring-brand/40 ${
        terkunci ? "opacity-70" : ""
      }`}
      style={{ left: `${x}%`, top }}
    >
      <span className="relative block">
        {berdiri ? <Avatar /> : null}
        <span
          className={`grid place-items-center rounded-full border-2 text-base font-black shadow-[2px_3px_0_rgb(47_42_36_/_0.16)] ${lingkaran}`}
          style={{ width: LINGKARAN, height: LINGKARAN }}
        >
          {selesai ? (
            <Icon name="check" size={20} />
          ) : terkunci ? (
            <Icon name="lock" size={16} />
          ) : (
            nomor
          )}
        </span>
        {petunjuk ? (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 ${kePusat} -translate-y-1/2`}
          >
            <span className="relative flex animate-bounce items-center gap-2 rounded-2xl border-2 border-[#2f2a24] bg-white px-2.5 py-2.5 text-left text-xs leading-snug font-medium text-ink shadow-[3px_4px_0_#2f2a24] ring-4 ring-[#f3d58a]/70">
              <span className="shrink-0 text-2xl leading-none" aria-hidden="true">
                {x < 50 ? "👈" : "👉"}
              </span>
              <span className="w-[104px]">{nomor === 1 ? "Klik ini untuk memulai perjalananmu" : "Klik ini untuk melanjutkan perjalananmu"}</span>
              <span className={`absolute top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 border-2 border-[#2f2a24] bg-white ${arahPanah}`} />
            </span>
          </span>
        ) : null}
      </span>
      <span className="mt-1.5 block w-[124px] text-center">
        <span className="block text-[10px] font-black tracking-wide text-slate-500 uppercase">
          Level {nomor} · {status}
        </span>
        <span className="mt-0.5 line-clamp-2 block text-xs leading-snug font-extrabold text-ink">
          {ringkas.judul}
        </span>
        {selesai ? (
          <span className="mt-0.5 flex justify-center">
            <Stars value={bintang} size={11} />
          </span>
        ) : null}
      </span>
    </button>
  );
}

/** Kartu level yang muncul saat sebuah level diklik. */
function LevelPopup({
  topik,
  nomor,
  status,
  bintang,
  levelSebelumnya,
  onTutup,
}: {
  topik: Topik;
  nomor: number;
  status: Status;
  bintang: number;
  levelSebelumnya: Topik | undefined;
  onTutup: () => void;
}) {
  const tema = getTema(topik.nomor);
  const ringkas = getRingkas(topik);
  const terkunci = status === "terkunci";
  const lencana = {
    selesai: { teks: "Tuntas", kelas: "bg-[#86cfa0] text-[#14532d]" },
    sekarang: { teks: "Sedang dimainkan", kelas: "bg-[#f3d58a] text-[#7c4a03]" },
    terkunci: { teks: "Terkunci", kelas: "bg-[#e7dfcc] text-slate-600" },
  }[status];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-transparent px-3"
      onClick={onTutup}
    >
    <div
      role="dialog"
      aria-label={`Level ${nomor}: ${ringkas.judul}`}
      onClick={(event) => event.stopPropagation()}
      className={`animate-pop w-full max-w-md rounded-[2rem] border-[3px] border-[#2f2a24] p-5 shadow-[6px_7px_0_rgb(47_42_36_/_0.25)] sm:p-6 ${tema.card}`}
    >
      <div className="-mt-1 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <TopicDoodle id={topik.id} delay={0} ukuran="sm" />
          <div className="min-w-0 pt-1">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#2f2a24] px-3 py-1 text-[11px] font-black tracking-wide uppercase ${lencana.kelas}`}
            >
              {terkunci ? <Icon name="lock" size={12} /> : null}
              Level {nomor} · {lencana.teks}
            </span>
            <h2 className="mt-2 text-lg leading-tight font-black tracking-tight text-ink">
              {ringkas.judul}
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-[#2f2a24] bg-white text-ink transition hover:scale-105"
        >
          <Icon name="close" size={16} />
        </button>
      </div>

      {terkunci ? (
        <div className="mt-4 rounded-2xl border-2 border-dashed border-[#2f2a24]/30 bg-white/70 p-4 text-center">
          <span
            className="mx-auto grid h-12 w-12 place-items-center rounded-full border-2 border-[#2f2a24] bg-[#e7dfcc] text-slate-600"
            aria-hidden="true"
          >
            <Icon name="lock" size={22} />
          </span>
          <p className="mt-2 text-base font-black text-ink">Level ini masih terkunci</p>
          <p className="mt-1 text-sm font-semibold text-slate-600">
            {levelSebelumnya
              ? `Tuntaskan "${getRingkas(levelSebelumnya).judul}" dulu untuk membukanya.`
              : "Selesaikan level sebelumnya dulu."}
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 rounded-2xl border-2 border-[#2f2a24]/15 bg-white/85 p-4">
            <p className="text-xs font-black tracking-wide text-slate-500 uppercase">
              Misi level ini
            </p>
            <ul className="mt-2 space-y-2">
              {topik.tujuan.map((tujuan) => (
                <li key={tujuan} className="flex items-start gap-2 text-sm font-semibold text-ink">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-[#2f2a24] bg-[#f3d58a] text-[#7c4a03]">
                    <Icon name="target" size={11} />
                  </span>
                  <span>{tujuan}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex items-center justify-end">
            <Stars value={bintang} size={15} />
          </div>
        </>
      )}

      {terkunci ? null : (
        <div className="mt-4">
          <LinkButton
            to={`/topik/${topik.id}/materi`}
            className="w-full rounded-2xl border-2 border-[#2f2a24] shadow-[0_4px_0_#0d4f4b]"
          >
            {status === "selesai" ? "Ulangi level" : "Mainkan level"}
            <Icon name="arrow-right" size={16} />
          </LinkButton>
        </div>
      )}
    </div>
    </div>
  );
}

/** Avatar kecil yang berdiri di atas level yang sedang dimainkan. */
function Avatar() {
  return (
    <span
      className="absolute left-1/2 -top-11 -translate-x-1/2 animate-bounce"
      aria-hidden="true"
    >
      <svg width="34" height="44" viewBox="0 0 34 44">
        <circle cx="17" cy="9" r="8" fill="#fde7c7" stroke="#2f2a24" strokeWidth="2" />
        <path d="M9 7c0-5 4-7 8-7s8 2 8 7c-3-2-12-2-16 0z" fill="#2f2a24" />
        <rect x="8" y="19" width="18" height="16" rx="6" fill="#0f766e" stroke="#2f2a24" strokeWidth="2" />
        <rect x="6" y="21" width="4" height="10" rx="2" fill="#fde7c7" stroke="#2f2a24" strokeWidth="1.5" />
        <rect x="24" y="21" width="4" height="10" rx="2" fill="#fde7c7" stroke="#2f2a24" strokeWidth="1.5" />
        <rect x="11" y="33" width="5" height="9" rx="2" fill="#1e3a5f" stroke="#2f2a24" strokeWidth="1.5" />
        <rect x="18" y="33" width="5" height="9" rx="2" fill="#1e3a5f" stroke="#2f2a24" strokeWidth="1.5" />
      </svg>
    </span>
  );
}
