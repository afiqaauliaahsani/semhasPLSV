import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { MathText } from "../components/math/MathText";
import { LinkButton, Button } from "../components/ui/Button";
import { Badge, Card, Stars } from "../components/ui/Card";
import { Feedback } from "../components/ui/Feedback";
import { Icon } from "../components/ui/Icon";
import { getTema } from "../components/topics/temaTopik";
import type { HadiahTopik } from "../components/topics/HadiahTopik";
import { getQuiz, getTopik, topics } from "../content";
import { useProgress } from "../hooks/useProgress";
import { LevelTerkunci } from "../components/topics/LevelTerkunci";
import { levelTerbuka } from "../lib/levels";
import { cekAngka } from "../lib/answerCheck";
import { hitungBintang } from "../lib/progress";

interface JawabanTercatat {
  soalId: string;
  pertanyaan: string;
  benar: boolean;
  jawabanKamu: string;
  jawabanBenar: string;
}

export function QuizPage() {
  const { topikId } = useParams<{ topikId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const topik = getTopik(topikId);
  const quiz = topik ? getQuiz(topik.kuis) : undefined;
  const { markQuiz, topicProgress, isComplete } = useProgress();

  /** Nomor soal dari tautan `?soal=n` (mulai dari 1), atau soal pertama. */
  function soalDariUrl() {
    const nomor = Number(searchParams.get("soal"));
    return Number.isInteger(nomor) && nomor > 0 ? nomor - 1 : 0;
  }

  const [index, setIndex] = useState(soalDariUrl);
  const [pilihan, setPilihan] = useState("");
  const [isian, setIsian] = useState("");
  const [checked, setChecked] = useState(false);
  const [benar, setBenar] = useState<boolean | null>(null);
  /** Jawaban per nomor soal, supaya soal sebelumnya tetap tersimpan saat berpindah. */
  const [jawaban, setJawaban] = useState<
    Record<number, { dipilih: string; benar: boolean; pesan: string; jawabanKamu: string }>
  >({});
  const [pesanCek, setPesanCek] = useState("");
  /** Diisi setelah soal terakhir selesai. Berisi hadiah bila topik baru saja tuntas. */
  const [rekap, setRekap] = useState<{ hadiah?: HadiahTopik } | null>(null);

  useEffect(() => {
    setRekap(null);
    setIndex(soalDariUrl());
    setPilihan("");
    setIsian("");
    setChecked(false);
    setBenar(null);
    setJawaban({});
    setPesanCek("");
  }, [topikId]);

  const terbuka = topik
    ? levelTerbuka(
        topics.map((item) => item.id),
        topik.id,
        isComplete,
      )
    : false;

  if (topik && !terbuka) {
    return <LevelTerkunci />;
  }

  if (!topik || !quiz || quiz.soal.length === 0) {
    return (
      <Card className="p-6 text-center">
        <h1 className="text-xl font-extrabold text-ink">Kuis tidak ditemukan</h1>
        <p className="mt-1 text-sm text-muted">
          Kuis untuk topik ini belum tersedia. Kembali ke daftar topik, ya.
        </p>
        <LinkButton to="/topik" className="mt-4">
          Kembali ke Daftar Topik
        </LinkButton>
      </Card>
    );
  }

  const total = quiz.soal.length;
  const soal = quiz.soal[Math.min(index, total - 1)];
  const progress = topicProgress(topik.id);
  const tema = getTema(topik.nomor);
  const soalTerakhir = index >= total - 1;
  const skor = Object.values(jawaban).filter((item) => item.benar).length;
  const riwayat: JawabanTercatat[] = quiz.soal.flatMap((item, i) => {
    const j = jawaban[i];
    if (!j) return [];
    return [
      {
        soalId: item.id,
        pertanyaan: item.pertanyaan,
        benar: j.benar,
        jawabanKamu: j.jawabanKamu,
        jawabanBenar:
          item.tipe === "pilihan-ganda"
            ? item.opsi.find((opsi) => opsi.id === item.jawaban)?.teks ?? ""
            : String(item.jawaban),
      },
    ];
  });

  function catat(hasilBenar: boolean, pesan: string, jawabanKamu: string, dipilih: string) {
    setBenar(hasilBenar);
    setChecked(true);
    setPesanCek(pesan);
    setJawaban((daftar) => ({
      ...daftar,
      [index]: { dipilih, benar: hasilBenar, pesan, jawabanKamu },
    }));
  }

  /** Pilihan ganda dinilai saat dipilih. Isian dinilai saat Enter ditekan. */
  function periksa(pilihanBaru?: string) {
    if (checked) return;
    if (soal.tipe === "pilihan-ganda") {
      const dipilih = pilihanBaru ?? pilihan;
      if (!dipilih) return;
      setPilihan(dipilih);
      const teks = soal.opsi.find((opsi) => opsi.id === dipilih)?.teks ?? dipilih;
      catat(dipilih === soal.jawaban, "", teks, dipilih);
      return;
    }
    if (isian.trim() === "") return;
    const hasil = cekAngka(isian, soal.jawaban);
    catat(hasil.benar, hasil.pesan, isian.trim(), isian.trim());
  }

  /** Setelah soal terakhir, siswa melihat rekap hasil dulu, lalu kembali ke daftar topik. */
  const selesaikanKuis = () => {
    const sebelumnya = isComplete(topik.id);
    const materiSudahDibuka = progress?.materiDibuka ?? false;
    markQuiz(topik.id, skor, total);
    const hadiah: HadiahTopik | undefined =
      !sebelumnya && materiSudahDibuka
        ? {
            judul: topik.judul,
            bintang: hitungBintang(skor, total),
            skor,
            total,
          }
        : undefined;
    setRekap({ hadiah });
  };

  /** Membuka soal tertentu. Jawaban yang sudah pernah dikirim ditampilkan lagi. */
  function tampilkan(nomor: number) {
    const j = jawaban[nomor];
    setIndex(nomor);
    setPilihan(j?.dipilih ?? "");
    setIsian(j?.dipilih ?? "");
    setChecked(Boolean(j));
    setBenar(j ? j.benar : null);
    setPesanCek(j?.pesan ?? "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function lanjut() {
    if (!soalTerakhir) {
      tampilkan(index + 1);
      return;
    }
    selesaikanKuis();
  }

  function sebelumnya() {
    if (index > 0) tampilkan(index - 1);
  }

  const judulKuis = (
    <section
      className={`relative overflow-hidden rounded-[2rem] border-2 p-4 pt-5 sm:p-6 ${tema.paper}`}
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
      <span
        className={`pointer-events-none absolute -top-2 left-8 h-4 w-20 -rotate-3 rounded-[2px] shadow-sm sm:left-12 ${tema.tape}`}
        aria-hidden="true"
      />

      <div className="relative">
        <p
          className={`inline-flex -rotate-1 items-center gap-1.5 rounded-md border border-[#2f2a24]/15 bg-white/70 px-2.5 py-1 text-[10px] font-black tracking-[0.14em] uppercase ${tema.accent}`}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: tema.aksen }}
            aria-hidden="true"
          />
          Kuis Topik {topik.nomor}
        </p>
        <h1 id="judul-kuis" className="mt-2 text-2xl leading-tight font-black tracking-tight text-ink sm:text-3xl">
          {topik.judul}
        </h1>
      </div>
    </section>
  );

  if (rekap) {
    return (
      <div>
        {judulKuis}
        <section
          className="mt-5 rounded-[1.75rem] border-2 border-[#2f2a24] bg-white p-5 text-center shadow-[4px_5px_0_rgb(47_42_36_/_0.16)] sm:p-6"
          aria-labelledby="rekap-kuis"
        >
          <p className="text-[10px] font-black tracking-[0.16em] text-slate-500 uppercase">
            Rekap hasil
          </p>
          <h2 id="rekap-kuis" className="mt-1 text-2xl font-black text-ink">
            Skor {skor} dari {total}
          </h2>
          <div className="mt-3 flex justify-center">
            <Stars value={hitungBintang(skor, total)} size={28} />
          </div>
          <ol className="mt-5 grid gap-2.5 text-left" aria-label="Hasil per soal">
            {riwayat.map((item, i) => (
              <li
                key={item.soalId}
                className={`rounded-2xl border-2 p-3 ${
                  item.benar ? "border-good bg-good-soft" : "border-bad bg-bad-soft"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-[#2f2a24] text-white ${
                      item.benar ? "bg-good" : "bg-bad"
                    }`}
                    aria-hidden="true"
                  >
                    <Icon name={item.benar ? "check" : "close"} size={14} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm leading-snug font-bold text-ink">
                      <span className="mr-1 text-slate-500">{i + 1}.</span>
                      <MathText text={item.pertanyaan} />
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-700">
                      Jawabanmu:{" "}
                      <span className="font-black">
                        <MathText text={item.jawabanKamu} />
                      </span>
                    </p>
                    {!item.benar ? (
                      <p className="text-xs font-semibold text-slate-700">
                        Jawaban benar:{" "}
                        <span className="font-black">
                          <MathText text={item.jawabanBenar} />
                        </span>
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm font-semibold text-slate-600">
            {rekap.hadiah
              ? "Topik ini baru saja kamu tuntaskan!"
              : "Hasilmu tersimpan. Kuis bisa diulang kapan saja."}
          </p>
          <Button
            onClick={() => navigate("/topik", { state: { hadiah: rekap.hadiah } })}
            className="mt-5 w-full rounded-2xl border-2 border-[#2f2a24] shadow-[0_4px_0_#0d4f4b] sm:w-auto"
          >
            Kembali ke daftar topik
            <Icon name="arrow-right" size={18} />
          </Button>
        </section>
      </div>
    );
  }

  const opsiBenar =
    soal.tipe === "pilihan-ganda"
      ? soal.opsi.find((opsi) => opsi.id === soal.jawaban)?.teks ?? ""
      : String(soal.jawaban);

  return (
    <div>
      <section
        className={`relative overflow-hidden rounded-[2rem] border-2 p-4 pt-5 sm:p-6 ${tema.paper}`}
        aria-labelledby="judul-kuis-aktif"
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

        <div className="relative">
          <p
            className={`inline-flex -rotate-1 items-center gap-1.5 rounded-md border border-[#2f2a24]/15 bg-white/70 px-2.5 py-1 text-[10px] font-black tracking-[0.14em] uppercase ${tema.accent}`}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: tema.aksen }}
              aria-hidden="true"
            />
            Kuis Topik {topik.nomor}
          </p>
          <h1 id="judul-kuis-aktif" className="mt-2 text-2xl leading-tight font-black tracking-tight text-ink sm:text-3xl">
            {topik.judul}
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-600">
            Pilih jawaban, lalu langsung lihat hasilnya.
          </p>

          <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
            {quiz.soal.map((item, i) => {
              const hasil = jawaban[i];
              const kelas = hasil
                ? hasil.benar
                  ? "bg-good text-white"
                  : "bg-bad text-white"
                : i === index
                  ? "bg-[#f3d58a] text-ink"
                  : "bg-white/80 text-slate-400";
              return (
                <span
                  key={item.id}
                  className={`grid h-8 flex-1 place-items-center rounded-full border-2 border-[#2f2a24] text-xs font-black shadow-[0_2px_0_rgb(47_42_36_/_0.18)] ${kelas}`}
                >
                  {i + 1}
                </span>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-black tracking-wide text-slate-600 uppercase">
              Soal {index + 1} dari {total}
            </p>
            <div className="flex items-center gap-2">
              {progress?.kuisSelesai ? (
                <Badge tone="green">
                  <Icon name="check" size={12} /> Pernah selesai
                </Badge>
              ) : null}
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2f2a24] bg-white px-3 py-1 text-xs font-black text-ink">
                <Icon name="star" size={13} />
                Skor {skor}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        className="mt-5 rounded-[1.75rem] border-2 border-[#2f2a24] bg-white p-4 shadow-[4px_5px_0_rgb(47_42_36_/_0.16)] sm:p-6"
        aria-labelledby="pertanyaan-kuis"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-[#2f2a24] bg-[#f3d58a] text-base font-black text-ink shadow-[2px_2px_0_rgb(47_42_36_/_0.16)]">
            {index + 1}
          </span>
          <h2
            id="pertanyaan-kuis"
            className={`pt-1 text-lg leading-snug text-ink sm:text-xl ${quiz.meta.pertanyaanTebal === false ? "font-normal" : "font-extrabold"}`}
          >
            <MathText text={soal.pertanyaan} />
          </h2>
        </div>

        {soal.tipe === "pilihan-ganda" ? (
          <fieldset className="mt-5">
            <legend className="sr-only">Pilih satu jawaban</legend>
            <div className="grid gap-2.5">
              {soal.opsi.map((opsi, nomor) => {
                const dipilih = pilihan === opsi.id;
                const kunci = checked && opsi.id === soal.jawaban;
                const salah = checked && dipilih && opsi.id !== soal.jawaban;
                return (
                  <button
                    key={opsi.id}
                    type="button"
                    disabled={checked}
                    aria-pressed={dipilih}
                    onClick={() => periksa(opsi.id)}
                    className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left transition ${
                      kunci
                        ? "border-good bg-good-soft shadow-[0_3px_0_#15803d]"
                        : salah
                          ? "border-bad bg-bad-soft shadow-[0_3px_0_#b91c1c]"
                          : "border-[#2f2a24] bg-white shadow-[0_3px_0_rgb(47_42_36_/_0.18)] hover:-translate-y-0.5 hover:bg-[#fffdf6]"
                    } ${checked ? "cursor-default" : ""}`}
                  >
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl border-2 border-[#2f2a24] text-sm font-black ${
                        kunci
                          ? "bg-good text-white"
                          : salah
                            ? "bg-bad text-white"
                            : "bg-[#fff3cf] text-ink"
                      }`}
                    >
                      {kunci ? (
                        <Icon name="check" size={15} />
                      ) : salah ? (
                        <Icon name="close" size={15} />
                      ) : (
                        String.fromCharCode(65 + nomor)
                      )}
                    </span>
                    <span className="text-[15px] font-semibold text-ink">
                      <MathText text={opsi.teks} />
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ) : (
          <form
            className="mt-5"
            onSubmit={(event) => {
              event.preventDefault();
              periksa();
            }}
          >
            <label
              htmlFor={`isian-${soal.id}`}
              className="mb-1.5 block text-sm font-bold text-ink"
            >
              Jawabanmu
            </label>
            <input
              id={`isian-${soal.id}`}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              className="input text-lg font-bold"
              placeholder="Tulis angka, contoh: 4"
              value={isian}
              onChange={(event) => setIsian(event.target.value)}
              disabled={checked}
              aria-invalid={checked && !benar}
              aria-describedby={`bantuan-${soal.id}`}
            />
            <p id={`bantuan-${soal.id}`} className="mt-1 text-xs text-muted">
              Tulis angka saja tanpa satuan. Tekan Enter untuk memeriksa.
            </p>
          </form>
        )}

        {checked ? (
          <div className="mt-5 space-y-3">
            <Feedback
              tone={benar ? "correct" : "wrong"}
              title={benar ? "Tepat! Jawabanmu benar." : "Belum tepat."}
            >
              <p>
                {benar ? (
                  "Pertahankan cara berpikirmu."
                ) : (
                  <>
                    Jawaban yang benar:{" "}
                    <span className="font-bold">
                      <MathText text={opsiBenar} />
                    </span>
                  </>
                )}
              </p>
              {!benar && soal.tipe === "isian" && pesanCek ? (
                <p className="mt-0.5">{pesanCek}</p>
              ) : null}
              <p className="mt-1">
                <MathText text={soal.pembahasan} />
              </p>
            </Feedback>
            <Button
              onClick={lanjut}
              className="w-full rounded-2xl border-2 border-[#2f2a24] shadow-[0_4px_0_#0d4f4b] sm:w-auto"
            >
              {soalTerakhir ? "Selesai dan kembali ke topik" : "Soal Berikutnya"}
              <Icon name="arrow-right" size={18} />
            </Button>
          </div>
        ) : null}
      </section>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        {index === 0 ? (
          <Button
            variant="secondary"
            onClick={() => navigate(`/topik/${topik.id}/materi`, { state: { langkah: "eksplorasi" } })}
            className="rounded-xl"
          >
            <Icon name="arrow-left" size={16} />
            Kembali ke materi
          </Button>
        ) : (
          <Button variant="secondary" onClick={sebelumnya} className="rounded-xl">
            <Icon name="arrow-left" size={16} />
            Sebelumnya
          </Button>
        )}
      </div>

      <p className="mt-3 text-center text-xs text-muted">
        Kuis bisa diulang tanpa batas. Skor tidak mengunci topik berikutnya.
      </p>
    </div>
  );
}
