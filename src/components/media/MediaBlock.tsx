import { useEffect, useRef, useState } from "react";
import type { MediaInfo, VideoCheckpoint } from "../../content/types";
import { assetUrl, formatBytes, formatDuration } from "../../lib/format";
import { Feedback } from "../ui/Feedback";
import { Icon } from "../ui/Icon";
import { MathText } from "../math/MathText";

function Meta({ media }: { media: MediaInfo }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-muted">
      <span>{formatBytes(media.ukuranByte)}</span>
      <span aria-hidden="true">·</span>
      <span>{formatDuration(media.durasiDetik)}</span>
    </span>
  );
}

export function MediaBlock({
  kind,
  media,
  transcript,
  onSelesai,
}: {
  kind: "audio" | "video";
  media: MediaInfo;
  transcript: string;
  /** Dipanggil saat video sudah ditonton sampai habis. */
  onSelesai?: () => void;
}) {
  const isAudio = kind === "audio";
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const lastTimeRef = useRef(0);
  const [active, setActive] = useState<VideoCheckpoint | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [answered, setAnswered] = useState<Set<string>>(() => new Set());

  const checkpoints = media.checkpoints ?? [];
  const benar = active !== null && selected === active.jawaban;

  useEffect(() => {
    if (!active) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const selector = !checked
      ? "button[data-opsi]"
      : benar
        ? "[data-aksi='lanjut']"
        : "[data-aksi='cobaLagi']";
    overlayRef.current?.querySelector<HTMLButtonElement>(selector)?.focus();
  }, [active, checked, benar]);

  useEffect(() => {
    if (!active) return;
    function jagaFokus(event: KeyboardEvent) {
      if (event.key !== "Tab") return;
      const items = Array.from(
        overlayRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.getClientRects().length > 0);
      if (items.length === 0) return;
      const pertama = items[0];
      const terakhir = items[items.length - 1];
      const aktif = document.activeElement as HTMLElement | null;
      if (!overlayRef.current?.contains(aktif)) {
        event.preventDefault();
        pertama.focus();
        return;
      }
      if (event.shiftKey && aktif === pertama) {
        event.preventDefault();
        terakhir.focus();
      } else if (!event.shiftKey && aktif === terakhir) {
        event.preventDefault();
        pertama.focus();
      }
    }
    document.addEventListener("keydown", jagaFokus);
    return () => document.removeEventListener("keydown", jagaFokus);
  }, [active]);

  function bukaCek(cp: VideoCheckpoint) {
    videoRef.current?.pause();
    setActive(cp);
    setSelected(null);
    setChecked(false);
  }

  function lanjutkan() {
    if (!active) return;
    setAnswered((current) => new Set(current).add(active.id));
    setActive(null);
    setSelected(null);
    setChecked(false);
    const video = videoRef.current;
    if (video) {
      lastTimeRef.current = video.currentTime;
      const hasil = video.play();
      if (hasil && typeof hasil.catch === "function") hasil.catch(() => undefined);
    }
  }

  function lewati() {
    if (!active) return;
    setAnswered((current) => new Set(current).add(active.id));
    setActive(null);
    setSelected(null);
    setChecked(false);
    const video = videoRef.current;
    if (video) {
      lastTimeRef.current = video.currentTime;
      const hasil = video.play();
      if (hasil && typeof hasil.catch === "function") hasil.catch(() => undefined);
    }
  }

  function waktuBerubah() {
    const video = videoRef.current;
    if (!video || active) return;
    const sekarang = video.currentTime;
    const sebelumnya = lastTimeRef.current;
    lastTimeRef.current = sekarang;
    if (sekarang - sebelumnya > 1.5 || sekarang < sebelumnya) return;
    const berikutnya = checkpoints.find(
      (cp) =>
        !answered.has(cp.id) &&
        sebelumnya < cp.waktuDetik &&
        sekarang >= cp.waktuDetik,
    );
    if (berikutnya) bukaCek(berikutnya);
  }

  function pilihOpsi(id: string) {
    if (checked) return;
    setSelected(id);
    setChecked(true);
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-4">
      {isAudio ? (
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-soft text-brand-dark">
            <Icon name="volume" size={18} />
          </span>
          <div>
            <h3 className="text-sm font-extrabold text-ink">Audio penjelasan</h3>
            <p className="text-[11px] text-muted">
              Narasi singkat, bisa didengar sambil membaca.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-soft text-brand-dark">
              <Icon name="video" size={15} />
            </span>
            <h3 className="text-sm font-extrabold text-ink">Video animasi</h3>
          </div>
          {checkpoints.length > 0 ? (
            <span className="rounded-full bg-accent-soft px-2 py-1 text-[10px] font-extrabold text-accent">
              {checkpoints.length} cek pemahaman
            </span>
          ) : null}
        </div>
      )}

      <div className="mt-3">
        {isAudio ? (
          <audio
            controls
            preload="none"
            className="w-full"
            src={assetUrl(media.src)}
          >
            Browser kamu tidak mendukung pemutar audio.
          </audio>
        ) : (
          <div className="relative">
            <video
              ref={videoRef}
              controls
              preload="none"
              playsInline
              data-testid="video-player"
              poster={media.poster ? assetUrl(media.poster) : undefined}
              onTimeUpdate={waktuBerubah}
              onEnded={() => onSelesai?.()}
              onSeeked={() => {
                if (videoRef.current) {
                  lastTimeRef.current = videoRef.current.currentTime;
                }
              }}
              className="aspect-video w-full rounded-xl bg-slate-900"
            >
              <source src={assetUrl(media.src)} type="video/mp4" />
              {media.captions ? (
                <track
                  kind="captions"
                  src={assetUrl(media.captions)}
                  srcLang="id"
                  label="Bahasa Indonesia"
                  default
                />
              ) : null}
              Browser kamu tidak mendukung pemutar video.
            </video>

            {active ? (
              <div
                ref={overlayRef}
                className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 p-3 sm:p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby={`cek-${active.id}`}
              >
                <div className="flex min-h-full items-center justify-center">
                  <div className="animate-pop my-4 w-full max-w-lg rounded-2xl bg-white p-3.5 shadow-2xl sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-accent uppercase">
                        Cek pemahaman
                      </span>
                      <span className="text-[10px] font-bold text-muted">
                        Video dijeda sebentar
                      </span>
                    </div>
                    <h4
                      id={`cek-${active.id}`}
                      className="mt-2 text-sm leading-snug font-extrabold text-ink sm:text-base"
                    >
                      <MathText text={active.pertanyaan} />
                    </h4>

                    <div className="mt-2.5 grid gap-1.5">
                      {active.opsi.map((opsi) => {
                        const dipilih = selected === opsi.id;
                        const kunci = opsi.id === active.jawaban;
                        const status = !checked
                          ? ""
                          : kunci
                            ? "border-good bg-good-soft text-good"
                            : dipilih
                              ? "border-bad bg-bad-soft text-bad"
                              : "border-line bg-white text-muted";
                        return (
                          <button
                            key={opsi.id}
                            type="button"
                            data-opsi
                            disabled={checked}
                            onClick={() => pilihOpsi(opsi.id)}
                            className={`flex min-h-11 items-center gap-2 rounded-xl border-2 px-3 py-2 text-left text-sm font-semibold transition ${
                              dipilih && !checked
                                ? "border-brand bg-brand-soft text-brand-dark"
                                : status ||
                                  "border-line bg-white text-ink hover:border-brand/40"
                            }`}
                            aria-pressed={dipilih}
                          >
                            <span
                              className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-[11px] font-extrabold text-muted"
                              aria-hidden="true"
                            >
                              {opsi.id.toUpperCase()}
                            </span>
                            <MathText text={opsi.teks} />
                            {checked && kunci ? (
                              <span
                                className="ml-auto text-good"
                                aria-label="jawaban benar"
                              >
                                <Icon name="check" size={17} />
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>

                    {checked ? (
                      <div className="mt-2.5" aria-live="polite">
                        {benar ? (
                          <Feedback tone="correct" title="Tepat!">
                            <MathText text={active.pembahasan} />
                          </Feedback>
                        ) : (
                          <Feedback tone="wrong" title="Belum tepat. Coba lagi, ya.">
                            <MathText
                              text={
                                active.petunjuk ??
                                "Baca lagi bagian yang baru saja dijelaskan, lalu pilih jawaban lain."
                              }
                            />
                          </Feedback>
                        )}
                      </div>
                    ) : null}

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {benar ? (
                        <button
                          type="button"
                          data-aksi="lanjut"
                          onClick={lanjutkan}
                          className="btn btn-primary btn-sm px-3"
                        >
                          <Icon name="play" size={16} />
                          Lanjutkan video
                        </button>
                      ) : null}
                      {checked && !benar ? (
                        <button
                          type="button"
                          data-aksi="cobaLagi"
                          onClick={() => {
                            setSelected(null);
                            setChecked(false);
                          }}
                          className="btn btn-secondary btn-sm px-3"
                        >
                          Coba lagi
                        </button>
                      ) : null}
                      {!benar ? (
                        <button
                          type="button"
                          onClick={lewati}
                          className="ml-auto text-xs font-bold text-muted underline underline-offset-2 hover:text-ink"
                        >
                          Lewati cek
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
        <Meta media={media} />
        <span className="text-[11px] text-muted">
          {isAudio
            ? "Audio dimuat saat tombol putar ditekan."
            : "Video dimuat saat tombol putar ditekan."}
        </span>
      </div>

      <details className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-sm text-muted">
        <summary className="cursor-pointer font-bold text-brand-dark">
          Transkrip {isAudio ? "audio" : "video"}
        </summary>
        <p className="mt-2 leading-relaxed">{transcript}</p>
      </details>
    </section>
  );
}
