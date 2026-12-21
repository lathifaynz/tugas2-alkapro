import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ApiError, getLayananDetail } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StateViews";
import NotFoundPage from "./NotFoundPage";

export default function LayananDetailPage() {
  const { slug } = useParams();
  const [layanan, setLayanan] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageMeta(
    layanan ? layanan.nama : "Detail Layanan",
    layanan?.ringkasan || "Detail layanan dan program SMP Muhammadiyah Al-Kautsar PK."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const data = await getLayananDetail(slug);
      setLayanan(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(err.message || "Gagal memuat detail layanan.");
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <LoadingState label="Memuat detail layanan..." />;
  if (notFound) {
    return (
      <NotFoundPage
        title="Layanan Tidak Ditemukan"
        message="Program atau layanan dengan alamat tersebut tidak ditemukan."
      />
    );
  }
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link
        to="/layanan"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Daftar Layanan
      </Link>

      <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        {layanan.nama}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
        {layanan.ringkasan}
      </p>

      {layanan.gambar && (
        <img
          src={layanan.gambar}
          alt={layanan.nama}
          className="mt-8 max-h-[440px] w-full rounded-2xl object-cover shadow-sm"
        />
      )}

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="text-lg font-bold text-emerald-900">Deskripsi Program</h2>
        <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
          {layanan.deskripsi}
        </div>
      </div>
    </article>
  );
}
