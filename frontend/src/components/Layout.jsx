import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ChevronDown,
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
import { formatJamLayanan } from "../lib/format";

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

const PROFIL_SUBMENU = [
  { to: "/profil#tentang", label: "Tentang Kami" },
  { to: "/profil#sejarah", label: "Sejarah" },
  { to: "/profil#visi-misi", label: "Visi & Misi" },
  { to: "/profil#struktur", label: "Struktur Pimpinan" },
  { to: "/profil#guru", label: "Guru" },
  { to: "/profil#staff", label: "Staff Sekolah" },
];

const PROGRAM_SUBMENU = [
  { to: "/layanan/program-khusus-kelas-tahfidz", label: "Program Khusus Kelas Tahfidz" },
  { to: "/layanan/program-khusus-kelas-ict", label: "Program Khusus Kelas ICT" },
  { to: "/layanan/ekstrakurikuler", label: "Ekstrakurikuler" },
  { to: "/layanan#ortom", label: "Ortom (Tapak Suci, IPM, HW)" },
];

const GMAPS_EMBED_URL =
  "https://maps.google.com/maps?q=SMP%20Muhammadiyah%20Al-Kautsar%20PK%20Kartasura&t=&z=16&ie=UTF8&iwloc=&output=embed";
const GMAPS_LINK_URL =
  "https://www.google.com/maps/search/?api=1&query=SMP+Muhammadiyah+Al-Kautsar+PK+Kartasura";

function SocialIcon({ nama = "", url = "" }) {
  const key = `${nama} ${url}`.toLowerCase();
  if (key.includes("instagram")) {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm8.9 1.45a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z" />
      </svg>
    );
  }
  if (key.includes("youtube") || key.includes("youtu.be")) {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.56A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.56 9.38.56 9.38.56s7.5 0 9.38-.56a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.9 12l-6.3 3.6Z" />
      </svg>
    );
  }
  if (key.includes("tiktok")) {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2.88-2.88c.26 0 .51.04.75.1V9.36a6.34 6.34 0 0 0-.75-.05A6.34 6.34 0 1 0 15.82 15.6V8.7a8.16 8.16 0 0 0 4.77 1.52V6.79c-.34 0-.67-.04-1-.1Z" />
      </svg>
    );
  }
  return <ExternalLink className="h-4 w-4" />;
}

function DesktopDropdown({ label, to, activePrefix, items }) {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef(null);

  const isActive = location.pathname.startsWith(activePrefix);

  const handleEnter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const handleLeave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  return (
    <div
      className="relative"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <div className="flex items-center gap-1">
        <Link
          to={to}
          onClick={() => setOpen(false)}
          className={`relative inline-flex items-center gap-1 py-2 text-[15px] font-semibold transition-colors after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2.5px] after:origin-left after:rounded-full after:bg-gradient-to-r after:from-[#007d50] after:to-[#0ca678] after:transition-transform after:duration-200 ${
            isActive
              ? "text-slate-950 after:scale-x-100"
              : "text-slate-700 hover:text-brand after:scale-x-0 hover:after:scale-x-100"
          }`}
        >
          {label}
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${
              open ? "rotate-180 text-brand" : "text-slate-500"
            }`}
          />
        </Link>
      </div>

      {open && (
        <div className="animate-drawer glass-panel absolute top-full left-0 z-50 mt-2.5 w-64 rounded-2xl p-2">
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-150 hover:translate-x-1 hover:bg-brand-soft/90 hover:text-brand-dark"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const location = useLocation();
  const isHome = location.pathname === "/";

  const [profil, setProfil] = useState(null);
  const [tautan, setTautan] = useState([]);
  const [siteLoading, setSiteLoading] = useState(true);
  const [siteError, setSiteError] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileDropdown, setMobileDropdown] = useState("");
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
    setMobileOpen(false);
    setMobileDropdown("");
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [location.pathname, location.hash]);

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
      ? "fixed top-0 inset-x-0 z-40 border-b border-emerald-900/[0.08] bg-white/80 shadow-[0_8px_28px_-12px_rgba(0,92,59,0.14)] backdrop-blur-xl transition-all duration-300"
      : isHome
        ? "fixed top-0 inset-x-0 z-40 border-b border-transparent bg-white/55 backdrop-blur-md transition-all duration-300"
        : "fixed top-0 inset-x-0 z-40 border-b border-white/60 bg-white/70 backdrop-blur-md transition-all duration-300";

  const navLinkClass = ({ isActive }) =>
    `relative py-2 text-[15px] font-semibold transition-colors after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2.5px] after:origin-left after:rounded-full after:bg-gradient-to-r after:from-[#007d50] after:to-[#0ca678] after:transition-transform after:duration-200 ${
      isActive
        ? "text-slate-950 after:scale-x-100"
        : "text-slate-700 hover:text-brand after:scale-x-0 hover:after:scale-x-100"
    }`;

  return (
    <SiteContext.Provider
      value={{ profil, tautan, siteLoading, siteError, reloadSite: loadSite }}
    >
      <div className="flex min-h-screen flex-col bg-[#f8fbfa]">
        {/* Header Editorial Bersih */}
        <header className={headerClass}>
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5">
            {/* Brand Logo + Stacked Uppercase School Name */}
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex min-w-0 items-center gap-2.5 sm:gap-3.5"
            >
              <img
                src="/logo-alkautsar.png"
                alt="Logo SMP Muhammadiyah Al-Kautsar PK"
                className="h-10 w-auto shrink-0 object-contain sm:h-12 lg:h-13"
              />
              <div className="font-display min-w-0 leading-[1.12] tracking-tight text-brand">
                <span className="block truncate text-[12px] font-extrabold uppercase sm:text-[14px] lg:text-[15px]">
                  SMP Muhammadiyah
                </span>
                <span className="block truncate text-[13px] font-extrabold uppercase sm:text-[15px] lg:text-[16px]">
                  Al-Kautsar PK
                </span>
                <span className="block truncate text-[10px] font-semibold tracking-wide text-slate-600 sm:text-[11px]">
                  {profil?.tagline || "Digital School"}
                </span>
              </div>
            </Link>

            {/* Desktop Nav dengan Dropdown Profil & Program */}
            <nav
              className="hidden items-center gap-7 lg:flex"
              aria-label="Navigasi utama"
            >
              <NavLink to="/" end className={navLinkClass}>
                Beranda
              </NavLink>

              <DesktopDropdown
                label="Profil"
                to="/profil"
                activePrefix="/profil"
                items={PROFIL_SUBMENU}
              />

              <DesktopDropdown
                label="Program"
                to="/layanan"
                activePrefix="/layanan"
                items={PROGRAM_SUBMENU}
              />

              <NavLink to="/berita" className={navLinkClass}>
                Berita
              </NavLink>

              <NavLink to="/agenda" className={navLinkClass}>
                Agenda
              </NavLink>

              <NavLink to="/kontak" className={navLinkClass}>
                Kontak
              </NavLink>

              <Link
                to={loggedIn ? "/kelola" : "/masuk"}
                className="btn-brand-gradient ml-2 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white"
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

          {/* Mobile Drawer dengan Accordion Profil & Program */}
          {mobileOpen && (
            <nav
              className="animate-drawer max-h-[82vh] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 shadow-xl lg:hidden"
              aria-label="Navigasi seluler"
            >
              <div className="flex flex-col gap-1">
                <NavLink
                  to="/"
                  end
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-base font-semibold ${
                      isActive
                        ? "bg-brand-soft text-brand-dark"
                        : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  Beranda
                </NavLink>

                {/* Mobile Profil Accordion */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setMobileDropdown((cur) => (cur === "profil" ? "" : "profil"))
                    }
                    className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-base font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <span>Profil</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        mobileDropdown === "profil" ? "rotate-180 text-brand" : ""
                      }`}
                    />
                  </button>
                  {mobileDropdown === "profil" && (
                    <div className="mt-1 ml-4 flex flex-col gap-1 border-l-2 border-brand/25 pl-3">
                      {PROFIL_SUBMENU.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-brand-soft hover:text-brand-dark"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Mobile Program Accordion */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setMobileDropdown((cur) => (cur === "program" ? "" : "program"))
                    }
                    className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-base font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <span>Program</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        mobileDropdown === "program" ? "rotate-180 text-brand" : ""
                      }`}
                    />
                  </button>
                  {mobileDropdown === "program" && (
                    <div className="mt-1 ml-4 flex flex-col gap-1 border-l-2 border-brand/25 pl-3">
                      {PROGRAM_SUBMENU.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-brand-soft hover:text-brand-dark"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <NavLink
                  to="/berita"
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-base font-semibold ${
                      isActive
                        ? "bg-brand-soft text-brand-dark"
                        : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  Berita
                </NavLink>

                <NavLink
                  to="/agenda"
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-base font-semibold ${
                      isActive
                        ? "bg-brand-soft text-brand-dark"
                        : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  Agenda
                </NavLink>

                <NavLink
                  to="/kontak"
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-base font-semibold ${
                      isActive
                        ? "bg-brand-soft text-brand-dark"
                        : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  Kontak
                </NavLink>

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
        <main key={location.pathname} className="animate-page-enter flex-1">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="surface-gradient-dark relative mt-20 overflow-hidden border-t border-emerald-400/20 text-emerald-100">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#0ca678]/20 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-14 md:grid-cols-2 lg:grid-cols-12">
            {/* Kolom 1: Identitas & Media Sosial */}
            <div className="lg:col-span-4">
              <img
                src="/logo-alkautsar-full.png"
                alt={`Logo ${namaLengkap}`}
                className="h-14 w-auto object-contain"
              />
              <p className="mt-4 text-[15px] leading-relaxed text-emerald-100/85">
                {profil?.tagline || "Digital School"} —{" "}
                {profil?.visi || "Mewujudkan Generasi Islami Berprestasi dan Berkemajuan."}
              </p>

              <div className="mt-6">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-emerald-300">
                  Media Sosial
                </h3>
                {tautan.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {tautan.map((item) => (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:border-brand hover:bg-brand"
                      >
                        <SocialIcon nama={item.nama} url={item.url} />
                        <span>{item.nama}</span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-emerald-300/80">
                    Tautan media sosial belum tersedia.
                  </p>
                )}
              </div>
            </div>

            {/* Kolom 2: Alamat & Kontak Resmi */}
            <div className="lg:col-span-4">
              <h3 className="text-base font-bold uppercase tracking-wider text-emerald-300">
                Kontak
              </h3>
              <ul className="mt-5 space-y-4 text-[15px] text-emerald-100/90">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-brand" />
                  <span>{profil?.alamat || "Alamat sedang diperbarui"}</span>
                </li>
                {profil?.telepon && (
                  <li className="flex items-start gap-3">
                    <Phone className="mt-1 h-5 w-5 shrink-0 text-brand" />
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-emerald-300/90">
                        Hotline Admin
                      </span>
                      {/\d{6,}/.test(profil.telepon) ? (
                        <a
                          href={`https://wa.me/${profil.telepon.replace(/\D/g, "").replace(/^0/, "62")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-white hover:text-emerald-300"
                        >
                          {profil.telepon}
                        </a>
                      ) : (
                        <span className="font-semibold text-white">
                          {profil.telepon}
                        </span>
                      )}
                    </div>
                  </li>
                )}
                {profil?.email && (
                  <li className="flex items-start gap-3">
                    <Mail className="mt-1 h-5 w-5 shrink-0 text-brand" />
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-emerald-300/90">
                        Email
                      </span>
                      <a
                        href={`mailto:${profil.email}`}
                        className="hover:text-emerald-300"
                      >
                        {profil.email}
                      </a>
                    </div>
                  </li>
                )}
                {profil?.jam_layanan && (
                  <li className="flex items-start gap-3">
                    <Clock className="mt-1 h-5 w-5 shrink-0 text-brand" />
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-emerald-300/90">
                        Jam Layanan
                      </span>
                      <span className="mt-0.5 block whitespace-pre-line leading-relaxed">
                        {formatJamLayanan(profil.jam_layanan)}
                      </span>
                    </div>
                  </li>
                )}
              </ul>
            </div>

            {/* Kolom 3: Lokasi Google Maps */}
            <div className="lg:col-span-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold uppercase tracking-wider text-emerald-300">
                  Lokasi Sekolah
                </h3>
                <a
                  href={GMAPS_LINK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 hover:text-white"
                >
                  Buka Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="mt-4 overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-lg">
                <iframe
                  title="Lokasi SMP Muhammadiyah Al-Kautsar PK Kartasura"
                  src={GMAPS_EMBED_URL}
                  className="h-52 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>

          {/* Disclaimer Tugas & Atribusi Wajib */}
          <div className="border-t border-white/10 bg-slate-950/60">
            <div className="mx-auto max-w-7xl space-y-2 px-4 py-6 text-sm leading-relaxed text-emerald-200/85 sm:px-6">
              <p className="font-semibold text-emerald-300">
                Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework
                (TIF1336), bukan website resmi {namaLengkap}.
              </p>
              <p className="text-xs text-emerald-200/75 sm:text-sm">
                Logo sekolah dan dokumentasi foto digunakan atas izin pihak {namaLengkap} serta
                sumber publik yang tercatat pada repositori proyek.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </SiteContext.Provider>
  );
}
