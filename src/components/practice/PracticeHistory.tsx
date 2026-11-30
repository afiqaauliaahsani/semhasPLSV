import { useState } from "react";
import { konteksList } from "../../content";
import { konteksVars } from "./konteksStyle";
import type { LatihanHistoryEntry } from "../../lib/practiceHistory";
import { Icon, type IconName } from "../ui/Icon";

const AWAL_TAMPIL = 5;

export function PracticeHistory({
  entries,
  onClear,
}: {
  entries: readonly LatihanHistoryEntry[];
  onClear: () => void;
}) {
  const [tampilSemua, setTampilSemua] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [pesan, setPesan] = useState("");

  const terlihat = tampilSemua ? entries : entries.slice(0, AWAL_TAMPIL);
  const adaLebih = entries.length > AWAL_TAMPIL;

  function hapus() {
    onClear();
    setKonfirmasi(false);
    setTampilSemua(false);
    setPesan("Riwayat latihan sudah dihapus.");
  }

  return (
    <section
      id="riwayat-latihan"
      aria-labelledby="riwayat-latihan-judul"
      className="practice-history mt-4 overflow-hidden rounded-[1.4rem] border-2 border-[#e6ddc9] bg-[#fffdf8] shadow-[3px_4px_0_#efe7d4]"
    >
      <div className="practice-history-head flex flex-wrap items-center gap-2 px-3.5 py-3 sm:px-4">
        <h2
          id="riwayat-latihan-judul"
          className="flex min-w-0 items-center gap-1.5 text-sm font-black tracking-tight text-ink"
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-dark">
            <Icon name="clock" size={15} />
          </span>
          Riwayat latihan
        </h2>
        <span className="practice-history-count">
          {entries.length > 0 ? `${entries.length} selesai` : "Kosong"}
        </span>
        {entries.length > 0 ? (
          <button
            type="button"
            onClick={() => setKonfirmasi(true)}
            className="practice-history-clear ml-auto"
            aria-label="Hapus semua riwayat latihan"
          >
            <Icon name="close" size={14} />
            Hapus
          </button>
        ) : null}
      </div>

      {konfirmasi ? (
        <div className="practice-history-confirm" role="alert">
          <p className="text-xs font-bold text-ink">
            Hapus semua riwayat? Tindakan ini tidak bisa dibatalkan.
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={hapus}
              className="btn btn-danger btn-sm"
            >
              Ya, hapus
            </button>
            <button
              type="button"
              onClick={() => setKonfirmasi(false)}
              className="btn btn-secondary btn-sm"
            >
              Batal
            </button>
          </div>
        </div>
      ) : null}

      {entries.length === 0 ? (
        <div className="practice-history-empty px-4 pt-1 pb-4">
          <span className="practice-history-empty-icon" aria-hidden="true">
            <Icon name="practice" size={30} />
          </span>
          <div>
            <p className="text-sm font-black text-ink">Belum ada cerita selesai.</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Pilih satu dunia di atas. Setiap soal yang selesai akan tersimpan
              di sini.
            </p>
          </div>
        </div>
      ) : (
        <ul className="practice-history-list list-none px-2.5 pb-3 sm:px-3">
          {terlihat.map((entry) => {
            const info = konteksList.find((item) => item.id === entry.konteks);
            const ikon = (info?.ikon ?? "practice") as IconName;
            const nama = info?.nama ?? entry.konteks;

            return (
              <li key={entry.id} className="practice-history-item">
                <details style={konteksVars(entry.konteks)}>
                  <summary>
                    <span className="practice-history-icon" aria-hidden="true">
                      <Icon name={ikon} size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="practice-history-name">{nama}</span>
                        <span className="practice-history-value">
                          {entry.nilai}
                        </span>
                        <span className="practice-history-done">
                          <Icon name="check" size={11} />
                          4/4
                        </span>
                      </span>
                      <span className="practice-history-story">
                        {entry.cerita}
                      </span>
                    </span>
                    <span className="practice-history-chevron" aria-hidden="true">
                      <Icon name="chevron-down" size={17} />
                    </span>
                  </summary>

                  <div className="practice-history-detail">
                    <dl>
                      <div>
                        <dt>Pahami</dt>
                        <dd>{entry.variabel}</dd>
                      </div>
                      <div>
                        <dt>Model</dt>
                        <dd className="font-mono">{entry.model}</dd>
                      </div>
                      <div>
                        <dt>Nilai x</dt>
                        <dd>{entry.nilai}</dd>
                      </div>
                      <div>
                        <dt>Kesimpulan</dt>
                        <dd>{entry.kesimpulan}</dd>
                      </div>
                    </dl>
                    <p className="practice-history-cerita">
                      <span className="font-black text-ink">Cerita:</span>{" "}
                      {entry.cerita}
                    </p>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}

      {adaLebih ? (
        <div className="px-3.5 pb-3.5 sm:px-4">
          <button
            type="button"
            aria-expanded={tampilSemua}
            onClick={() => setTampilSemua((nilai) => !nilai)}
            className="practice-history-more"
          >
            {tampilSemua
              ? "Ringkas riwayat"
              : `Lihat semua (${entries.length})`}
            <Icon
              name="chevron-down"
              size={15}
              className={tampilSemua ? "rotate-180" : ""}
            />
          </button>
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {pesan}
      </p>
    </section>
  );
}
