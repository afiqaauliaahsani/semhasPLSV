import { useEffect, useState } from "react";
import { ContextPicker } from "../components/practice/ContextPicker";
import { PracticeFinish } from "../components/practice/PracticeFinish";
import { PracticeHistory } from "../components/practice/PracticeHistory";
import {
  PracticeSession,
  type RingkasanLatihan,
} from "../components/practice/PracticeSession";
import { Button, LinkButton } from "../components/ui/Button";
import { Icon } from "../components/ui/Icon";
import { Modal } from "../components/ui/Modal";
import { templates } from "../content";
import type { KonteksId, SoalLatihan } from "../content/types";
import { usePracticeHistory } from "../hooks/usePracticeHistory";
import { useProgress } from "../hooks/useProgress";
import { formatNilai, formatRupiah } from "../lib/format";
import { generateSoal } from "../lib/generator";
import { createRng } from "../lib/rng";
import { scrollToSection } from "../lib/scroll";

function buatSoalBaru(
  konteks: KonteksId,
  sebelumnya: SoalLatihan | null,
): SoalLatihan {
  return generateSoal({
    konteks,
    templates,
    rng: createRng(),
    excludeIds: sebelumnya ? [sebelumnya.templateId] : [],
    excludeToken: sebelumnya?.token,
  });
}

function nilaiRiwayat(soal: SoalLatihan): string {
  return soal.formatAngka === "rupiah"
    ? formatRupiah(soal.x)
    : `${formatNilai(soal.x, "angka")} ${soal.satuan}`.trim();
}

export function PracticePage() {
  const { allComplete } = useProgress();
  const { riwayat, tambahRiwayat, hapusRiwayat } = usePracticeHistory();
  const [showNotice, setShowNotice] = useState(() => !allComplete);

  const [konteks, setKonteks] = useState<KonteksId | null>(null);
  const [soal, setSoal] = useState<SoalLatihan | null>(null);
  const [soalKe, setSoalKe] = useState(0);
  const [ringkasan, setRingkasan] = useState<RingkasanLatihan | null>(null);
  const [errorSoal, setErrorSoal] = useState("");
  const [sorotRiwayat, setSorotRiwayat] = useState(false);

  useEffect(() => {
    if (!konteks && sorotRiwayat) {
      scrollToSection("riwayat-latihan");
      setSorotRiwayat(false);
    }
  }, [konteks, sorotRiwayat]);

  function mulaiKonteks(id: KonteksId) {
    try {
      const baru = buatSoalBaru(id, null);
      setKonteks(id);
      setSoal(baru);
      setSoalKe(1);
      setRingkasan(null);
      setErrorSoal("");
    } catch (error) {
      setErrorSoal(
        error instanceof Error
          ? error.message
          : "Soal belum bisa dibuat. Coba lagi, ya.",
      );
    }
  }

  function gantiKonteks() {
    setKonteks(null);
    setSoal(null);
    setSoalKe(0);
    setRingkasan(null);
    setErrorSoal("");
  }

  function soalBaru() {
    if (!konteks) return;
    try {
      const baru = buatSoalBaru(konteks, soal);
      setSoal(baru);
      setSoalKe((nilai) => nilai + 1);
      setRingkasan(null);
      setErrorSoal("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setErrorSoal(
        error instanceof Error
          ? error.message
          : "Soal baru belum bisa dibuat. Coba lagi, ya.",
      );
    }
  }

  function selesaikan(ringkasanBaru: RingkasanLatihan) {
    if (!soal || !konteks) return;

    tambahRiwayat({
      id: soal.token,
      konteks,
      templateId: soal.templateId,
      cerita: soal.cerita,
      variabel: ringkasanBaru.variabel,
      model: ringkasanBaru.model,
      nilai: nilaiRiwayat(soal),
      kesimpulan: ringkasanBaru.kesimpulan,
    });
    setRingkasan(ringkasanBaru);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function lihatRiwayat() {
    gantiKonteks();
    setSorotRiwayat(true);
  }

  return (
    <div>
      <Modal
        open={showNotice}
        title="Selesaikan topiknya dulu"
        onClose={() => setShowNotice(false)}
        footer={
          <>
            <Button onClick={() => setShowNotice(false)}>Masuk sekarang</Button>
            <LinkButton to="/topik" variant="secondary">
              Ke Daftar Topik
            </LinkButton>
          </>
        }
      >
        <p>
          Arena ini memakai ilmu dari kelima topik. Kamu belum tuntas semua,
          jadi beberapa soal bisa bikin kamu berpikir keras.
        </p>
        <p className="mt-2">
          Tapi kamu tetap boleh masuk <span className="font-bold text-ink">sekarang</span>.
        </p>
      </Modal>

      {errorSoal ? (
        <div className="mb-4 rounded-xl border border-bad/30 bg-bad-soft p-3 text-sm text-bad">
          {errorSoal}
        </div>
      ) : null}

      {!konteks || !soal ? (
        <div>
          <ContextPicker onPick={mulaiKonteks} />
          <PracticeHistory entries={riwayat} onClear={hapusRiwayat} />
        </div>
      ) : ringkasan ? (
        <PracticeFinish
          soal={soal}
          soalKe={soalKe}
          ringkasan={ringkasan}
          jumlahRiwayat={riwayat.length}
          onNew={soalBaru}
          onExit={gantiKonteks}
          onShowHistory={lihatRiwayat}
        />
      ) : (
        <PracticeSession
          key={soal.token}
          soal={soal}
          soalKe={soalKe}
          onExit={gantiKonteks}
          onNew={soalBaru}
          onFinish={selesaikan}
        />
      )}

      {!konteks ? (
        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] font-semibold text-slate-400">
          <Icon name="shield" size={13} />
          Progres dan riwayat hanya tersimpan di perangkat ini.
        </p>
      ) : null}
    </div>
  );
}
