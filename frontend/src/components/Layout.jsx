import { createContext, useContext, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Clock,
  ExternalLink,
  LayoutDashboard,
  LogIn,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from "lucide-react";
import { getProfil, getTautan } from "../lib/api";
import { isAuthenticated } from "../lib/auth";

const SiteContext = createContext({
  profil: null,
  tautan: [],
  siteLoading: true,
  siteError: null,
  reloadSite: () => {},
});

export function useSite() {
  return useContext(SiteContext);
}

const NAV_ITEMS = [
  { to: "/", label: "Beranda", end: true },
  { to: "/profil", label: "Profil" },
  { to: "/layanan", label: "Program" },
  { to: "/berita", label: "Berita" },
  { to: "/agenda", label: "Agenda" },
  { to: "/kontak", label: "Kontak" },
];

export default function Layout() {
  const location = useLocation();
  const isHome = location.pathname === "/";

  const [profil, setProfil] = useState(null);
  const [tautan, setTautan] = useState([]);
  const [siteLoading, setSiteLoading] = useState(true);
  const [siteError, setSiteError] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const loadSite = async () => {
    setSiteLoading(true);
    setSiteError(null);
    try {
      const [profilData, tautanData] = await Promise.all([
        getProfil().catch(() => null),
        getTautan().catch(() => []),
      ]);
      setProfil(profilData);
      setTautan(Array.isArray(tautanData) ? tautanData : []);
    } catch (err) {
      setSiteError(err.message);
    } finally {
      setSiteLoading(false);
    }
  };

  useEffect(() => {
    loadSite();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const loggedIn = isAuthenticated();
  const namaLengkap = profil?.nama || "SMP Muhammadiyah Al-Kautsar PK";

  const headerClass =
    scrolled || mobileOpen
      ? "fixed top-0 inset-x-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-xl transition-all duration-200"
      : isHome
        ? "fixed top-0 inset-x-0 z-40 bg-gradient-to-b from-white/90 via-white/65 to-transparent backdrop-blur-[2px] transition-all duration-200"
        : "fixed top-0 inset-x-0 z-40 bg-gradient-to-b from-white via-white/85 to-transparent transition-all duration-200";

  return (
    <SiteContext.Provider
      value={{ profil, tautan, siteLoading, siteError, reloadSite: loadSite }}
    >
      <div className="flex min-h-screen flex-col bg-[#f8faf9]">
        {/* Header Editorial Bersih */}
        <header className={headerClass}>
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
            {/* Brand Logo + Stacked Uppercase School Name */}
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3.5"
            >
              <img
                src="/logo-alkautsar.png"
                alt="Logo SMP Muhammadiyah Al-Kautsar PK"
                className="h-12 w-auto shrink-0 object-contain sm:h-14"
              />
              <div className="font-display leading-[1.12] tracking-tight text-brand">
                <span className="block text-[13px] font-extrabold uppercase sm:text-[15px]">
                  SMP Muhammadiyah
                </span>
                <span className="block text-[14px] font-extrabold uppercase sm:text-[16px]">
                  Al-Kautsar PK
                </span>
                <span className="block text-[11px] font-bold tracking-wide text-slate-600">
                  {profil?.tagline || "Digital School"}
                </span>
              </div>
            </Link>

            {/* Desktop Nav dengan Garis Bawah Aktif */}
            <nav
              className="hidden items-center gap-7 lg:flex"
              aria-label="Navigasi utama"
            >
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `relative py-2 text-[15px] font-semibold transition ${
                      isActive
                        ? "text-slate-950 after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[3px] after:rounded-full after:bg-brand"
                        : "text-slate-800 hover:text-brand"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <Link
                to={loggedIn ? "/kelola" : "/masuk"}
                className="ml-2 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand/25 transition hover:bg-brand-dark"
              >
                {loggedIn ? (
                  <>
                    <LayoutDashboard className="h-4 w-4" />
                    Kelola
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    Masuk
                  </>
                )}
              </Link>
            </nav>

            {/* Mobile Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white/90 p-2.5 text-slate-800 shadow-2xs hover:bg-white lg:hidden"
              aria-label="Buka menu navigasi"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <nav
              className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden"
              aria-label="Navigasi seluler"
            >
              <div className="flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `rounded-xl px-4 py-3 text-base font-semibold ${
                        isActive
                          ? "bg-brand-soft text-brand-dark"
                          : "text-slate-700 hover:bg-slate-100"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                <Link
                  to={loggedIn ? "/kelola" : "/masuk"}
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-base font-bold text-white shadow-md"
                >
                  {loggedIn ? (
                    <>
                      <LayoutDashboard className="h-5 w-5" />
                      Dashboard Pengurus
                    </>
                  ) : (
                    <>
                      <LogIn className="h-5 w-5" />
                      Masuk Pengurus
                    </>
                  )}
                </Link>
              </div>
            </nav>
          )}
        </header>

        {/* Main Content */}
        <main className="flex-1">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="mt-20 border-t-4 border-brand bg-gradient-to-br from-[#023825] via-[#012c1d] to-slate-950 text-emerald-100">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
            {/* Identitas */}
            <div>
              <img
                src="/logo-alkautsar-full.png"
                alt={`Logo ${namaLengkap}`}
                className="h-14 w-auto object-contain"
              />
              <p className="mt-4 text-[15px] leading-relaxed text-emerald-100/85">
                {profil?.tagline || "Digital School"} — {profil?.visi || "Mewujudkan Generasi Islami Berprestasi dan Berkemajuan."}
              </p>
              <div className="mt-5 inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                <img
                  src="/logo-muhammadiyah.svg"
                  alt="Logo Muhammadiyah"
                  className="h-9 w-9 rounded-full bg-white p-0.5 object-contain"
                />
                <span className="text-xs font-medium leading-snug text-emerald-100">
                  Amal Usaha Persyarikatan
                  <br />
                  <strong className="text-white">Muhammadiyah</strong>
                </span>
              </div>
            </div>

            {/* Alamat & Kontak Resmi */}
            <div>
              <h3 className="text-base font-bold uppercase tracking-wider text-emerald-300">
                Kontak Resmi
              </h3>
              <ul className="mt-5 space-y-3.5 text-[15px] text-emerald-100/90">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-brand" />
                  <span>{profil?.alamat || "Alamat sedang diperbarui"}</span>
                </li>
                {profil?.telepon && (
                  <li className="flex items-center gap-3">
                    <Phone className="h-5 w-5 shrink-0 text-brand" />
                    <span>{profil.telepon}</span>
                  </li>
                )}
                {profil?.email && (
                  <li className="flex items-center gap-3">
                    <Mail className="h-5 w-5 shrink-0 text-brand" />
                    <span>{profil.email}</span>
                  </li>
                )}
                {profil?.jam_layanan && (
                  <li className="flex items-start gap-3">
                    <Clock className="mt-1 h-5 w-5 shrink-0 text-brand" />
                    <span>{profil.jam_layanan}</span>
                  </li>
                )}
              </ul>
            </div>

            {/* Tautan Terkait (dari API) */}
            <div>
              <h3 className="text-base font-bold uppercase tracking-wider text-emerald-300">
                Tautan Terkait
              </h3>
              {tautan.length > 0 ? (
                <ul className="mt-5 space-y-3 text-[15px]">
                  {tautan.map((item) => (
                    <li key={item.id}>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg text-emerald-100/90 transition hover:text-emerald-300"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0 text-brand" />
                        {item.nama}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 text-[15px] text-emerald-300/80">
                  Tautan terkait belum tersedia.
                </p>
              )}
            </div>
          </div>

          {/* Disclaimer Tugas & Atribusi Logo Wajib */}
          <div className="border-t border-white/10 bg-slate-950/60">
            <div className="mx-auto max-w-7xl space-y-2 px-4 py-6 text-sm leading-relaxed text-emerald-200/85 sm:px-6">
              <p className="font-semibold text-emerald-300">
                Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework
                (TIF1336), bukan website resmi {namaLengkap}.
              </p>
              <p className="text-xs text-emerald-200/75 sm:text-sm">
                Logo sekolah digunakan atas izin pihak {namaLengkap}. Logo Muhammadiyah:
                K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi
                CC BY-SA 4.0. Dokumentasi foto bersumber dari pihak sekolah yang tercatat
                pada repositori proyek.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </SiteContext.Provider>
  );
}
