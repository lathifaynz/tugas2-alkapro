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
    berita?.ringkasan || "Detail berita SMP Muhammadiyah Al-Kautsar PK."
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
        .slice(0, 4);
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

  if (loading) {
    return (
      <div className="pt-24">
        <LoadingState label="Memuat berita..." />
      </div>
    );
  }
  if (notFound) {
    return (
      <NotFoundPage
        title="Berita Tidak Ditemukan"
        message="Berita yang Anda cari tidak tersedia atau belum diterbitkan."
      />
    );
  }
  if (error) {
    return (
      <div className="pt-24">
        <ErrorState message={error} onRetry={loadData} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-12 sm:px-6">
      <Link
        to="/berita"
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-emerald-800 shadow-2xs transition hover:bg-emerald-50"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Daftar Berita
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <article className="lg:col-span-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-bold text-emerald-900">
            <Calendar className="h-4 w-4" />
            {formatTanggal(berita.tanggal_terbit)}
          </div>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            {berita.judul}
          </h1>
          <p className="mt-4 text-lg font-medium leading-relaxed text-slate-600">
            {berita.ringkasan}
          </p>

          {berita.gambar_sampul && (
            <img
              src={berita.gambar_sampul}
              alt={berita.judul}
              className="mt-7 max-h-[480px] w-full rounded-3xl object-cover shadow-lg"
            />
          )}

          <div className="card-elevated mt-8 rounded-3xl p-7 sm:p-10">
            <div className="whitespace-pre-line text-base leading-8 text-slate-700 sm:text-[17px]">
              {berita.isi}
            </div>
          </div>
        </article>

        <aside>
          <div className="card-elevated sticky top-24 rounded-3xl p-7">
            <h2 className="text-lg font-extrabold text-emerald-950">
              Berita Lainnya
            </h2>
            {lainnya.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                Belum ada berita lainnya.
              </p>
            ) : (
              <ul className="mt-5 divide-y divide-slate-100">
                {lainnya.map((item) => (
                  <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                    <Link to={`/berita/${item.slug}`} className="group block">
                      <time className="text-xs font-bold text-emerald-700">
                        {formatTanggal(item.tanggal_terbit)}
                      </time>
                      <h3 className="mt-1 text-[15px] font-bold leading-snug text-slate-800 group-hover:text-emerald-800">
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
