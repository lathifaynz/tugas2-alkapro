import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar } from "lucide-react";
import { ApiError, getBeritaDetail, getBeritaList } from "../lib/api";
import { formatTanggal } from "../lib/format";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StateViews";
import NotFoundPage from "./NotFoundPage";

export default function BeritaDetailPage() {
  const { slug } = useParams();
  const [berita, setBerita] = useState(null);
  const [lainnya, setLainnya] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageMeta(
    berita ? berita.judul : "Detail Berita",
    berita?.ringkasan || "Detail berita SMP Muhammadiyah Al-Kautsar Program Khusus."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const [detail, listRes] = await Promise.all([
        getBeritaDetail(slug),
        getBeritaList({ page: 1 }).catch(() => ({ results: [] })),
      ]);
      setBerita(detail);
      const others = (listRes?.results || [])
        .filter((item) => item.slug !== slug)
        .slice(0, 3);
      setLainnya(others);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(err.message || "Gagal memuat detail berita.");
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <LoadingState label="Memuat berita..." />;
  if (notFound) {
    return (
      <NotFoundPage
        title="Berita Tidak Ditemukan"
        message="Berita yang Anda cari tidak tersedia atau belum diterbitkan."
      />
    );
  }
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Link
        to="/berita"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Daftar Berita
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-3">
        {/* Konten Utama */}
        <article className="lg:col-span-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Calendar className="h-3.5 w-3.5" />
            {formatTanggal(berita.tanggal_terbit)}
          </div>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            {berita.judul}
          </h1>
          <p className="mt-4 text-base font-medium leading-relaxed text-slate-600">
            {berita.ringkasan}
          </p>

          {berita.gambar_sampul && (
            <img
              src={berita.gambar_sampul}
              alt={berita.judul}
              className="mt-6 max-h-[460px] w-full rounded-2xl object-cover shadow-sm"
            />
          )}

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="whitespace-pre-line text-base leading-relaxed text-slate-700">
              {berita.isi}
            </div>
          </div>
        </article>

        {/* Berita Lainnya */}
        <aside>
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-emerald-900">
              Berita Lainnya
            </h2>
            {lainnya.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Belum ada berita lainnya.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {lainnya.map((item) => (
                  <li key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                    <Link to={`/berita/${item.slug}`} className="group block">
                      <time className="text-xs font-medium text-emerald-700">
                        {formatTanggal(item.tanggal_terbit)}
                      </time>
                      <h3 className="mt-1 text-sm font-bold leading-snug text-slate-800 group-hover:text-emerald-800">
                        {item.judul}
                      </h3>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
