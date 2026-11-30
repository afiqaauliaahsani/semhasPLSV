import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Feedback } from "../components/ui/Feedback";
import { Icon } from "../components/ui/Icon";
import { daftarGuru, jumlahGuru, layananTersedia } from "../lib/kelas";

const fieldLabelClass = "block text-sm font-black text-ink";
const fieldWrapClass =
  "mt-1.5 flex items-center gap-2.5 rounded-2xl border-2 border-[#2f2a24] bg-[#f4fbf8] px-3.5 transition focus-within:bg-white focus-within:ring-4 focus-within:ring-[#0f766e]/20";
const inputClass =
  "kelas-field-input h-12 min-w-0 flex-1 bg-transparent text-sm font-bold text-ink outline-none placeholder:text-slate-400";
const iconClass = "text-[#0f766e]";

/** Halaman khusus untuk membuat akun guru baru. Tidak ditautkan dari menu mana pun. */
export function DaftarGuruPage() {
  const tersedia = layananTersedia();
  const [username, setUsername] = useState("");
  const [kataSandi, setKataSandi] = useState("");
  const [lihatSandi, setLihatSandi] = useState(false);
  const [pesan, setPesan] = useState("");
  const [berhasil, setBerhasil] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [jumlah, setJumlah] = useState<number | null>(null);

  useEffect(() => {
    void jumlahGuru().then(setJumlah);
  }, []);

  async function kirim(event: FormEvent) {
    event.preventDefault();
    setPesan("");
    setSibuk(true);
    try {
      await daftarGuru(username, kataSandi);
      setBerhasil(true);
      void jumlahGuru().then(setJumlah);
    } catch (error) {
      setPesan(error instanceof Error ? error.message : "Akun belum bisa dibuat. Coba lagi.");
    } finally {
      setSibuk(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeader
        eyebrow="Kelas"
        title="Buat akun guru"
        description="Isi nama pengguna dan kata sandi untuk akun guru baru."
      />

      {!tersedia ? (
        <Feedback tone="info" title="Fitur kelas belum aktif di perangkat ini." />
      ) : null}

      {jumlah !== null ? (
        <p className="mb-4 text-sm font-bold text-muted">
          Sudah ada <span className="text-ink">{jumlah}</span> akun guru.
        </p>
      ) : null}

      {berhasil ? (
        <Card className="p-5 sm:p-6">
          <Feedback tone="correct" title="Akun guru sudah dibuat." />
          <p className="mt-3 text-sm text-muted">
            Kamu sudah masuk sebagai guru. Buka halaman Kelas untuk melihat kelasmu.
          </p>
          <Link to="/kelas" className="btn btn-primary mt-4">
            Buka halaman Kelas
          </Link>
        </Card>
      ) : (
        <Card className="p-5 sm:p-6">
          <form onSubmit={kirim} className="space-y-4">
            <label className={fieldLabelClass}>
              Nama pengguna
              <span className={fieldWrapClass}>
                <span className={iconClass} aria-hidden="true">
                  <Icon name="star" size={18} />
                </span>
                <input
                  type="text"
                  className={inputClass}
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Contoh: gurumtk1"
                  autoComplete="off"
                  autoCapitalize="none"
                  required
                />
              </span>
            </label>

            <label className={fieldLabelClass}>
              Kata sandi
              <span className={fieldWrapClass}>
                <span className={iconClass} aria-hidden="true">
                  <Icon name="lock" size={18} />
                </span>
                <input
                  type={lihatSandi ? "text" : "password"}
                  className={inputClass}
                  value={kataSandi}
                  onChange={(event) => setKataSandi(event.target.value)}
                  autoComplete="new-password"
                  minLength={6}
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

            <p className="text-xs text-muted">Kata sandi minimal 6 karakter.</p>

            <Button type="submit" disabled={sibuk || !tersedia}>
              Buat akun
            </Button>

            {pesan ? <Feedback tone="wrong" title={pesan} /> : null}
          </form>
        </Card>
      )}
    </div>
  );
}
