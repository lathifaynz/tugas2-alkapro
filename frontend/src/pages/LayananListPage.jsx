import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import { getLayananList } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";

export default function LayananListPage() {
  const [layanan, setLayanan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageMeta(
    "Layanan & Program",
    "Daftar layanan dan program unggulan SMP Muhammadiyah Al-Kautsar Program Khusus."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getLayananList();
      setLayanan(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Gagal memuat daftar layanan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
          Layanan &amp; Program
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Program Unggulan &amp; Layanan Sekolah
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Berbagai program akademik, pembinaan karakter Islami, serta layanan pendidikan
          yang tersedia di sekolah.
        </p>
      </div>

      {loading && <LoadingState label="Memuat daftar layanan..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadData} />}
      {!loading && !error && layanan.length === 0 && (
        <div className="mt-8">
          <EmptyState title="Belum ada layanan atau program yang tersedia." />
        </div>
      )}

      {!loading && !error && layanan.length > 0 && (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {layanan.map((item) => (
            <Link
              key={item.id}
              to={`/layanan/${item.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
            >
              {item.gambar ? (
                <img
                  src={item.gambar}
                  alt={item.nama}
                  className="h-48 w-full object-cover transition duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-48 items-center justify-center bg-emerald-50 text-emerald-700">
                  <BookOpen className="h-10 w-10" />
                </div>
              )}
              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-lg font-bold text-slate-900 group-hover:text-emerald-800">
                  {item.nama}
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {item.ringkasan}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800">
                  Lihat detail <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
