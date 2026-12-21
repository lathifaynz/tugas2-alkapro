import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  Search,
  X,
} from "lucide-react";
import { getBeritaList } from "../lib/api";
import { formatTanggal } from "../lib/format";
import { usePageMeta } from "../hooks/usePageMeta";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";

const PAGE_SIZE = 6;

export default function BeritaListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const query = searchParams.get("q") || "";

  const [inputValue, setInputValue] = useState(query);
  const [berita, setBerita] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageMeta(
    query ? `Berita: "${query}"` : "Berita",
    "Daftar berita dan kegiatan terbaru SMP Muhammadiyah Al-Kautsar Program Khusus."
  );

  useEffect(() => {
    setInputValue(query);
  }, [query]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getBeritaList({ page, search: query });
      setBerita(Array.isArray(res?.results) ? res.results : []);
      setTotalCount(Number(res?.count) || 0);
      setHasNext(Boolean(res?.next));
      setHasPrev(Boolean(res?.previous));
    } catch (err) {
      setError(err.message || "Gagal memuat daftar berita.");
    } finally {
      setLoading(false);
    }
  }, [page, query]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const updateParams = (nextPage, nextQuery) => {
    const params = {};
    if (nextPage > 1) params.page = String(nextPage);
    if (nextQuery && nextQuery.trim()) params.q = nextQuery.trim();
    setSearchParams(params);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams(1, inputValue);
  };

  const handleResetSearch = () => {
    setInputValue("");
    updateParams(1, "");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Kabar Sekolah
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Berita &amp; Kegiatan
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Menampilkan {totalCount} berita terbit
            {query ? ` untuk kata kunci "${query}"` : ""}.
          </p>
        </div>

        {/* Form Pencarian */}
        <form onSubmit={handleSearchSubmit} className="flex w-full max-w-md gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Cari judul atau isi berita..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-9 pl-10 text-sm text-slate-800 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
            />
            {inputValue && (
              <button
                type="button"
                onClick={handleResetSearch}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
          >
            Cari
          </button>
        </form>
      </div>

      {loading && <LoadingState label="Memuat daftar berita..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadData} />}

      {!loading && !error && berita.length === 0 && (
        <div className="mt-8">
          <EmptyState
            title="Berita tidak ditemukan"
            description={
              query
                ? `Tidak ada berita yang cocok dengan kata kunci "${query}".`
                : "Belum ada berita yang diterbitkan."
            }
          />
        </div>
      )}

      {!loading && !error && berita.length > 0 && (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
                      className="h-48 w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-48 items-center justify-center bg-emerald-50 text-emerald-700">
                      <Newspaper className="h-10 w-10" />
                    </div>
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <time className="text-xs font-semibold text-emerald-700">
                    {formatTanggal(item.tanggal_terbit)}
                  </time>
                  <h2 className="mt-1.5 text-lg font-bold leading-snug text-slate-900 group-hover:text-emerald-800">
                    <Link to={`/berita/${item.slug}`}>{item.judul}</Link>
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">
                    {item.ringkasan}
                  </p>
                  <Link
                    to={`/berita/${item.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-800"
                  >
                    Baca selengkapnya <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* Navigasi Halaman */}
          {totalPages > 1 && (
            <nav
              aria-label="Navigasi halaman berita"
              className="mt-10 flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                disabled={!hasPrev || page <= 1}
                onClick={() => updateParams(page - 1, query)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => updateParams(p, query)}
                  className={`h-10 w-10 rounded-xl text-sm font-bold transition ${
                    p === page
                      ? "bg-emerald-800 text-white"
                      : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                type="button"
                disabled={!hasNext || page >= totalPages}
                onClick={() => updateParams(page + 1, query)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Berikutnya
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
