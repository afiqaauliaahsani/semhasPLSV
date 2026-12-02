import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Icon } from "../ui/Icon";
import { handleSectionLink } from "../../lib/scroll";

function navClass({ isActive }: { isActive: boolean }) {
  return `rounded-lg px-3 py-2 text-sm font-bold transition-colors ${
    isActive ? "bg-brand-soft text-brand-dark" : "text-muted hover:bg-slate-100 hover:text-ink"
  }`;
}

function bottomNavClass({ isActive }: { isActive: boolean }) {
  return `flex min-h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
    isActive ? "text-brand" : "text-muted hover:text-ink"
  }`;
}

function backTarget(pathname: string): string | null {
  if (pathname === "/") return null;
  if (pathname === "/topik") return "/";
  if (pathname === "/petunjuk") return "/";
  if (pathname === "/latihan") return "/topik";
  const match = pathname.match(/^\/topik\/([^/]+)\/(materi|kuis)$/);
  if (match) {
    const [, topicId, page] = match;
    return page === "kuis" ? `/topik/${topicId}/materi` : "/topik";
  }
  return "/";
}

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const backTo = backTarget(location.pathname);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  return (
    <div className="min-h-dvh">
      <a
        href="#konten"
        className="skip-link"
        onClick={(event) => handleSectionLink(event, "konten", { smooth: false })}
      >
        Lewati ke konten
      </a>

      <header className="sticky top-0 z-30 border-b border-line/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-2 px-4">
          {backTo ? (
            <button
              type="button"
              onClick={() => navigate(backTo)}
              className="btn btn-ghost min-h-11 min-w-11 px-2"
              aria-label="Kembali"
            >
              <Icon name="arrow-left" size={21} />
            </button>
          ) : null}
          <Link to="/" className="flex min-w-0 items-center gap-2.5 rounded-lg py-1 pr-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-white">
              <Icon name="scale" size={20} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-extrabold leading-tight tracking-tight text-ink">
                Persamaan Linear Satu Variabel
              </span>
              <span className="block truncate text-[11px] font-semibold leading-tight text-muted">
                Media Belajar Kelas VII
              </span>
            </span>
          </Link>

          <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
            <NavLink to="/" end className={navClass}>
              Beranda
            </NavLink>
            <NavLink to="/topik" className={navClass}>
              Daftar Topik
            </NavLink>
            <NavLink to="/latihan" className={navClass}>
              Latihan
            </NavLink>
          </nav>

          <Link
            to="/petunjuk"
            className="btn btn-ghost ml-auto min-h-11 min-w-11 px-2"
            aria-label="Petunjuk penggunaan"
          >
            <Icon name="help" size={21} />
          </Link>
        </div>
      </header>

      <main id="konten" className="mx-auto w-full max-w-5xl px-4 pt-5 pb-28 sm:pt-7 md:pb-12">
        <Outlet />
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
        aria-label="Navigasi bawah"
      >
        <div className="mx-auto grid max-w-md grid-cols-3">
          <NavLink to="/" end className={bottomNavClass}>
            <Icon name="home" size={20} />
            Beranda
          </NavLink>
          <NavLink to="/topik" className={bottomNavClass}>
            <Icon name="book" size={20} />
            Topik
          </NavLink>
          <NavLink to="/latihan" className={bottomNavClass}>
            <Icon name="practice" size={20} />
            Latihan
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
