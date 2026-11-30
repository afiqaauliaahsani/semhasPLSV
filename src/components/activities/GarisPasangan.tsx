import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { EksplorasiGarisPasangan } from "../../content/types";
import { MathText } from "../math/MathText";
import { Button } from "../ui/Button";
import { Feedback } from "../ui/Feedback";

type Sisi = "kiri" | "kanan";
type Titik = { x: number; y: number };
type Ujung = { sisi: Sisi; id: string };
type Pesan = { tone: "correct" | "wrong" | "info"; title: string; isi?: string } | null;

/** Garis dari situasi (kiri) ke model (kanan): situasiId -> modelId. */
type Hubungan = Record<string, string>;

export function GarisPasangan({ data }: { data: EksplorasiGarisPasangan }) {
  const wadahRef = useRef<HTMLDivElement>(null);
  const titikRef = useRef<Record<string, HTMLElement | null>>({});
  const [hubungan, setHubungan] = useState<Hubungan>({});
  const [tarik, setTarik] = useState<Ujung | null>(null);
  const [kursor, setKursor] = useState<Titik | null>(null);
  const [posisi, setPosisi] = useState<Record<string, Titik>>({});
  const [ukuran, setUkuran] = useState({ w: 0, h: 0 });
  const [checked, setChecked] = useState(false);
  const [pesan, setPesan] = useState<Pesan>(null);
  const [pernahDicoba, setPernahDicoba] = useState(false);
  const [fase, setFase] = useState(0);

  const ukur = useCallback(() => {
    const wadah = wadahRef.current;
    if (!wadah) return;
    const dasar = wadah.getBoundingClientRect();
    const hasil: Record<string, Titik> = {};
    for (const [kunci, el] of Object.entries(titikRef.current)) {
      if (!el) continue;
      const r = el.getBoundingClientRect();
      hasil[kunci] = {
        x: r.left + r.width / 2 - dasar.left,
        y: r.top + r.height / 2 - dasar.top,
      };
    }
    setPosisi(hasil);
    setUkuran({ w: dasar.width, h: dasar.height });
  }, []);

  useLayoutEffect(() => {
    ukur();
    window.addEventListener("resize", ukur);
    return () => window.removeEventListener("resize", ukur);
  }, [ukur, data]);

  // Animasi petunjuk: berulang sampai pengguna pertama kali mencoba menarik garis.
  useEffect(() => {
    if (pernahDicoba) return;
    const timer: ReturnType<typeof setTimeout>[] = [];
    function siklus() {
      setFase(0);
      timer.push(setTimeout(() => setFase(1), 600));
      timer.push(setTimeout(() => setFase(2), 2700));
      timer.push(setTimeout(() => setFase(3), 4200));
    }
    siklus();
    const ulang = setInterval(siklus, 5400);
    return () => {
      clearInterval(ulang);
      timer.forEach(clearTimeout);
    };
  }, [pernahDicoba]);

  function titikLokal(e: { clientX: number; clientY: number }): Titik {
    const dasar = wadahRef.current!.getBoundingClientRect();
    return { x: e.clientX - dasar.left, y: e.clientY - dasar.top };
  }

  function mulaiTarik(e: ReactPointerEvent<HTMLButtonElement>, ujung: Ujung) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setPernahDicoba(true);
    setTarik(ujung);
    setKursor(titikLokal(e));
    setChecked(false);
    setPesan(null);
    // Titik yang ditarik lepas dari sambungan lamanya.
    setHubungan((sekarang) => {
      const salinan = { ...sekarang };
      if (ujung.sisi === "kiri") {
        delete salinan[ujung.id];
      } else {
        for (const [situasi, model] of Object.entries(salinan)) {
          if (model === ujung.id) delete salinan[situasi];
        }
      }
      return salinan;
    });
  }

  function gerakTarik(e: ReactPointerEvent<HTMLDivElement>) {
    if (!tarik) return;
    setKursor(titikLokal(e));
  }

  function lepasTarik(e: ReactPointerEvent<HTMLDivElement>) {
    if (!tarik) return;
    const sasaran = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-sisi][data-id]");
    const sisiSasaran = sasaran?.dataset.sisi as Sisi | undefined;
    const idSasaran = sasaran?.dataset.id;
    if (sisiSasaran && idSasaran && sisiSasaran !== tarik.sisi) {
      const situasiId = tarik.sisi === "kiri" ? tarik.id : idSasaran;
      const modelId = tarik.sisi === "kiri" ? idSasaran : tarik.id;
      setHubungan((sekarang) => {
        const salinan = { ...sekarang };
        // Satu situasi hanya punya satu garis, dan satu model juga.
        for (const [s, m] of Object.entries(salinan)) {
          if (s === situasiId || m === modelId) delete salinan[s];
        }
        salinan[situasiId] = modelId;
        return salinan;
      });
    }
    setTarik(null);
    setKursor(null);
  }

  const jumlahTerhubung = Object.keys(hubungan).length;
  const semuaTerhubung = data.situasi.every((s) => Boolean(hubungan[s.id]));

  function cek() {
    if (!semuaTerhubung) {
      setPesan({
        tone: "info",
        title: "Masih ada situasi yang belum dihubungkan.",
        isi: "Tarik garis dari setiap situasi di kiri ke model di kanan.",
      });
      return;
    }
    setChecked(true);
    const semuaBenar = data.situasi.every((s) => hubungan[s.id] === data.jawaban[s.id]);
    setPesan(
      semuaBenar
        ? { tone: "correct", title: "Tepat! Semua situasi sudah sesuai modelnya.", isi: data.pembahasan }
        : {
            tone: "wrong",
            title: "Belum tepat. Periksa garis yang merah.",
            isi: "Perhatikan jumlah barang dikali harga satu barang, lalu hasilnya sama dengan total harga.",
          },
    );
  }

  function ulangi() {
    setHubungan({});
    setChecked(false);
    setPesan(null);
    setTarik(null);
    setKursor(null);
  }

  function warnaGaris(situasiId: string): string {
    if (!checked) return "#0f766e";
    return hubungan[situasiId] === data.jawaban[situasiId] ? "#15803d" : "#dc2626";
  }

  function titikKiri(id: string) {
    return posisi[`kiri-${id}`];
  }
  function titikKanan(id: string) {
    return posisi[`kanan-${id}`];
  }

  const demoSituasi = data.situasi[0];
  const demoModel = demoSituasi ? data.jawaban[demoSituasi.id] : undefined;
  const demoDari = demoSituasi ? posisi[`kiri-${demoSituasi.id}`] : undefined;
  const demoKe = demoModel ? posisi[`kanan-${demoModel}`] : undefined;

  const garisTarik =
    tarik && kursor
      ? {
          dari: tarik.sisi === "kiri" ? titikKiri(tarik.id) : titikKanan(tarik.id),
          ke: kursor,
        }
      : null;

  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-muted">
        Tarik dari titik di salah satu sisi ke titik di sisi lainnya.
      </p>

      <div
        ref={wadahRef}
        className="relative mb-4 select-none"
        style={{ touchAction: "none" }}
        onPointerMove={gerakTarik}
        onPointerUp={lepasTarik}
        onPointerCancel={lepasTarik}
      >
        <svg
          className="pointer-events-none absolute inset-0 z-20"
          width={ukuran.w}
          height={ukuran.h}
          aria-hidden="true"
        >
          {data.situasi.map((s) => {
            const model = hubungan[s.id];
            const a = titikKiri(s.id);
            const b = model ? titikKanan(model) : undefined;
            if (!model || !a || !b) return null;
            return (
              <line
                key={s.id}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={warnaGaris(s.id)}
                strokeWidth={3}
                strokeLinecap="round"
              />
            );
          })}
          {!pernahDicoba && demoDari && demoKe ? (
            <g>
              <line
                x1={demoDari.x}
                y1={demoDari.y}
                x2={demoKe.x}
                y2={demoKe.y}
                stroke="#0f766e"
                strokeWidth={3}
                strokeLinecap="round"
                opacity={fase === 2 ? 0.55 : 0}
                style={{ transition: "opacity 0.5s ease" }}
              />
              <g
                style={{
                  transform: `translate(${(fase >= 1 ? demoKe.x : demoDari.x) - 9}px, ${(fase >= 1 ? demoKe.y : demoDari.y) - 9}px)`,
                  transition: fase === 0 ? "none" : "transform 1.9s ease, opacity 0.5s ease",
                  opacity: fase === 3 ? 0 : 1,
                }}
              >
                <circle cx={9} cy={9} r={9} fill="#f59e0b" stroke="#ffffff" strokeWidth={2} />
              </g>
            </g>
          ) : null}
          {garisTarik?.dari && garisTarik.ke ? (
            <line
              x1={garisTarik.dari.x}
              y1={garisTarik.dari.y}
              x2={garisTarik.ke.x}
              y2={garisTarik.ke.y}
              stroke="#0f766e"
              strokeWidth={3}
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
          ) : null}
        </svg>

        <div className="relative z-10 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-10">
          <div className="flex flex-col gap-3">
            {data.situasi.map((s) => (
              <div
                key={s.id}
                className="relative min-w-0 rounded-2xl border border-line bg-white py-3 pr-7 pl-3"
              >
                <p className="mb-1 text-xs font-extrabold tracking-wide text-brand uppercase">
                  {s.ikon ? `${s.ikon} ` : ""}
                  {s.label}
                </p>
                <div className="text-sm leading-relaxed text-ink">
                  <MathText text={s.teks} />
                </div>
                <button
                  type="button"
                  ref={(el) => {
                    titikRef.current[`kiri-${s.id}`] = el;
                  }}
                  data-sisi="kiri"
                  data-id={s.id}
                  aria-label={`Hubungkan ${s.label}`}
                  onPointerDown={(e) => mulaiTarik(e, { sisi: "kiri", id: s.id })}
                  className="absolute top-2 right-2 grid h-5 w-5 place-items-center rounded-full border-2 border-white bg-brand shadow"
                  style={{ touchAction: "none" }}
                />
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            {data.model.map((m) => {
              const dipakai = Object.values(hubungan).includes(m.id);
              return (
                <div
                  key={m.id}
                  className={`relative flex min-h-[52px] min-w-0 items-center justify-center rounded-2xl border bg-white py-3 pr-3 pl-7 ${
                    dipakai ? "border-brand" : "border-line"
                  }`}
                >
                  <MathText
                    text={`$${m.teks}$`}
                    className="text-lg font-extrabold text-brand-dark"
                  />
                  <button
                    type="button"
                    ref={(el) => {
                      titikRef.current[`kanan-${m.id}`] = el;
                    }}
                    data-sisi="kanan"
                    data-id={m.id}
                    aria-label={`Hubungkan model ${m.teks}`}
                    onPointerDown={(e) => mulaiTarik(e, { sisi: "kanan", id: m.id })}
                    className="absolute top-1/2 left-2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-brand shadow"
                    style={{ touchAction: "none" }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="mb-3 text-xs font-semibold text-muted" aria-live="polite">
        {jumlahTerhubung} dari {data.situasi.length} situasi sudah dihubungkan.
      </p>

      <div className="mb-4 flex flex-wrap gap-2">
        <Button onClick={cek} disabled={checked && pesan?.tone === "correct"}>
          Cek Jawaban
        </Button>
        <Button variant="secondary" onClick={ulangi}>
          Ulangi
        </Button>
      </div>

      {pesan ? (
        <Feedback tone={pesan.tone} title={pesan.title}>
          {pesan.isi ? <MathText text={pesan.isi} /> : null}
        </Feedback>
      ) : null}
    </div>
  );
}
