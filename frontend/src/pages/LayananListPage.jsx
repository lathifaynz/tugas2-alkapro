import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import { getLayananList } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import PageHeader from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";

export default function LayananListPage() {
  const [layanan, setLayanan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageMeta(
    "Layanan & Program",
    "Daftar layanan dan program unggulan SMP Muhammadiyah Al-Kautsar PK."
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
    <div>
      <PageHeader
        eyebrow="Layanan & Program"
        title="Program Unggulan & Layanan Sekolah"
        description="Berbagai program akademik, pembinaan karakter Islami, pengembangan teknologi, serta layanan pendidikan."
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        {loading && <LoadingState label="Memuat daftar layanan..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadData} />}
        {!loading && !error && layanan.length === 0 && (
          <EmptyState title="Belum ada layanan atau program yang tersedia." />
        )}

        {!loading && !error && layanan.length > 0 && (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {layanan.map((item, idx) => (
              <Link
                key={item.id}
                to={`/layanan/${item.slug}`}
                className="card-elevated card-elevated-hover group flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="relative h-56 overflow-hidden bg-emerald-950">
                  {item.gambar ? (
                    <img
                      src={item.gambar}
                      alt={item.nama}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-800 to-teal-700 text-white">
                      <BookOpen className="h-12 w-12" />
                    </div>
                  )}
                  <span className="absolute top-4 left-4 rounded-xl bg-white/95 px-3 py-1 text-xs font-extrabold text-emerald-900 shadow-sm">
                    Program 0{idx + 1}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="text-xl font-bold leading-snug text-slate-900 group-hover:text-emerald-800">
                    {item.nama}
                  </h2>
                  <p className="mt-2.5 flex-1 text-[15px] leading-relaxed text-slate-600">
                    {item.ringkasan}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                    Lihat detail <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
