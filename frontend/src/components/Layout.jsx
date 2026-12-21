import { createContext, useContext, useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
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
  { to: "/layanan", label: "Layanan" },
  { to: "/berita", label: "Berita" },
  { to: "/agenda", label: "Agenda" },
  { to: "/kontak", label: "Kontak" },
];

export default function Layout() {
  const [profil, setProfil] = useState(null);
  const [tautan, setTautan] = useState([]);
  const [siteLoading, setSiteLoading] = useState(true);
  const [siteError, setSiteError] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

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

  const loggedIn = isAuthenticated();
  const namaSingkat = profil?.nama_singkat || "SMP Muh Al-Kautsar PK";
  const namaLengkap = profil?.nama || "SMP Muhammadiyah Al-Kautsar Program Khusus";

  return (
    <SiteContext.Provider
      value={{ profil, tautan, siteLoading, siteError, reloadSite: loadSite }}
    >
      <div className="flex min-h-screen flex-col">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3"
            >
              <img
                src="/logo-muhammadiyah.svg"
                alt="Logo Muhammadiyah"
                className="h-10 w-10 shrink-0 object-contain"
              />
              <div className="leading-tight">
                <span className="block text-sm font-extrabold tracking-tight text-emerald-900 sm:text-base">
                  {namaSingkat}
                </span>
                <span className="block text-xs font-medium text-slate-500">
                  {profil?.organisasi_induk || "Amal Usaha Muhammadiyah"}
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
                      isActive
                        ? "bg-emerald-50 text-emerald-800"
                        : "text-slate-600 hover:bg-slate-100 hover:text-emerald-800"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to={loggedIn ? "/kelola" : "/masuk"}
                className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-900"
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
              className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
              aria-label="Buka menu navigasi"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <nav
              className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
              aria-label="Navigasi seluler"
            >
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `rounded-lg px-3 py-2.5 text-sm font-semibold ${
                        isActive
                          ? "bg-emerald-50 text-emerald-800"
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
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  {loggedIn ? (
                    <>
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard Pengurus
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4" />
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
        <footer className="mt-16 border-t border-emerald-950/10 bg-emerald-950 text-emerald-100">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
            {/* Identitas & Kontak */}
            <div>
              <div className="flex items-center gap-3">
                <img
                  src="/logo-muhammadiyah.svg"
                  alt="Logo Muhammadiyah"
                  className="h-10 w-10 rounded-full bg-white p-1 object-contain"
                />
                <div>
                  <h2 className="text-base font-bold text-white">{namaLengkap}</h2>
                  <p className="text-xs text-emerald-300">
                    {profil?.jenis || "AUM pendidikan"}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-emerald-200/90">
                {profil?.tagline || "Unggul dalam Prestasi, Mulia dalam Akhlak"}
              </p>
            </div>

            {/* Alamat & Kontak Resmi */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
                Kontak Resmi
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-emerald-100/90">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>{profil?.alamat || "Alamat sedang diperbarui"}</span>
                </li>
                {profil?.telepon && (
                  <li className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>{profil.telepon}</span>
                  </li>
                )}
                {profil?.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>{profil.email}</span>
                  </li>
                )}
                {profil?.jam_layanan && (
                  <li className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>{profil.jam_layanan}</span>
                  </li>
                )}
              </ul>
            </div>

            {/* Tautan Terkait (dari API) */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
                Tautan Terkait
              </h3>
              {tautan.length > 0 ? (
                <ul className="mt-4 space-y-2 text-sm">
                  {tautan.map((item) => (
                    <li key={item.id}>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-emerald-100/90 transition hover:text-amber-300"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        {item.nama}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-emerald-300/80">
                  Tautan terkait belum tersedia.
                </p>
              )}
            </div>
          </div>

          {/* Disclaimer Tugas & Atribusi Logo Wajib */}
          <div className="border-t border-emerald-900 bg-emerald-950/90">
            <div className="mx-auto max-w-6xl space-y-2 px-4 py-5 text-xs leading-relaxed text-emerald-300/90 sm:px-6">
              <p className="font-medium text-amber-300/95">
                Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework
                (TIF1336), bukan website resmi {namaLengkap}.
              </p>
              <p>
                Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia
                Commons, lisensi CC BY-SA 4.0. Dokumentasi foto bersumber dari pihak sekolah
                yang tercatat pada repositori proyek.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </SiteContext.Provider>
  );
}
