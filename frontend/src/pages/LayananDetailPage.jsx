import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ApiError, getLayananDetail } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import PageHeader from "../components/PageHeader";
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

  if (loading) return <div className="pt-28"><LoadingState label="Memuat detail layanan..." /></div>;
  if (notFound) {
    return (
      <NotFoundPage
        title="Layanan Tidak Ditemukan"
        message="Program atau layanan dengan alamat tersebut tidak ditemukan."
      />
    );
  }
  if (error) return <div className="pt-28"><ErrorState message={error} onRetry={loadData} /></div>;

  return (
    <div>
      <PageHeader
        eyebrow="Program & Layanan"
        title={layanan.nama}
        description={layanan.ringkasan}
      />

      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Link
          to="/layanan"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-emerald-800 shadow-2xs transition hover:bg-emerald-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Layanan
        </Link>

        {layanan.gambar && (
          <img
            src={layanan.gambar}
            alt={layanan.nama}
            className="mt-8 max-h-[480px] w-full rounded-3xl object-cover shadow-lg"
          />
        )}

        <div className="card-elevated mt-8 rounded-3xl p-7 sm:p-10">
          <h2 className="text-2xl font-extrabold text-emerald-950">
            Deskripsi Program
          </h2>
          <div className="mt-5 whitespace-pre-line text-base leading-8 text-slate-700">
            {layanan.deskripsi}
          </div>
        </div>
      </article>
    </div>
  );
}
