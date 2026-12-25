import { useCallback, useEffect, useState } from "react";
import {
  BookOpenText,
  Compass,
  ExternalLink,
  History,
  PlayCircle,
  Target,
  UserRound,
  Users,
} from "lucide-react";
import { getPengurus, getProfil } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import PageHeader from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";

function getYoutubeEmbedUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.replace("/", "").trim();
      return id ? `https://www.youtube.com/embed/${id}` : "";
    }
    if (parsed.hostname.includes("youtube.com")) {
      const id = parsed.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : "";
    }
  } catch {
    return "";
  }
  return "";
}

export default function ProfilPage() {
  const [profil, setProfil] = useState(null);
  const [pengurus, setPengurus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageMeta(
    "Profil",
    "Profil, sejarah, visi, misi, dan susunan pimpinan SMP Muhammadiyah Al-Kautsar PK."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [profilData, pengurusData] = await Promise.all([
        getProfil(),
        getPengurus(),
      ]);
      setProfil(profilData);
      setPengurus(Array.isArray(pengurusData) ? pengurusData : []);
    } catch (err) {
      setError(err.message || "Gagal memuat halaman profil.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <LoadingState label="Memuat profil sekolah..." />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  const misiItems =
    Array.isArray(profil?.misi_list) && profil.misi_list.length > 0
      ? profil.misi_list
      : (profil?.misi || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);

  const embedVideoUrl = getYoutubeEmbedUrl(profil?.video_profil_url);

  return (
    <div>
      <PageHeader
        eyebrow="Profil Sekolah"
        title={profil?.nama || "Profil Sekolah"}
        description={`${profil?.tagline || "Digital School"} — Mengenal lebih dekat visi, misi, sejarah, dan pimpinan sekolah.`}
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        {/* Tentang & Sejarah */}
        <div className="grid gap-8 lg:grid-cols-2">
          <section className="card-elevated rounded-3xl p-7 sm:p-9">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                <BookOpenText className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-extrabold text-emerald-950">
                Tentang Kami
              </h2>
            </div>
            <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-slate-700">
              {profil?.tentang}
            </p>
          </section>

          <section className="card-elevated rounded-3xl p-7 sm:p-9">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                <History className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-extrabold text-emerald-950">
                Sejarah Singkat
              </h2>
            </div>
            <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-slate-700">
              {profil?.sejarah}
            </p>
          </section>
        </div>

        {/* Video Profil Sekolah */}
        {profil?.video_profil_url && (
          <section className="card-elevated mt-8 overflow-hidden rounded-3xl p-7 sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-100 text-red-700">
                  <PlayCircle className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-extrabold text-emerald-950">
                    Video Profil Sekolah
                  </h2>
                  <p className="text-sm text-slate-500">
                    Kenali lingkungan belajar dan kegiatan {profil.nama_singkat}
                  </p>
                </div>
              </div>
              <a
                href={profil.video_profil_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark"
              >
                Tonton di YouTube
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
            {embedVideoUrl && (
              <div className="mt-6 aspect-video w-full overflow-hidden rounded-2xl bg-slate-950 shadow-lg ring-1 ring-slate-900/10">
                <iframe
                  src={embedVideoUrl}
                  title={`Video Profil ${profil.nama}`}
                  className="h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
          </section>
        )}

        {/* Visi & Misi */}
        <div className="mt-8 grid gap-8 lg:grid-cols-5">
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-darker via-brand-dark to-brand p-8 text-white shadow-xl shadow-brand/20 lg:col-span-2">
            <div className="relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25">
                <Compass className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-2xl font-extrabold text-emerald-100">Visi</h2>
              <p className="font-display mt-4 whitespace-pre-line text-xl font-bold leading-relaxed text-white sm:text-2xl">
                “{profil?.visi}”
              </p>
            </div>
          </section>

          <section className="card-elevated rounded-3xl p-7 sm:p-9 lg:col-span-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                <Target className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-extrabold text-emerald-950">Misi</h2>
            </div>
            <ol className="mt-6 space-y-3.5">
              {misiItems.map((misi, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3.5 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200/70"
                >
                  <span className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand text-sm font-extrabold text-white">
                    {idx + 1}
                  </span>
                  <span className="pt-0.5 text-base font-medium leading-relaxed text-slate-700">
                    {misi}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Susunan Pengurus / Pimpinan */}
        <section className="mt-16">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Struktur Pimpinan
              </p>
              <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Pengurus &amp; Pimpinan Sekolah
              </h2>
            </div>
          </div>

          {pengurus.length === 0 ? (
            <div className="mt-8">
              <EmptyState title="Data pengurus belum tersedia." />
            </div>
          ) : (
            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {pengurus.map((item) => (
                <div
                  key={item.id}
                  className="card-elevated card-elevated-hover overflow-hidden rounded-3xl"
                >
                  {item.foto ? (
                    <img
                      src={item.foto}
                      alt={item.nama}
                      className="h-64 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-64 items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-700">
                      <UserRound className="h-20 w-20" />
                    </div>
                  )}
                  <div className="p-6">
                    <span className="inline-block rounded-xl bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-900">
                      {item.jabatan}
                    </span>
                    <h3 className="mt-3 text-xl font-bold text-slate-900">
                      {item.nama}
                    </h3>
                    <p className="mt-1.5 text-sm font-medium text-slate-500">
                      Periode: {item.periode}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
