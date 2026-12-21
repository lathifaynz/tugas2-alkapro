import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, MapPin, Newspaper } from "lucide-react";
import {
  getAgendaList,
  getBeritaList,
  getLayananList,
  getProfil,
} from "../lib/api";
import { formatTanggal, formatTanggalWaktu } from "../lib/format";
import { usePageMeta } from "../hooks/usePageMeta";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";

export default function HomePage() {
  const [data, setData] = useState({
    profil: null,
    layanan: [],
    berita: [],
    agenda: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageMeta(
    "Beranda",
    data.profil?.tagline ||
      "Website profil, layanan/program, berita, dan agenda SMP Muhammadiyah Al-Kautsar Program Khusus."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [profil, layanan, beritaRes, agenda] = await Promise.all([
        getProfil(),
        getLayananList(),
        getBeritaList({ page: 1 }),
        getAgendaList("akan-datang"),
      ]);
      setData({
        profil,
        layanan: Array.isArray(layanan) ? layanan.slice(0, 3) : [],
        berita: Array.isArray(beritaRes?.results)
          ? beritaRes.results.slice(0, 3)
          : [],
        agenda: Array.isArray(agenda) ? agenda.slice(0, 3) : [],
      });
    } catch (err) {
      setError(err.message || "Gagal memuat data beranda.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <LoadingState label="Memuat beranda sekolah..." />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  const { profil, layanan, berita, agenda } = data;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-emerald-950 text-white">
        {profil?.gambar_utama && (
          <img
            src={profil.gambar_utama}
            alt={profil.nama}
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
        )}
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <span className="inline-flex items-center rounded-full border border-amber-400/40 bg-amber-400/15 px-3.5 py-1 text-xs font-semibold tracking-wide text-amber-300">
            {profil?.jenis} · {profil?.organisasi_induk}
          </span>
          <h1 className="mt-5 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {profil?.nama}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-emerald-100 sm:text-lg">
            {profil?.tagline}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/profil"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-emerald-950 transition hover:bg-amber-400"
            >
              Kenali Sekolah
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/kontak"
              className="inline-flex items-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              Hubungi Kami
            </Link>
          </div>
        </div>
      </section>

      {/* Tiga Angka Penting */}
      <section className="mx-auto -mt-8 max-w-6xl px-4 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {(profil?.angka_penting || []).map((item, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                {item.label}
              </p>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {item.nilai}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Layanan / Program */}
      <section className="mx-auto mt-16 max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Program Unggulan
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Layanan &amp; Program Sekolah
            </h2>
          </div>
          <Link
            to="/layanan"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 hover:text-emerald-950"
          >
            Semua Layanan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {layanan.length === 0 ? (
          <div className="mt-6">
            <EmptyState title="Belum ada layanan atau program yang ditampilkan." />
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {layanan.map((item) => (
              <Link
                key={item.id}
                to={`/layanan/${item.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                {item.gambar && (
                  <img
                    src={item.gambar}
                    alt={item.nama}
                    className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-800">
                    {item.nama}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {item.ringkasan}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-800">
                    Selengkapnya <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3 Berita Terbaru */}
      <section className="mx-auto mt-16 max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Kabar Terkini
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Berita Terbaru
            </h2>
          </div>
          <Link
            to="/berita"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 hover:text-emerald-950"
          >
            Semua Berita
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {berita.length === 0 ? (
          <div className="mt-6">
            <EmptyState title="Belum ada berita yang diterbitkan." />
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {berita.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <Link to={`/berita/${item.slug}`} className="block overflow-hidden">
                  {item.gambar_sampul ? (
                    <img
                      src={item.gambar_sampul}
                      alt={item.judul}
                      className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-44 items-center justify-center bg-emerald-50 text-emerald-700">
                      <Newspaper className="h-10 w-10" />
                    </div>
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <time className="text-xs font-semibold text-emerald-700">
                    {formatTanggal(item.tanggal_terbit)}
                  </time>
                  <h3 className="mt-1.5 text-lg font-bold leading-snug text-slate-900 group-hover:text-emerald-800">
                    <Link to={`/berita/${item.slug}`}>{item.judul}</Link>
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">
                    {item.ringkasan}
                  </p>
                  <Link
                    to={`/berita/${item.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-800"
                  >
                    Baca berita <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 3 Agenda Mendatang */}
      <section className="mx-auto mt-16 max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Jadwal Kegiatan
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Agenda Mendatang
            </h2>
          </div>
          <Link
            to="/agenda"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 hover:text-emerald-950"
          >
            Semua Agenda
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {agenda.length === 0 ? (
          <div className="mt-6">
            <EmptyState title="Belum ada agenda mendatang terjadwal." />
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {agenda.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatTanggalWaktu(item.waktu_mulai)}
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">
                  {item.nama_kegiatan}
                </h3>
                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  {item.tempat}
                </p>
                {item.keterangan && (
                  <p className="mt-2.5 text-sm text-slate-600">{item.keterangan}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
