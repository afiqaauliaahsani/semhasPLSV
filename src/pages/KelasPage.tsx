import { useEffect, useState, type FormEvent } from "react";
import { PageHeader } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import { Card, Stars } from "../components/ui/Card";
import { Feedback } from "../components/ui/Feedback";
import { Icon } from "../components/ui/Icon";
import { konteksList, topics, topikIds } from "../content";
import { levelAktifIndex } from "../lib/levels";
import {
  ambilPeran,
  ambilProgresKelas,
  buatKelas,
  daftarKelasSaya,
  gabungKelas,
  imporDaftarSiswa,
  keluarGuru,
  layananTersedia,
  masukGuru,
  namaPenggunaGuru,
  type KelasGuru,
  type Peran,
  type SiswaKelas,
} from "../lib/kelas";

const fieldWrapClass =
  "mt-1.5 flex items-center gap-2.5 rounded-2xl border-2 border-[#2f2a24] bg-[#f4fbf8] px-3.5 transition focus-within:bg-white focus-within:ring-4 focus-within:ring-[#0f766e]/20";
const inputClass =
  "kelas-field-input h-12 min-w-0 flex-1 bg-transparent text-sm font-bold text-ink outline-none placeholder:text-slate-400";
const submitClass =
  "mt-2 flex h-14 w-full items-center justify-center gap-2 rounded-full border-2 border-[#2f2a24] bg-[#0f766e] text-base font-black text-white shadow-[0_5px_0_#0a4d47] transition hover:-translate-y-0.5 hover:shadow-[0_6px_0_#0a4d47] active:translate-y-0.5 active:shadow-[0_2px_0_#0a4d47] disabled:opacity-60 disabled:hover:translate-y-0";
const fieldLabelClass = "block text-sm font-black text-ink";
const BARIS_KOLOM = "grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3";
const inputBrandClass = "text-[#0f766e]";

const fieldClass =
  "mt-1 w-full rounded-xl border-2 border-line bg-white px-3 py-2 text-sm font-semibold text-ink";

type Mode = "siswa" | "guru";
type TabGuru = "buat" | "progres";

function pesanError(error: unknown): string {
  return error instanceof Error ? error.message : "Terjadi kesalahan. Coba lagi.";
}

export function KelasPage() {
  const tersedia = layananTersedia();
  const [peran, setPeran] = useState<Peran | null>(null);

  async function muatPeran() {
    setPeran(await ambilPeran());
  }

  useEffect(() => {
    if (tersedia) {
      void muatPeran();
    } else {
      setPeran({ jenis: "tamu" });
    }
  }, [tersedia]);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Kelas"
        title="Gabung kelas"
        description={peran?.jenis === "guru" ? undefined : "Pakai kode kelas dari guru."}
      />

      {!tersedia ? (
        <Feedback tone="info" title="Fitur kelas belum aktif di perangkat ini.">
          Progres tetap tersimpan di perangkat seperti biasa.
        </Feedback>
      ) : null}

      {peran === null ? (
        <p className="text-sm font-semibold text-muted">Memuat...</p>
      ) : null}

      {peran?.jenis === "guru" ? (
        <PanelGuru
          email={peran.email}
          onKeluar={async () => {
            await keluarGuru();
            await muatPeran();
          }}
        />
      ) : null}

      {peran?.jenis === "siswa" ? (
        <Card className="p-5 sm:p-6">
          <h2 className="text-lg font-extrabold text-ink">Kamu sudah terhubung</h2>
          <p className="mt-1 text-sm text-muted">
            Halo, {peran.panggilan}. Progresmu tersimpan otomatis ke kelas.
          </p>
        </Card>
      ) : null}

      {peran?.jenis === "tamu" && tersedia ? <FormTamu onBerhasil={muatPeran} /> : null}
    </div>
  );
}

/** Kartu masuk gaya login: form di atas, pilihan siswa atau guru di bagian bawah. */
function FormTamu({ onBerhasil }: { onBerhasil: () => void }) {
  const [mode, setMode] = useState<Mode>("siswa");

  return (
    <section className="mx-auto max-w-md rounded-[2rem] border-2 border-[#2f2a24] bg-white p-6 shadow-[6px_7px_0_#2f2a24] sm:p-8">
      <div className="text-center">
        <span
          className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border-2 border-[#2f2a24] bg-[#f6c453] text-ink"
          aria-hidden="true"
        >
          <Icon name={mode === "siswa" ? "school" : "shield"} size={28} />
        </span>
        <h2 className="mt-4 text-2xl font-black tracking-tight text-ink">
          {mode === "siswa" ? "Masuk sebagai siswa" : "Masuk sebagai guru"}
        </h2>
        <p className="mt-1 text-sm font-semibold text-slate-500">
          {mode === "siswa"
            ? "Pakai kode kelas dari guru."
            : "Kelola kelas dan lihat kode untuk siswa."}
        </p>
      </div>

      <div className="mt-6">
        {mode === "siswa" ? (
          <FormSiswa onBerhasil={onBerhasil} />
        ) : (
          <FormGuru onBerhasil={onBerhasil} />
        )}
      </div>

      <div className="mt-6 border-t-2 border-dashed border-[#d9cfb8] pt-5">
        <p className="text-center text-xs font-black tracking-wide text-slate-500 uppercase">
          Saya masuk sebagai
        </p>
        <div
          role="group"
          aria-label="Pilih peran"
          className="mt-3 grid grid-cols-2 gap-2 rounded-full border-2 border-[#2f2a24] bg-[#d7f0ea] p-1"
        >
          <PilihanMenu
            aktif={mode === "siswa"}
            onClick={() => setMode("siswa")}
            label="Siswa"
          />
          <PilihanMenu
            aktif={mode === "guru"}
            onClick={() => setMode("guru")}
            label="Guru"
          />
        </div>
      </div>
    </section>
  );
}

/** Tombol pilihan pada grup berbentuk pil. Yang aktif berwarna kuning. */
function PilihanMenu({
  aktif,
  onClick,
  label,
}: {
  aktif: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={aktif}
      onClick={onClick}
      className={`h-11 rounded-full px-3 text-sm font-black transition ${
        aktif
          ? "border-2 border-[#2f2a24] bg-[#f6c453] text-ink shadow-[0_3px_0_#b98a2c]"
          : "text-[#0f766e] hover:bg-white/60"
      }`}
    >
      {label}
    </button>
  );
}

function FormSiswa({ onBerhasil }: { onBerhasil: () => void }) {
  const [kode, setKode] = useState("");
  const [panggilan, setPanggilan] = useState("");
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);

  async function kirim(event: FormEvent) {
    event.preventDefault();
    setPesan("");
    setSibuk(true);
    try {
      await gabungKelas(kode.trim().toUpperCase(), panggilan.trim());
      onBerhasil();
    } catch (error) {
      setPesan(pesanError(error));
    } finally {
      setSibuk(false);
    }
  }

  return (
    <form onSubmit={kirim} className="space-y-4">
      <label className={fieldLabelClass}>
        Kode kelas
        <span className={fieldWrapClass}>
          <span className={inputBrandClass} aria-hidden="true">
            <Icon name="book" size={18} />
          </span>
          <input
            className={inputClass}
            value={kode}
            onChange={(event) => setKode(event.target.value)}
            maxLength={6}
            required
            placeholder="Contoh: K7MQ2A"
          />
        </span>
      </label>
      <label className={fieldLabelClass}>
        Nama
        <span className={fieldWrapClass}>
          <span className={inputBrandClass} aria-hidden="true">
            <Icon name="star" size={18} />
          </span>
          <input
            className={inputClass}
            value={panggilan}
            onChange={(event) => setPanggilan(event.target.value)}
            maxLength={40}
            required
            placeholder="Contoh: Rina"
          />
        </span>
      </label>
      <button type="submit" disabled={sibuk} className={submitClass}>
        Gabung kelas
        <Icon name="arrow-right" size={20} />
      </button>
      {pesan ? <Feedback tone="wrong" title={pesan} /> : null}
    </form>
  );
}

function FormGuru({ onBerhasil }: { onBerhasil: () => void }) {
  const [username, setUsername] = useState("");
  const [kataSandi, setKataSandi] = useState("");
  const [lihatSandi, setLihatSandi] = useState(false);
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);

  async function kirim(event: FormEvent) {
    event.preventDefault();
    setPesan("");
    setSibuk(true);
    try {
      await masukGuru(username, kataSandi);
      onBerhasil();
    } catch (error) {
      setPesan(pesanError(error));
    } finally {
      setSibuk(false);
    }
  }

  return (
    <form onSubmit={kirim} className="space-y-4">
      <label className={fieldLabelClass}>
        Nama pengguna
        <span className={fieldWrapClass}>
          <span className={inputBrandClass} aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
            </svg>
          </span>
          <input
            type="text"
            className={inputClass}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Contoh: gurumtk1"
            autoComplete="username"
            autoCapitalize="none"
            required
          />
        </span>
      </label>
      <label className={fieldLabelClass}>
        Kata sandi
        <span className={fieldWrapClass}>
          <span className={inputBrandClass} aria-hidden="true">
            <Icon name="lock" size={18} />
          </span>
          <input
            type={lihatSandi ? "text" : "password"}
            className={inputClass}
            value={kataSandi}
            onChange={(event) => setKataSandi(event.target.value)}
            required
          />
          <button
            type="button"
            onClick={() => setLihatSandi((nilai) => !nilai)}
            aria-label={lihatSandi ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            aria-pressed={lihatSandi}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[#0f766e] transition hover:bg-[#0f766e]/10"
          >
            {lihatSandi ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.9 5.1A9.8 9.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7a13 13 0 0 1-2.2 3.4" />
                <path d="M6.6 6.6A13 13 0 0 0 2.5 12c1 2.5 4.5 7 9.5 7a9.6 9.6 0 0 0 4.1-.9" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2.5 12C3.5 9.5 7 5 12 5s8.5 4.5 9.5 7c-1 2.5-4.5 7-9.5 7S3.5 14.5 2.5 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </span>
      </label>
      <button type="submit" disabled={sibuk} className={submitClass}>
        Masuk
        <Icon name="arrow-right" size={20} />
      </button>
      {pesan ? <Feedback tone="wrong" title={pesan} /> : null}
    </form>
  );
}

function levelSiswa(siswa: SiswaKelas): number {
  return levelAktifIndex(topikIds, (id) => siswa.topik[id]?.tuntas ?? false);
}

/** Perkembangan semua siswa di satu kelas: posisi level dan bintang per siswa. */
function KartuProgresKelas({ kelas, tampilNama }: { kelas: KelasGuru; tampilNama: boolean }) {
  const [siswa, setSiswa] = useState<SiswaKelas[] | null>(null);
  const [pesan, setPesan] = useState("");

  useEffect(() => {
    ambilProgresKelas(kelas.id)
      .then(setSiswa)
      .catch((error: unknown) => setPesan(pesanError(error)));
  }, [kelas.id]);

  return (
    <section className="rounded-[1.8rem] border-2 border-[#2f2a24] bg-white p-5 shadow-[5px_6px_0_rgb(47_42_36_/_0.18)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-black tracking-tight text-ink">
          {tampilNama ? kelas.nama : "Perkembangan siswa"}
        </h3>
        {siswa ? (
          <span className="rounded-full bg-[#d7f0ea] px-3 py-1 text-xs font-black text-[#0f766e]">
            {siswa.length} siswa
          </span>
        ) : null}
      </div>

      {pesan ? (
        <div className="mt-4">
          <Feedback tone="wrong" title={pesan} />
        </div>
      ) : null}
      {siswa === null && !pesan ? (
        <p className="mt-4 text-sm font-semibold text-muted">Memuat...</p>
      ) : null}

      {siswa && siswa.length === 0 ? (
        <p className="mt-4 text-sm font-semibold text-muted">
          Belum ada siswa di kelas ini.
        </p>
      ) : null}

      {siswa && siswa.length > 0 ? (
        <>
          <div className={`${BARIS_KOLOM} mt-5 px-3 text-xs font-black tracking-wide text-muted uppercase sm:px-4`}>
            <span>No</span>
            <span>Nama</span>
            <span className="text-right">Progres</span>
          </div>
          <ul className="mt-2 space-y-2">
            {siswa.map((item, index) => (
              <BarisSiswa key={item.userId} nomor={index + 1} siswa={item} />
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}

/** Baris per siswa: nomor, nama, dan progres. Klik nama untuk melihat rinciannya. */
function BarisSiswa({ nomor, siswa }: { nomor: number; siswa: SiswaKelas }) {
  const [terbuka, setTerbuka] = useState(false);
  const aktif = levelSiswa(siswa);
  const jumlahTuntas = topics.filter((topik) => siswa.topik[topik.id]?.tuntas).length;
  const idDetail = `detail-siswa-${siswa.userId}`;

  return (
    <li className="rounded-2xl border-2 border-[#2f2a24] bg-[#fffdf6]">
      <button
        type="button"
        onClick={() => setTerbuka((nilai) => !nilai)}
        aria-expanded={terbuka}
        aria-controls={idDetail}
        className={`${BARIS_KOLOM} w-full rounded-2xl px-3 py-3.5 text-left transition hover:bg-[#f3ede0] sm:px-4`}
      >
        <span className="text-lg font-black text-muted">{nomor}</span>
        <span className="min-w-0 truncate text-lg font-black text-ink">
          {siswa.nama || "Tanpa nama"}
          {siswa.belumGabung ? (
            <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 align-middle text-xs font-bold text-slate-500">
              Belum gabung
            </span>
          ) : null}
        </span>
        <span className="text-right text-lg font-black text-[#0f766e]">
          {jumlahTuntas}/{topics.length} selesai
        </span>
      </button>

      <div id={idDetail} hidden={!terbuka} className="border-t-2 border-[#e3dbc9] px-3 py-4 sm:px-4">
        <h4 className="text-base font-black text-ink">Topik</h4>
        <ul className="mt-2 space-y-2">
          {topics.map((topik, index) => {
            const data = siswa.topik[topik.id];
            const status = data?.tuntas ? "selesai" : index === aktif ? "dikerjakan" : "belum";
            return (
              <li
                key={topik.id}
                className="rounded-xl border-2 border-[#e3dbc9] bg-white px-3 py-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0 text-base font-bold text-ink">
                    {index + 1}. {topik.judul}
                  </span>
                  {status === "selesai" ? (
                    <span className="rounded-full bg-[#d7f0ea] px-3 py-1 text-sm font-black text-[#0f766e]">
                      ✓ Sudah selesai
                    </span>
                  ) : status === "dikerjakan" ? (
                    <span className="rounded-full bg-[#f6c453] px-3 py-1 text-sm font-black text-ink">
                      Sedang dikerjakan
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-500">
                      Belum dibuka
                    </span>
                  )}
                </div>
                {data && data.skorTotal !== null && data.skorTotal > 0 ? (
                  <HasilKuisTopik
                    benar={data.skorBenar ?? 0}
                    total={data.skorTotal}
                    bintang={data.bintang}
                  />
                ) : (
                  <p className="mt-2 text-sm font-semibold text-slate-500">
                    Kuis belum dikerjakan.
                  </p>
                )}
              </li>
            );
          })}
        </ul>

        <h4 className="mt-5 text-base font-black text-ink">Latihan mandiri</h4>
        {siswa.latihan.length === 0 ? (
          <p className="mt-2 text-sm font-semibold text-muted">
            Belum ada soal latihan yang selesai.
          </p>
        ) : (
          <>
            <p className="mt-1 text-sm font-semibold text-muted">
              {siswa.latihan.length} soal sudah selesai
            </p>
            <ul className="mt-2 space-y-2">
              {siswa.latihan.map((latihan) => {
                const dunia = konteksList.find((item) => item.id === latihan.konteks);
                return (
                  <li
                    key={latihan.id}
                    className="rounded-xl border-2 border-[#e3dbc9] bg-white px-3 py-2.5"
                  >
                    <p className="text-base font-black text-ink">
                      {dunia?.nama ?? latihan.konteks}: {latihan.nilai}
                    </p>
                    <p className="mt-1 text-sm text-muted">Model: {latihan.model}</p>
                    <p className="text-sm text-muted">Kesimpulan: {latihan.kesimpulan}</p>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </li>
  );
}

/** Hasil kuis satu topik: jumlah benar, persentase, batang progres, dan bintang. */
function HasilKuisTopik({ benar, total, bintang }: { benar: number; total: number; bintang: number }) {
  const persen = Math.round((benar / total) * 100);
  return (
    <div className="mt-2 rounded-xl border-2 border-[#d7f0ea] bg-[#f4fbf8] px-3 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-black text-ink">
          Hasil kuis: {benar} dari {total} benar ({persen}%)
        </span>
        <Stars value={bintang} size={18} />
      </div>
      <div
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuenow={persen}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Ketepatan kuis ${persen} persen`}
      >
        <div className="h-full rounded-full bg-[#0f766e]" style={{ width: `${persen}%` }} />
      </div>
    </div>
  );
}

/** Guru menempelkan daftar nama siswa (satu per baris) ke kelas yang dipilih. */
function FormImporSiswa({
  daftar,
  onSelesai,
}: {
  daftar: KelasGuru[];
  onSelesai: (pesan: string) => void;
}) {
  const [kelasId, setKelasId] = useState(daftar[0]?.id ?? "");
  const [teks, setTeks] = useState("");
  const [sibuk, setSibuk] = useState(false);

  useEffect(() => {
    if (!daftar.some((kelas) => kelas.id === kelasId)) setKelasId(daftar[0]?.id ?? "");
  }, [daftar, kelasId]);

  async function kirim(event: FormEvent) {
    event.preventDefault();
    const nama = teks
      .split("\n")
      .map((baris) => baris.replace(/^\s*\d+[.)]\s*/, "").trim())
      .filter((baris) => baris.length > 0);
    if (!kelasId || nama.length === 0) return;
    setSibuk(true);
    try {
      const jumlah = await imporDaftarSiswa(kelasId, nama);
      const kelas = daftar.find((item) => item.id === kelasId);
      setTeks("");
      onSelesai(
        `${jumlah} nama baru ditambahkan ke kelas "${kelas?.nama ?? ""}". Siswa masuk dengan kode ${kelas?.kode ?? ""} dan nama yang sama persis.`,
      );
    } catch (error) {
      onSelesai(pesanError(error));
    } finally {
      setSibuk(false);
    }
  }

  return (
    <form onSubmit={kirim} className="mt-6 space-y-3 border-t-2 border-dashed border-[#d9cfb8] pt-5">
      <h3 className="text-base font-black text-ink">Tambah daftar siswa</h3>
      <label className="block text-xs font-black text-ink">
        Kelas
        <select
          className={fieldClass}
          value={kelasId}
          onChange={(event) => setKelasId(event.target.value)}
        >
          {daftar.map((kelas) => (
            <option key={kelas.id} value={kelas.id}>
              {kelas.nama}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-black text-ink">
        Nama siswa (satu nama per baris)
        <textarea
          className={`${fieldClass} min-h-40`}
          value={teks}
          onChange={(event) => setTeks(event.target.value)}
          placeholder={"Contoh:\nRina Amelia\nAhmad Fauzi"}
        />
      </label>
      <Button type="submit" size="sm" disabled={sibuk || daftar.length === 0}>
        Tambahkan
      </Button>
    </form>
  );
}

function PanelGuru({
  email,
  onKeluar,
}: {
  email: string;
  onKeluar: () => void | Promise<void>;
}) {
  const [daftar, setDaftar] = useState<KelasGuru[]>([]);
  const [tab, setTab] = useState<TabGuru>("progres");
  const [kelasTerpilih, setKelasTerpilih] = useState("semua");
  const [namaBaru, setNamaBaru] = useState("");
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);

  useEffect(() => {
    daftarKelasSaya()
      .then(setDaftar)
      .catch((error: unknown) => setPesan(pesanError(error)));
  }, []);

  async function buat(event: FormEvent) {
    event.preventDefault();
    const nama = namaBaru.trim();
    if (!nama) return;
    setSibuk(true);
    try {
      const kelas = await buatKelas(nama);
      setDaftar((sebelumnya) => [...sebelumnya, kelas]);
      setNamaBaru("");
      setPesan(`Kelas "${kelas.nama}" dibuat. Bagikan kode ${kelas.kode} kepada siswa.`);
    } catch (error) {
      setPesan(pesanError(error));
    } finally {
      setSibuk(false);
    }
  }

  const kelasTampil =
    kelasTerpilih === "semua" ? daftar : daftar.filter((kelas) => kelas.id === kelasTerpilih);

  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-ink">Kelas saya</h2>
            <p className="truncate text-sm text-muted">{namaPenggunaGuru(email)}</p>
          </div>
          <Button variant="danger" size="sm" onClick={() => void onKeluar()}>
            Keluar
          </Button>
        </div>

        <div
          role="group"
          aria-label="Menu guru"
          className="mt-4 grid grid-cols-2 gap-2 rounded-full border-2 border-[#2f2a24] bg-[#d7f0ea] p-1"
        >
          <PilihanMenu
            aktif={tab === "buat"}
            onClick={() => setTab("buat")}
            label="Buat kelas"
          />
          <PilihanMenu
            aktif={tab === "progres"}
            onClick={() => setTab("progres")}
            label="Perkembangan siswa"
          />
        </div>
      </Card>

      {tab === "buat" ? (
        <Card className="p-5 sm:p-6">
          <ul className="space-y-2">
            {daftar.map((kelas) => (
              <li
                key={kelas.id}
                className="flex items-center justify-between gap-3 rounded-xl border-2 border-line bg-white px-4 py-3"
              >
                <span className="font-bold text-ink">{kelas.nama}</span>
                <span className="font-mono text-lg font-black tracking-widest text-brand-dark">
                  {kelas.kode}
                </span>
              </li>
            ))}
          </ul>

          <form onSubmit={buat} className="mt-5 flex flex-wrap items-end gap-2">
            <label className="min-w-0 flex-1 text-xs font-black text-ink">
              Nama kelas
              <input
                className={fieldClass}
                value={namaBaru}
                onChange={(event) => setNamaBaru(event.target.value)}
                maxLength={60}
                placeholder="Contoh: VII A"
              />
            </label>
            <Button type="submit" size="sm" disabled={sibuk}>
              Simpan
            </Button>
          </form>

          {pesan ? (
            <div className="mt-4">
              <Feedback tone="info" title={pesan} />
            </div>
          ) : null}
          <FormImporSiswa daftar={daftar} onSelesai={(pesanBaru) => setPesan(pesanBaru)} />
        </Card>
      ) : (
        <>
          {daftar.length > 1 ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-black text-ink">Tampilkan kelas</span>
              <div className="relative min-w-[11rem]">
                <select
                  aria-label="Tampilkan kelas"
                  className="h-11 w-full appearance-none rounded-full border-2 border-[#2f2a24] bg-white pr-10 pl-4 text-sm font-black text-ink shadow-[0_3px_0_#2f2a24] focus:ring-4 focus:ring-[#0f766e]/20 focus:outline-none"
                  value={kelasTerpilih}
                  onChange={(event) => setKelasTerpilih(event.target.value)}
                >
                  <option value="semua">Semua kelas</option>
                  {daftar.map((kelas) => (
                    <option key={kelas.id} value={kelas.id}>
                      {kelas.nama}
                    </option>
                  ))}
                </select>
                <span
                  className="pointer-events-none absolute inset-y-0 right-3.5 grid place-items-center text-[#0f766e]"
                  aria-hidden="true"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </div>
            </div>
          ) : null}

          {daftar.length === 0 ? (
            <Card className="p-5 sm:p-6">
              <p className="text-sm font-semibold text-muted">
                Belum ada kelas. Buat kelas dulu di menu Buat kelas.
              </p>
            </Card>
          ) : null}

          {kelasTampil.map((kelas) => (
            <KartuProgresKelas
              key={kelas.id}
              kelas={kelas}
              tampilNama={daftar.length > 1}
            />
          ))}
        </>
      )}
    </div>
  );
}
