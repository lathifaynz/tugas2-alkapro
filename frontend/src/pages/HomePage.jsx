import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Cpu,
  Database,
  ExternalLink,
  GraduationCap,
  Laptop,
  MapPin,
  MessageSquare,
  MonitorSmartphone,
  Newspaper,
  PlayCircle,
  Users,
} from "lucide-react";
import {
  getAgendaList,
  getBeritaList,
  getLayananList,
  getProfil,
} from "../lib/api";
import { formatTanggal, formatTanggalWaktu } from "../lib/format";
import { usePageMeta } from "../hooks/usePageMeta";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";

// Ganti URL ini dengan tautan resmi portal Info PSB 2027/2028 bila tersedia
const PSB_PORTAL_URL = "";

const STAT_ICONS = [GraduationCap, Users, Award];

const KEUNGGULAN_ITEMS = [
  {
    nomor: "01",
    judul: "Digital School",
    deskripsi:
      "Pembelajaran modern yang mengintegrasikan akademik, agama, teknologi, dan kreativitas untuk mempersiapkan siswa menghadapi era digital.",
    icon: MonitorSmartphone,
  },
  {
    nomor: "02",
    judul: "Program Tahfidz & ICT",
    deskripsi:
      "Program tahfidz dengan target minimal 6 juz selama 3 tahun serta pembelajaran ICT berbasis praktik dan proyek.",
    icon: Cpu,
  },
  {
    nomor: "03",
    judul: "Fasilitas Digital Modern",
    deskripsi:
      "Didukung smart classroom, ruang kelas multimedia, dan akses Wi-Fi untuk menunjang pembelajaran interaktif.",
    icon: Laptop,
  },
  {
    nomor: "04",
    judul: "Pusat Data Digital Terintegrasi",
    deskripsi:
      "Sistem digital untuk memudahkan pemantauan perkembangan siswa, laporan capaian, rapor, penilaian, dan administrasi online.",
    icon: Database,
  },
];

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

function getDateParts(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return { day: "--", month: "---" };
  return {
    day: String(d.getDate()).padStart(2, "0"),
    month: new Intl.DateTimeFormat("id-ID", { month: "short" })
      .format(d)
      .toUpperCase(),
  };
}

export default function HomePage() {
  const [data, setData] = useState({
    profil: null,
    layanan: [],
    berita: [],
    agenda: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageMeta(
    "Beranda",
    data.profil?.tagline ||
      "Website profil, layanan/program, berita, dan agenda SMP Muhammadiyah Al-Kautsar PK."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [profil, layanan, beritaRes, agenda] = await Promise.all([
        getProfil(),
        getLayananList(),
        getBeritaList({ page: 1 }),
        getAgendaList("akan-datang"),
      ]);
      setData({
        profil,
        layanan: Array.isArray(layanan) ? layanan.slice(0, 3) : [],
        berita: Array.isArray(beritaRes?.results)
          ? beritaRes.results.slice(0, 3)
          : [],
        agenda: Array.isArray(agenda) ? agenda.slice(0, 3) : [],
      });
    } catch (err) {
      setError(err.message || "Gagal memuat data beranda.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="pt-24">
        <LoadingState label="Memuat beranda sekolah..." />
      </div>
    );
  }
  if (error) {
    return (
      <div className="pt-24">
        <ErrorState message={error} onRetry={loadData} />
      </div>
    );
  }

  const { profil, layanan, berita, agenda } = data;
  const heroImage = profil?.gambar_utama || "/hero-gedung.jpg";
  const embedVideoUrl = getYoutubeEmbedUrl(profil?.video_profil_url);
  const profilParagraf = (profil?.tentang || "")
    .split("\n\n")
    .filter((p) => p.trim() && !p.trim().startsWith("Tujuan Sekolah"))
    .slice(0, 2);

  return (
    <div>
      {/* 1. Hero Editorial Terang */}
      <section className="relative flex min-h-[640px] items-center overflow-hidden bg-[#f5f8f6] pt-24 pb-16 lg:min-h-[700px] lg:pt-28 lg:pb-20">
        <div className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[66%]">
          <img
            src={heroImage}
            alt={profil?.nama || "Gedung SMP Muhammadiyah Al-Kautsar PK"}
            className="h-full w-full object-cover object-center lg:object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#f5f8f6] via-[#f5f8f6]/92 via-42% to-[#f5f8f6]/20 lg:from-[#f5f8f6] lg:via-[#f5f8f6]/75 lg:via-28% lg:to-transparent" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-white/80 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#f8faf9] to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6">
          <div className="max-w-xl lg:max-w-[540px]">
            <h1 className="text-4xl font-extrabold leading-[1.14] tracking-tight text-slate-950 sm:text-5xl lg:text-[52px]">
              <span className="block">Sekolah Digital</span>
              <span className="block">Berkarakter Islami</span>
              <span className="mt-2 block text-brand">Berprestasi &amp;</span>
              <span className="block text-brand">Berkemajuan</span>
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-slate-700 sm:text-lg">
              Penerimaan Siswa Baru (PSB) Tahun Ajaran{" "}
              <strong className="font-bold text-slate-900">2027/2028</strong>{" "}
              {profil?.nama_singkat || "SMP Muhammadiyah Al-Kautsar PK"}.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              {PSB_PORTAL_URL ? (
                <a
                  href={PSB_PORTAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full bg-brand px-8 py-4 text-base font-extrabold text-white shadow-lg shadow-brand/30 transition hover:-translate-y-0.5 hover:bg-brand-dark"
                >
                  Info PSB 2027/2028
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : (
                <Link
                  to="/kontak"
                  className="inline-flex items-center gap-2.5 rounded-full bg-brand px-8 py-4 text-base font-extrabold text-white shadow-lg shadow-brand/30 transition hover:-translate-y-0.5 hover:bg-brand-dark"
                >
                  Info PSB 2027/2028
                  <ArrowRight className="h-5 w-5" />
                </Link>
              )}

              <Link
                to="/profil"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white/85 px-6 py-4 text-base font-bold text-slate-800 backdrop-blur transition hover:border-brand hover:text-brand"
              >
                Profil Sekolah
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Tiga Angka Penting */}
      <section className="relative z-10 mx-auto -mt-8 max-w-7xl px-4 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-3">
          {(profil?.angka_penting || []).map((item, idx) => {
            const Icon = STAT_ICONS[idx % STAT_ICONS.length];
            return (
              <div
                key={idx}
                className="card-elevated flex items-center gap-5 rounded-3xl p-6 sm:p-7"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-md shadow-brand/25">
                  <Icon className="h-7 w-7" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    {item.label}
                  </p>
                  <p className="font-display mt-0.5 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                    {item.nilai}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Profil Singkat + Video YouTube Profil */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="card-elevated grid items-center gap-10 rounded-3xl p-7 sm:p-10 lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-brand-dark">
              <PlayCircle className="h-3.5 w-3.5" />
              Profil Singkat
            </span>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl">
              Mengenal {profil?.nama || "SMP Muhammadiyah Al-Kautsar PK"}
            </h2>
            <div className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-slate-600 sm:text-base">
              {profilParagraf.map((paragraf, idx) => (
                <p key={idx}>{paragraf}</p>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/profil"
                className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-brand/25 transition hover:bg-brand-dark"
              >
                Selengkapnya Tentang Sekolah
                <ArrowRight className="h-4 w-4" />
              </Link>
              {profil?.video_profil_url && (
                <a
                  href={profil.video_profil_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-brand hover:text-brand"
                >
                  Tonton di YouTube
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            {embedVideoUrl ? (
              <div className="aspect-video w-full overflow-hidden rounded-2xl bg-slate-950 shadow-xl ring-1 ring-slate-900/10">
                <iframe
                  src={embedVideoUrl}
                  title={`Video Profil ${profil?.nama || "Sekolah"}`}
                  className="h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <img
                src={heroImage}
                alt={profil?.nama || "Profil Sekolah"}
                className="aspect-video w-full rounded-2xl object-cover shadow-lg"
              />
            )}
          </div>
        </div>
      </section>

      {/* 4. Mengapa Memilih Kami? (01 - 04) */}
      <section className="mt-20 border-y border-brand/10 bg-gradient-to-b from-brand-tint to-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-brand-soft px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-brand-dark">
              Keunggulan Sekolah
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Mengapa Memilih Kami?
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Empat pilar utama yang menjadi pondasi pendidikan modern dan
              berkarakter Islami di {profil?.nama_singkat || "SMP Muh Al-Kautsar PK"}.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {KEUNGGULAN_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.nomor}
                  className="card-elevated card-elevated-hover flex flex-col rounded-3xl p-7"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-display text-3xl font-extrabold text-brand/25">
                      {item.nomor}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold leading-snug text-slate-950">
                    {item.judul}
                  </h3>
                  <p className="mt-2.5 flex-1 text-[15px] leading-relaxed text-slate-600">
                    {item.deskripsi}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. 3 Layanan / Program Unggulan */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-brand-dark">
              <BookOpen className="h-3.5 w-3.5" />
              Program
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Program Unggulan &amp; Ekstrakurikuler
            </h2>
          </div>
          <Link
            to="/layanan"
            className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-white px-5 py-2.5 text-sm font-bold text-brand-dark shadow-2xs transition hover:bg-brand-soft"
          >
            Semua Program &amp; Layanan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {layanan.length === 0 ? (
          <div className="mt-8">
            <EmptyState title="Belum ada program unggulan yang ditampilkan." />
          </div>
        ) : (
          <div className="mt-8 grid gap-7 md:grid-cols-3">
            {layanan.map((item, idx) => (
              <Link
                key={item.id}
                to={`/layanan/${item.slug}`}
                className="card-elevated card-elevated-hover group flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="relative h-52 overflow-hidden bg-slate-100">
                  {item.gambar ? (
                    <img
                      src={item.gambar}
                      alt={item.nama}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-brand-soft text-brand">
                      <BookOpen className="h-14 w-14" />
                    </div>
                  )}
                  <span className="absolute top-4 left-4 rounded-full bg-brand px-3.5 py-1 text-xs font-extrabold text-white shadow-sm">
                    Program 0{idx + 1}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-xl font-bold leading-snug text-slate-950 group-hover:text-brand">
                    {item.nama}
                  </h3>
                  <p className="mt-2.5 flex-1 text-[15px] leading-relaxed text-slate-600">
                    {item.ringkasan}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-brand">
                    Pelajari Program <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 6. 3 Berita Terbaru */}
      <section className="mt-20 border-y border-brand/10 bg-gradient-to-b from-brand-tint to-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-brand-dark">
                <Newspaper className="h-3.5 w-3.5" />
                Kabar Terkini
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Berita Terbaru
              </h2>
            </div>
            <Link
              to="/berita"
              className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-white px-5 py-2.5 text-sm font-bold text-brand-dark shadow-2xs transition hover:bg-brand-soft"
            >
              Semua Berita
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {berita.length === 0 ? (
            <div className="mt-8">
              <EmptyState title="Belum ada berita yang diterbitkan." />
            </div>
          ) : (
            <div className="mt-8 grid gap-7 md:grid-cols-3">
              {berita.map((item) => (
                <article
                  key={item.id}
                  className="card-elevated card-elevated-hover group flex flex-col overflow-hidden rounded-3xl"
                >
                  <Link
                    to={`/berita/${item.slug}`}
                    className="relative block h-52 overflow-hidden bg-slate-100"
                  >
                    {item.gambar_sampul ? (
                      <img
                        src={item.gambar_sampul}
                        alt={item.judul}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-brand-soft text-brand">
                        <Newspaper className="h-12 w-12" />
                      </div>
                    )}
                    <time className="absolute bottom-3 left-3 rounded-full bg-brand px-3.5 py-1 text-xs font-bold text-white shadow-sm">
                      {formatTanggal(item.tanggal_terbit)}
                    </time>
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-xl font-bold leading-snug text-slate-900 group-hover:text-brand">
                      <Link to={`/berita/${item.slug}`}>{item.judul}</Link>
                    </h3>
                    <p className="mt-2.5 flex-1 text-[15px] leading-relaxed text-slate-600 line-clamp-3">
                      {item.ringkasan}
                    </p>
                    <Link
                      to={`/berita/${item.slug}`}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand"
                    >
                      Baca selengkapnya <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. 3 Agenda Mendatang */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-brand-dark">
              <Calendar className="h-3.5 w-3.5" />
              Jadwal Kegiatan
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Agenda Mendatang
            </h2>
          </div>
          <Link
            to="/agenda"
            className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-white px-5 py-2.5 text-sm font-bold text-brand-dark shadow-2xs transition hover:bg-brand-soft"
          >
            Semua Agenda
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {agenda.length === 0 ? (
          <div className="mt-8">
            <EmptyState title="Belum ada agenda mendatang terjadwal." />
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {agenda.map((item) => {
              const { day, month } = getDateParts(item.waktu_mulai);
              return (
                <div
                  key={item.id}
                  className="card-elevated card-elevated-hover flex gap-4 rounded-3xl p-6"
                >
                  <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-brand text-white shadow-md shadow-brand/25">
                    <span className="font-display text-2xl font-extrabold leading-none">
                      {day}
                    </span>
                    <span className="mt-0.5 text-[11px] font-bold tracking-wider text-emerald-100">
                      {month}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-bold leading-snug text-slate-900">
                      {item.nama_kegiatan}
                    </h3>
                    <p className="mt-1.5 text-xs font-bold text-brand-dark">
                      {formatTanggalWaktu(item.waktu_mulai)}
                    </p>
                    <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-600">
                      <MapPin className="h-4 w-4 shrink-0 text-brand" />
                      <span className="truncate">{item.tempat}</span>
                    </p>
                    {item.keterangan && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-500 line-clamp-2">
                        {item.keterangan}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom CTA Banner */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-darker via-brand-dark to-brand px-6 py-12 text-white shadow-xl shadow-brand/20 sm:px-12 sm:py-14">
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Ada Pertanyaan Seputar Program atau PSB 2027/2028?
              </h2>
              <p className="mt-2 text-base text-emerald-50/95">
                Hubungi sekretariat {profil?.nama_singkat || "sekolah"} atau kirim
                pesan langsung melalui halaman kontak kami.
              </p>
            </div>
            <Link
              to="/kontak"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-extrabold text-brand-darker shadow-lg transition hover:bg-brand-soft"
            >
              <MessageSquare className="h-5 w-5" />
              Kirim Pesan Sekarang
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
