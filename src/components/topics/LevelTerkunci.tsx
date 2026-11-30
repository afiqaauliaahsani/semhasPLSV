import { LinkButton } from "../ui/Button";
import { Card } from "../ui/Card";
import { Icon } from "../ui/Icon";

export function LevelTerkunci() {
  return (
    <Card className="p-6 text-center">
      <span
        className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border-2 border-[#2f2a24] bg-[#f4efe2] text-slate-500"
        aria-hidden="true"
      >
        <Icon name="lock" size={22} />
      </span>
      <h1 className="mt-3 text-xl font-extrabold text-ink">Level ini masih terkunci</h1>
      <p className="mt-1 text-sm text-muted">
        Selesaikan level sebelumnya dulu. Setelah itu, level ini terbuka
        otomatis.
      </p>
      <LinkButton to="/topik" className="mt-4">
        Kembali ke Daftar Topik
      </LinkButton>
    </Card>
  );
}
