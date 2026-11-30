import { LinkButton } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Icon } from "../components/ui/Icon";

export function NotFoundPage() {
  return (
    <Card className="p-6 text-center sm:p-10">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand-dark">
        <Icon name="scale" size={28} />
      </span>
      <p className="mt-4 text-xs font-extrabold tracking-[0.16em] text-brand uppercase">
        Halaman tidak ditemukan
      </p>
      <h1 className="mt-1 text-2xl font-extrabold text-ink">
        Sepertinya halaman ini tidak seimbang
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
        Alamat yang kamu buka tidak tersedia. Kembali ke beranda atau daftar topik
        untuk melanjutkan belajar.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <LinkButton to="/">
          <Icon name="home" size={18} />
          Ke Beranda
        </LinkButton>
        <LinkButton to="/topik" variant="secondary">
          Daftar Topik
        </LinkButton>
      </div>
    </Card>
  );
}
