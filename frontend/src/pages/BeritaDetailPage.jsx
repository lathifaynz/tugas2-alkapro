import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  MessageCircle,
  Share2,
} from "lucide-react";
import { ApiError, getBeritaDetail, getBeritaList } from "../lib/api";
import { formatTanggal } from "../lib/format";
import { usePageMeta } from "../hooks/usePageMeta";
import { ErrorState, LoadingState } from "../components/StateViews";
import { Reveal } from "../components/Reveal";
import NotFoundPage from "./NotFoundPage";

export default function BeritaDetailPage() {
  const { slug } = useParams();
  const [berita, setBerita] = useState(null);
  const [lainnya, setLainnya] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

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

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareText = `${berita.judul} — SMP Muhammadiyah Al-Kautsar PK`;
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`;
  const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Salin tautan berita ini:", shareUrl);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: berita.judul,
          text: berita.ringkasan,
          url: shareUrl,
        });
      } catch {
        // Pengguna membatalkan dialog share
      }
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-12 sm:px-6 sm:pt-28">
      <Link
        to="/berita"
        className="btn-glass group inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-brand-dark"
      >
        <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
        Kembali ke Daftar Berita
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <article className="min-w-0 lg:col-span-2">
          <div className="animate-hero-1 inline-flex items-center gap-2 rounded-full bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand-dark sm:text-sm">
            <Calendar className="h-4 w-4" />
            {formatTanggal(berita.tanggal_terbit)}
          </div>
          <h1 className="animate-hero-2 mt-4 text-2xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl">
            {berita.judul}
          </h1>
          <p className="animate-hero-3 mt-4 text-base font-medium leading-relaxed text-slate-600 sm:text-lg">
            {berita.ringkasan}
          </p>

          {berita.gambar_sampul && (
            <Reveal delay={60} className="mt-7">
              <div className="glass-panel overflow-hidden rounded-3xl p-2">
                <img
                  src={berita.gambar_sampul}
                  alt={berita.judul}
                  className="max-h-[480px] w-full rounded-2xl object-cover"
                />
              </div>
            </Reveal>
          )}

          <Reveal delay={100}>
            <div className="card-elevated mt-8 rounded-2xl p-6 sm:p-10">
            <div className="whitespace-pre-line text-base leading-8 text-slate-700 sm:text-[17px]">
              {berita.isi}
            </div>

            {/* Bagian Bagikan Berita */}
            <div className="mt-8 border-t border-slate-200 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
                  <Share2 className="h-4 w-4 text-brand" />
                  Bagikan Berita Ini
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={waShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-extrabold text-white shadow-2xs transition hover:brightness-95"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                  <a
                    href={fbShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1877F2] px-4 py-2 text-xs font-extrabold text-white shadow-2xs transition hover:brightness-95"
                  >
                    Facebook
                  </a>
                  <a
                    href={xShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-extrabold text-white shadow-2xs transition hover:bg-slate-800"
                  >
                    X
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 transition hover:border-brand hover:text-brand"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-brand" />
                        Tersalin!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Salin Tautan
                      </>
                    )}
                  </button>
                  {typeof navigator !== "undefined" && navigator.share && (
                    <button
                      type="button"
                      onClick={handleNativeShare}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-extrabold text-white shadow-2xs transition hover:bg-brand-dark"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      Bagikan
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
          </Reveal>
        </article>

        <aside className="min-w-0">
          <Reveal delay={140}>
            <div className="card-elevated sticky top-24 rounded-2xl p-6 sm:p-7">
              <h2 className="text-lg font-extrabold text-slate-950">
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
                      <Link
                        to={`/berita/${item.slug}`}
                        className="group block transition-transform duration-200 hover:translate-x-1"
                      >
                        <time className="text-xs font-bold text-brand">
                          {formatTanggal(item.tanggal_terbit)}
                        </time>
                        <h3 className="mt-1 text-[15px] font-bold leading-snug text-slate-800 transition-colors group-hover:text-brand">
                          {item.judul}
                        </h3>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        </aside>
      </div>
    </div>
  );
}
