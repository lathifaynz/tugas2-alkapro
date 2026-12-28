import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  BookOpenText,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  GraduationCap,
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
import { Reveal } from "../components/Reveal";

function getYoutubeEmbedUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    let id = "";
    if (parsed.hostname.includes("youtu.be")) {
      id = parsed.pathname.replace("/", "").trim();
    } else if (parsed.hostname.includes("youtube.com")) {
      id = parsed.searchParams.get("v") || "";
    }
    return id
      ? `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0`
      : "";
  } catch {
    return "";
  }
}

function parseTentang(rawText = "") {
  const parts = rawText.replace(/\r\n/g, "\n").split(/Tujuan Sekolah\s*:/i);
  const intro = (parts[0] || "").trim();
  const tujuanRaw = (parts[1] || "").trim();
  const tujuanItems = tujuanRaw
    ? tujuanRaw
        .split("\n")
        .map((line) => line.replace(/^[-•·\d.)\s]+/, "").trim())
        .filter(Boolean)
    : [];
  return { intro, tujuanItems };
}

function parseSejarah(rawText = "") {
  const parts = rawText.replace(/\r\n/g, "\n").split(/Perjalanan Sekolah\s*:/i);
  const intro = (parts[0] || "").trim();
  const timelineRaw = (parts[1] || "").trim();

  const timelineItems = timelineRaw
    ? timelineRaw
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, index) => {
          const cleaned = line.replace(/^\d+\.\s*/, "");
          const splitMatch = cleaned.split(/\s*[—–-]\s+/);
          if (splitMatch.length >= 2) {
            return {
              step: String(index + 1).padStart(2, "0"),
              waktu: splitMatch[0].trim(),
              keterangan: splitMatch.slice(1).join(" — ").trim(),
            };
          }
          return {
            step: String(index + 1).padStart(2, "0"),
            waktu: `Tahap ${index + 1}`,
            keterangan: cleaned,
          };
        })
    : [];

  return { intro, timelineItems };
}

function PersonCarousel({ id, eyebrow, title, icon: Icon, items }) {
  const trackRef = useRef(null);

  if (!items || items.length === 0) return null;

  const scrollByCards = (direction) => {
    if (!trackRef.current) return;
    const distance = Math.max(290, trackRef.current.clientWidth * 0.75);
    trackRef.current.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  return (
    <section id={id} className="scroll-mt-28 pt-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-brand-dark">
              {eyebrow}
            </p>
            <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
              {title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByCards(-1)}
            aria-label={`Geser kiri ${title}`}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-2xs transition hover:border-brand hover:bg-brand hover:text-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCards(1)}
            aria-label={`Geser kanan ${title}`}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-2xs transition hover:border-brand hover:bg-brand hover:text-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="group relative aspect-[3/4] w-[245px] shrink-0 snap-start overflow-hidden rounded-3xl bg-gradient-to-b from-brand via-brand-dark to-brand-darker shadow-lg shadow-brand/15 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/25 sm:w-[265px]"
          >
            {item.foto ? (
              <img
                src={item.foto}
                alt={item.nama}
                className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-brand-darker text-emerald-100">
                <UserRound className="h-20 w-20" />
              </div>
            )}

            {/* Gradasi hijau #009b63 lembut di bawah agar nama & jabatan terbaca tajam */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#003d26] via-[#005c3b]/60 via-32% to-transparent transition-all duration-300 group-hover:from-[#002e1d] group-hover:via-brand/65" />

            {/* Nama & Jabatan di bagian bawah kartu */}
            <div className="absolute inset-x-0 bottom-0 p-5">
              <h3 className="font-display text-lg font-extrabold leading-snug text-white">
                {item.nama}
              </h3>
              <p className="mt-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300 transition-colors group-hover:text-emerald-100">
                {item.jabatan}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function ProfilPage() {
  const location = useLocation();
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

  useEffect(() => {
    if (!loading && location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      }
    }
  }, [loading, location.hash]);

  if (loading) return <div className="pt-28"><LoadingState label="Memuat profil sekolah..." /></div>;
  if (error) return <div className="pt-28"><ErrorState message={error} onRetry={loadData} /></div>;

  const misiItems =
    Array.isArray(profil?.misi_list) && profil.misi_list.length > 0
      ? profil.misi_list
      : (profil?.misi || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);

  const embedVideoUrl = getYoutubeEmbedUrl(profil?.video_profil_url);
  const { intro: tentangIntro, tujuanItems } = parseTentang(profil?.tentang);
  const { intro: sejarahIntro, timelineItems } = parseSejarah(profil?.sejarah);

  return (
    <div>
      <PageHeader
        eyebrow="Profil Sekolah"
        title={profil?.nama || "Profil Sekolah"}
        description={`${profil?.tagline || "Digital School"} — Mengenal lebih dekat tentang sekolah, perjalanan sejarah, visi, misi, dan pimpinan.`}
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 sm:py-16">
        {/* 1. Tentang Kami + Video YouTube (Desktop: Kiri Teks / Kanan Video; HP: Judul -> Video -> Paragraf) */}
        <Reveal>
          <section id="tentang" className="card-elevated scroll-mt-28 rounded-2xl p-6 sm:p-10">
            <div className="grid items-start gap-5 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-4">
              {/* Judul Tentang Kami */}
              <div
                className={
                  profil?.video_profil_url
                    ? "lg:col-span-6 lg:col-start-1 lg:row-start-1"
                    : "lg:col-span-12"
                }
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#009b63] to-[#0ca678] text-white shadow-md shadow-brand/20">
                    <BookOpenText className="h-5 w-5" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                    Tentang Kami
                  </h2>
                </div>
              </div>

              {/* Video YouTube Profil (HP: tepat di bawah judul Tentang Kami; Desktop: kolom kanan) */}
              {profil?.video_profil_url && (
                <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-center">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-dark sm:text-sm">
                      <PlayCircle className="h-5 w-5 text-brand" />
                      Video Profil Sekolah
                    </div>
                    <a
                      href={profil.video_profil_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-brand-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
                    >
                      Tonton di YouTube
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                  {embedVideoUrl && (
                    <div className="glass-panel mt-4 rounded-3xl p-2">
                      <div className="aspect-video w-full overflow-hidden rounded-2xl bg-slate-950">
                        <iframe
                          src={embedVideoUrl}
                          title={`Video Profil ${profil.nama}`}
                          className="h-full w-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Paragraf Tentang Kami (HP: di bawah video; Desktop: kiri bawah) */}
              <div
                className={
                  profil?.video_profil_url
                    ? "lg:col-span-6 lg:col-start-1 lg:row-start-2"
                    : "lg:col-span-12"
                }
              >
                <p className="whitespace-pre-line text-[15px] leading-relaxed text-slate-700 sm:text-base">
                  {tentangIntro || profil?.tentang}
                </p>
              </div>
            </div>

            {/* Tujuan Sekolah (Rapi 2 Kolom di Bawah Video dengan Animasi Bertahap) */}
            {tujuanItems.length > 0 && (
              <div className="mt-9 border-t border-slate-200/80 pt-8">
                <h3 className="text-lg font-extrabold text-slate-950 sm:text-xl">
                  Tujuan Sekolah
                </h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {tujuanItems.map((tujuan, idx) => (
                    <Reveal key={idx} as="li" delay={Math.min(idx * 55, 320)}>
                      <div className="card-elevated-hover flex h-full items-start gap-3 rounded-2xl border border-brand/15 bg-brand-tint/80 px-4 py-3.5 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                        <span>{tujuan}</span>
                      </div>
                    </Reveal>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </Reveal>

        {/* 2. Sejarah Singkat & Timeline Perjalanan Sekolah */}
        <Reveal>
        <section id="sejarah" className="card-elevated scroll-mt-28 rounded-2xl p-6 sm:p-10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <History className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-brand-dark">
                Jejak Langkah
              </p>
              <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                Sejarah Singkat
              </h2>
            </div>
          </div>

          <p className="mt-5 max-w-4xl whitespace-pre-line text-base leading-relaxed text-slate-700">
            {sejarahIntro || profil?.sejarah}
          </p>

          {timelineItems.length > 0 && (
            <div className="mt-10">
              <h3 className="text-lg font-extrabold text-slate-950 sm:text-xl">
                Perjalanan Sekolah
              </h3>

              {/* Timeline Vertikal Modern */}
              <div className="relative mt-6 space-y-6 before:absolute before:top-3 before:bottom-3 before:left-5 before:w-0.5 before:bg-gradient-to-b before:from-brand before:via-brand/40 before:to-brand/15 sm:before:left-6">
                {timelineItems.map((item, idx) => (
                  <Reveal key={item.step} delay={idx * 85}>
                    <div className="group relative flex items-start gap-5 pl-14 sm:pl-16">
                      {/* Titik / Badge Nomor Timeline */}
                      <div className="font-display absolute top-1 left-0 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-[#007d50] via-[#009b63] to-[#0ca678] text-sm font-extrabold text-white shadow-md shadow-brand/30 transition-transform duration-300 group-hover:scale-110 sm:h-12 sm:w-12 sm:text-base">
                        {item.step}
                      </div>

                      {/* Kartu Item Timeline */}
                      <div className="card-elevated-hover flex-1 rounded-2xl border border-brand/15 bg-gradient-to-r from-brand-tint/80 to-white p-5">
                        <span className="inline-block rounded-full bg-brand-soft px-3.5 py-1 text-xs font-extrabold tracking-wide text-brand-dark">
                          {item.waktu}
                        </span>
                        <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-800 sm:text-base">
                          {item.keterangan}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </section>
        </Reveal>

        {/* 3. Visi & Misi (Atas – Bawah) */}
        <Reveal>
        <div id="visi-misi" className="scroll-mt-28 space-y-6">
          {/* Visi (Atas) */}
          <section className="surface-gradient-dark relative overflow-hidden rounded-3xl border border-emerald-400/20 p-7 text-white shadow-xl shadow-emerald-950/15 sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 h-60 w-60 rounded-full bg-[#0ca678]/30 blur-3xl"
            />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25">
                <Compass className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-100">
                  Visi Sekolah
                </p>
                <p className="font-display mt-2 whitespace-pre-line text-2xl font-extrabold leading-snug text-white sm:text-3xl">
                  “{profil?.visi}”
                </p>
              </div>
            </div>
          </section>

          {/* Misi (Bawah) */}
          <section className="card-elevated rounded-2xl p-6 sm:p-10">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <Target className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-brand-dark">
                  Arah Pengembangan
                </p>
                <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                  Misi Sekolah
                </h2>
              </div>
            </div>

            <ol className="mt-6 space-y-3.5">
              {misiItems.map((misi, idx) => (
                <Reveal key={idx} as="li" delay={idx * 65}>
                  <div className="card-elevated-hover flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white/90 p-4">
                    <span className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#007d50] via-[#009b63] to-[#0ca678] text-sm font-extrabold text-white shadow-xs">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5 text-sm font-medium leading-relaxed text-slate-700 sm:text-base">
                      {misi}
                    </span>
                  </div>
                </Reveal>
              ))}
            </ol>
          </section>
        </div>
        </Reveal>

        {/* 4. Pohon Struktur Pimpinan Sekolah + Carousel Guru & Staff */}
        {(() => {
          const pimpinanList = pengurus.filter((p) => p.urutan <= 6);
          const guruList = pengurus.filter((p) => p.urutan > 6 && p.urutan < 100);
          const staffList = pengurus.filter((p) => p.urutan >= 100);

          return (
            <>
              <section id="struktur" className="scroll-mt-28 pt-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-widest text-brand-dark">
                      Struktur Pimpinan
                    </p>
                    <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                      Pimpinan Sekolah
                    </h2>
                  </div>
                </div>

                {pimpinanList.length === 0 ? (
                  <div className="mt-8">
                    <EmptyState title="Data pimpinan sekolah belum tersedia." />
                  </div>
                ) : (
                  <div className="mt-10 flex flex-col items-center">
                    {/* Level 1: Kepala Sekolah (Paling Atas di Tengah) */}
                    {(() => {
                      const kepala = pimpinanList[0];
                      return (
                        <Reveal className="w-full max-w-xs">
                          <div className="card-elevated card-elevated-hover group overflow-hidden rounded-3xl border-t-4 border-t-brand text-center">
                            {kepala.foto ? (
                              <div className="overflow-hidden">
                                <img
                                  src={kepala.foto}
                                  alt={kepala.nama}
                                  className="h-72 w-full object-cover object-top transition duration-500 ease-out group-hover:scale-[1.05]"
                                />
                              </div>
                            ) : (
                              <div className="flex h-72 items-center justify-center bg-brand-tint text-brand">
                                <UserRound className="h-20 w-20" />
                              </div>
                            )}
                            <div className="p-5">
                              <h3 className="text-lg font-extrabold leading-snug text-slate-950">
                                {kepala.nama}
                              </h3>
                              <p className="mt-1.5 text-sm font-bold text-brand">
                                {kepala.jabatan}
                              </p>
                            </div>
                          </div>
                        </Reveal>
                      );
                    })()}

                    {/* Garis Penghubung Pohon Struktur & Level 2: Para Wakil Kepala Sekolah */}
                    {pimpinanList.length > 1 && (
                      <>
                        <div className="h-8 w-0.5 bg-brand/40" />
                        <div className="grid w-full gap-5 sm:grid-cols-2 lg:grid-cols-5">
                          {pimpinanList.slice(1).map((item, idx, arr) => (
                            <Reveal
                              key={item.id}
                              delay={idx * 75}
                              className="relative flex flex-col items-center"
                            >
                              {idx > 0 && (
                                <div className="pointer-events-none absolute top-0 -left-2.5 right-1/2 hidden h-0.5 bg-brand/40 lg:block" />
                              )}
                              {idx < arr.length - 1 && (
                                <div className="pointer-events-none absolute top-0 left-1/2 -right-2.5 hidden h-0.5 bg-brand/40 lg:block" />
                              )}
                              <div className="hidden h-7 w-0.5 bg-brand/40 lg:block" />

                              <div className="card-elevated card-elevated-hover group w-full overflow-hidden rounded-3xl text-center">
                                {item.foto ? (
                                  <div className="overflow-hidden">
                                    <img
                                      src={item.foto}
                                      alt={item.nama}
                                      loading="lazy"
                                      className="h-64 w-full object-cover object-top transition duration-500 ease-out group-hover:scale-[1.05]"
                                    />
                                  </div>
                                ) : (
                                  <div className="flex h-64 items-center justify-center bg-brand-tint text-brand">
                                    <UserRound className="h-16 w-16" />
                                  </div>
                                )}
                                <div className="p-5">
                                  <h3 className="text-base font-extrabold leading-snug text-slate-950">
                                    {item.nama}
                                  </h3>
                                  <p className="mt-1.5 text-sm font-semibold leading-snug text-brand-dark">
                                    {item.jabatan}
                                  </p>
                                </div>
                              </div>
                            </Reveal>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </section>

              {/* 5. Guru (Carousel Horizontal Geser) */}
              <Reveal>
                <PersonCarousel
                  id="guru"
                  eyebrow="Tenaga Pendidik"
                  title="Guru"
                  icon={GraduationCap}
                  items={guruList}
                />
              </Reveal>

              {/* 6. Staff / Tenaga Kependidikan (Carousel Horizontal Geser) */}
              <Reveal delay={80}>
                <PersonCarousel
                  id="staff"
                  eyebrow="Tenaga Kependidikan"
                  title="Staff Sekolah"
                  icon={Briefcase}
                  items={staffList}
                />
              </Reveal>
            </>
          );
        })()}
      </div>
    </div>
  );
}
