import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import { getLayananList } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import PageHeader from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { Reveal, SectionKicker } from "../components/Reveal";

function ProgramGrid({ items }) {
  return (
    <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, idx) => (
        <Reveal key={item.id} delay={idx * 75}>
          <Link
            to={`/layanan/${item.slug}`}
            className="card-elevated card-elevated-hover group flex h-full flex-col overflow-hidden rounded-2xl"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
              {item.gambar ? (
                <img
                  src={item.gambar}
                  alt={item.nama}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-brand-soft text-brand">
                  <BookOpen className="h-12 w-12" />
                </div>
              )}
            </div>
            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <h3 className="text-lg font-bold leading-snug text-slate-950 transition-colors group-hover:text-brand sm:text-xl">
                {item.nama}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                {item.ringkasan}
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand">
                Selengkapnya
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

export default function LayananListPage() {
  const location = useLocation();
  const [layanan, setLayanan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageMeta(
    "Program",
    "Daftar program unggulan, ekstrakurikuler, dan organisasi otonom Muhammadiyah di SMP Muhammadiyah Al-Kautsar PK."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getLayananList();
      setLayanan(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Gagal memuat daftar program.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!loading && location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      }
    }
  }, [loading, location.hash]);

  const programUtama = layanan.filter((item) => item.urutan <= 3);
  const ortomList = layanan.filter((item) => item.urutan > 3);

  return (
    <div>
      <PageHeader
        eyebrow="Program & Pembinaan"
        title="Program & Ekstrakurikuler"
        description="Program unggulan akademik, pembinaan tahfidz, pembelajaran ICT, ekstrakurikuler, serta organisasi otonom Muhammadiyah."
      />

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 sm:py-16">
        {loading && <LoadingState label="Memuat daftar program..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadData} />}
        {!loading && !error && layanan.length === 0 && (
          <EmptyState title="Belum ada program yang tersedia." />
        )}

        {!loading && !error && programUtama.length > 0 && (
          <section>
            <Reveal>
              <SectionKicker>Program Khusus &amp; Minat Bakat</SectionKicker>
              <h2 className="mt-2.5 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                Program Unggulan &amp; Ekstrakurikuler
              </h2>
            </Reveal>
            <ProgramGrid items={programUtama} />
          </section>
        )}

        {!loading && !error && ortomList.length > 0 && (
          <section id="ortom" className="scroll-mt-28">
            <Reveal>
              <SectionKicker>Kaderisasi &amp; Ekstrakurikuler Wajib</SectionKicker>
              <h2 className="mt-2.5 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                Organisasi Otonom (Ortom) Muhammadiyah
              </h2>
            </Reveal>
            <ProgramGrid items={ortomList} />
          </section>
        )}
      </div>
    </div>
  );
}
