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
import PageHeader from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { Reveal } from "../components/Reveal";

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
    "Daftar berita dan kegiatan terbaru SMP Muhammadiyah Al-Kautsar PK."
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
    <div>
      <PageHeader
        eyebrow="Kabar Sekolah"
        title="Berita & Kegiatan"
        description={
          query
            ? `Hasil pencarian untuk "${query}".`
            : "Informasi terbaru seputar kegiatan, prestasi, dan perkembangan SMP Muhammadiyah Al-Kautsar PK."
        }
      >
        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full flex-col gap-2 sm:flex-row md:w-96"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Cari judul atau isi berita..."
              className="w-full rounded-xl border border-slate-300 bg-white py-3 pr-10 pl-10 text-sm text-slate-900 shadow-2xs placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none sm:text-base"
            />
            {inputValue && (
              <button
                type="button"
                onClick={handleResetSearch}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark active:scale-[0.98] sm:text-base"
          >
            Cari
          </button>
        </form>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        {loading && <LoadingState label="Memuat daftar berita..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadData} />}

        {!loading && !error && berita.length === 0 && (
          <EmptyState
            title="Berita tidak ditemukan"
            description={
              query
                ? `Tidak ada berita yang cocok dengan kata kunci "${query}".`
                : "Belum ada berita yang diterbitkan."
            }
          />
        )}

        {!loading && !error && berita.length > 0 && (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {berita.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 65}>
                  <article className="card-elevated card-elevated-hover group flex h-full flex-col overflow-hidden rounded-2xl">
                    <Link
                      to={`/berita/${item.slug}`}
                      className="relative block aspect-[16/10] overflow-hidden bg-slate-100"
                    >
                      {item.gambar_sampul ? (
                        <img
                          src={item.gambar_sampul}
                          alt={item.judul}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-brand-soft text-brand">
                          <Newspaper className="h-12 w-12" />
                        </div>
                      )}
                    </Link>
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <time className="text-xs font-bold uppercase tracking-wider text-brand-dark">
                        {formatTanggal(item.tanggal_terbit)}
                      </time>
                      <h2 className="mt-2 text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-brand sm:text-xl">
                        <Link to={`/berita/${item.slug}`}>{item.judul}</Link>
                      </h2>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3 sm:text-[15px]">
                        {item.ringkasan}
                      </p>
                      <Link
                        to={`/berita/${item.slug}`}
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand"
                      >
                        Baca selengkapnya
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Navigasi halaman berita"
                className="mt-12 flex flex-wrap items-center justify-center gap-2.5"
              >
                <button
                  type="button"
                  disabled={!hasPrev || page <= 1}
                  onClick={() => updateParams(page - 1, query)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateParams(p, query)}
                    className={`h-11 w-11 rounded-xl text-sm font-extrabold transition ${
                      p === page
                        ? "bg-brand text-white shadow-md shadow-brand/25"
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" />
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
