import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  Cpu,
  Database,
  ExternalLink,
  GraduationCap,
  Laptop,
  MapPin,
  MessageSquare,
  MonitorSmartphone,
  Newspaper,
  Users,
} from "lucide-react";
import {
  getAgendaList,
  getBeritaList,
  getLayananList,
  getProfil,
} from "../lib/api";
import { formatTanggal } from "../lib/format";
import { usePageMeta } from "../hooks/usePageMeta";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { AnimatedStatValue, Reveal, SectionKicker } from "../components/Reveal";

// Tautan resmi portal Info PSB 2027/2028
const PSB_PORTAL_URL = "https://bit.ly/FORMULIRPSB2728";

const STAT_ICONS = [Users, GraduationCap, Award];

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
      <div className="pt-28">
        <LoadingState label="Memuat beranda sekolah..." />
      </div>
    );
  }
  if (error) {
    return (
      <div className="pt-28">
        <ErrorState message={error} onRetry={loadData} />
      </div>
    );
  }

  const { profil, layanan, berita, agenda } = data;
  const heroImage = profil?.gambar_utama || "/hero-gedung.jpg";
  const embedVideoUrl = getYoutubeEmbedUrl(profil?.video_profil_url);
  const profilParagraf = (profil?.tentang || "")
    .replace(/\r\n/g, "\n")
    .split(/Tujuan Sekolah\s*:/i)[0]
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 2);

  return (
    <div>
      {/* 1. Hero Beranda: Foto Sekolah di Kanan dengan Gradasi Putih Mulus */}
      <section className="relative flex min-h-[540px] items-center overflow-hidden bg-white pt-24 pb-16 sm:min-h-[620px] sm:pt-28 sm:pb-20 lg:min-h-[680px]">
        <div className="pointer-events-none absolute inset-y-0 right-0 w-full overflow-hidden lg:w-[66%]">
          <img
            src={heroImage}
            alt={profil?.nama || "Gedung SMP Muhammadiyah Al-Kautsar PK"}
            className="h-full w-full object-cover object-center lg:object-right"
          />
          {/* Gradasi putih halus dari kiri ke kanan tanpa garis potong */}
          <div className="absolute inset-0 bg-gradient-to-r from-white from-10% via-white/92 via-52% to-white/35 sm:via-45% sm:to-white/15 lg:from-white lg:from-4% lg:via-white/80 lg:via-30% lg:to-transparent" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/85 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#f8fbfa] to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6">
          <div className="max-w-xl lg:max-w-[540px]">
            <h1 className="animate-hero-1 text-3xl font-extrabold leading-[1.13] tracking-tight text-slate-950 sm:text-5xl lg:text-[52px]">
              <span className="block">Sekolah Digital</span>
              <span className="block">Berkarakter Islami,</span>
              <span className="text-brand-gradient mt-1.5 block">
                Berprestasi &amp; Berkemajuan
              </span>
            </h1>

            <p className="animate-hero-2 mt-4 max-w-md text-sm leading-relaxed text-slate-700 sm:mt-5 sm:text-base lg:text-[17px]">
              Penerimaan Siswa Baru (PSB) Tahun Ajaran{" "}
              <strong className="font-bold text-slate-900">2027/2028</strong>{" "}
              {profil?.nama_singkat || "SMP Muhammadiyah Al-Kautsar PK"}.
            </p>

            <div className="animate-hero-3 mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              {PSB_PORTAL_URL ? (
                <a
                  href={PSB_PORTAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brand-gradient group inline-flex w-full items-center justify-center gap-2.5 rounded-xl px-7 py-3.5 text-sm font-bold text-white sm:w-auto sm:text-base"
                >
                  Info PSB 2027/2028
                  <ExternalLink className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ) : (
                <Link
                  to="/kontak"
                  className="btn-brand-gradient group inline-flex w-full items-center justify-center gap-2.5 rounded-xl px-7 py-3.5 text-sm font-bold text-white sm:w-auto sm:text-base"
                >
                  Info PSB 2027/2028
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              )}

              <Link
                to="/profil"
                className="btn-glass inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-slate-800 sm:w-auto sm:text-base"
              >
                Profil Sekolah
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Strip Tiga Angka Penting (Frosted Glass Menyatu) */}
      <section className="relative z-10 mx-auto -mt-8 max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="glass-panel overflow-hidden rounded-2xl">
            <div className="grid divide-y divide-emerald-900/[0.08] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {(profil?.angka_penting || []).map((item, idx) => {
                const Icon = STAT_ICONS[idx % STAT_ICONS.length];
                return (
                  <div
                    key={idx}
                    className="group flex items-center gap-4 px-5 py-5 transition-colors duration-200 hover:bg-white/75 sm:px-7 sm:py-6"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#009b63] to-[#0ca678] text-white shadow-md shadow-brand/25 transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {item.label}
                      </p>
                      <p className="font-display text-brand-gradient mt-0.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                        <AnimatedStatValue value={item.nilai} />
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 3. Profil Singkat + Video YouTube (Desktop: Kiri Teks / Kanan Video; HP: Judul -> Video -> Paragraf) */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:mt-24 sm:px-6">
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-4">
          {/* Judul */}
          <Reveal
            direction="left"
            className="lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-end"
          >
            <SectionKicker>Profil Singkat</SectionKicker>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
              Mengenal {profil?.nama || "SMP Muhammadiyah Al-Kautsar PK"}
            </h2>
          </Reveal>

          {/* Video YouTube (HP: tepat di bawah judul; Desktop: kolom kanan) */}
          <Reveal
            direction="right"
            delay={100}
            className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-center"
          >
            <div className="glass-panel rounded-3xl p-2 sm:p-2.5">
              {embedVideoUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-2xl bg-slate-950">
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
                  className="aspect-video w-full rounded-2xl object-cover"
                />
              )}
            </div>
          </Reveal>

          {/* Paragraf & Tombol (HP: di bawah video; Desktop: kiri bawah) */}
          <Reveal
            direction="left"
            delay={60}
            className="lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:self-start"
          >
            <div className="space-y-3.5 text-[15px] leading-relaxed text-slate-600 sm:text-base">
              {profilParagraf.map((paragraf, idx) => (
                <p key={idx}>{paragraf}</p>
              ))}
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                to="/profil"
                className="btn-brand-gradient group inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white"
              >
                Selengkapnya Tentang Sekolah
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              {profil?.video_profil_url && (
                <a
                  href={profil.video_profil_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glass inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-slate-700"
                >
                  Tonton di YouTube
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Mengapa Memilih Kami (4 Kartu Glass + Garis Gradasi Interaktif saat Hover) */}
      <section className="relative mt-16 border-y border-emerald-900/[0.07] bg-gradient-to-b from-[#edf8f3]/80 via-[#f5fbf8]/60 to-[#f8fbfa] py-16 sm:mt-24 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="max-w-2xl">
            <SectionKicker>Keunggulan Sekolah</SectionKicker>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
              Mengapa Memilih Kami?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Empat pilar utama yang menjadi pondasi pendidikan modern dan
              berkarakter Islami di{" "}
              {profil?.nama_singkat || "SMP Muh Al-Kautsar PK"}.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {KEUNGGULAN_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.nomor} delay={idx * 85}>
                  <div className="card-elevated card-elevated-hover group relative flex h-full flex-col overflow-hidden rounded-2xl p-6">
                    {/* Garis gradasi meluncur saat hover (Animasi B) */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#007d50] via-[#009b63] to-[#0ca678] transition-transform duration-300 ease-out group-hover:scale-x-100"
                    />
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#009b63] to-[#0ca678] text-white shadow-md shadow-brand/20 transition-transform duration-300 group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-display text-sm font-bold tracking-wider text-slate-400 transition-colors group-hover:text-brand">
                        {item.nomor}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-bold leading-snug text-slate-950 transition-colors group-hover:text-brand-dark">
                      {item.judul}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                      {item.deskripsi}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. 3 Program Unggulan & Ekstrakurikuler */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:mt-24 sm:px-6">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <SectionKicker>Program Pendidikan</SectionKicker>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
                Program Unggulan &amp; Ekstrakurikuler
              </h2>
            </div>
            <Link
              to="/layanan"
              className="group inline-flex w-fit items-center gap-2 text-sm font-bold text-brand-dark transition hover:text-brand"
            >
              Lihat Semua Program
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5" />
            </Link>
          </div>
        </Reveal>

        {layanan.length === 0 ? (
          <div className="mt-8">
            <EmptyState title="Belum ada program unggulan yang ditampilkan." />
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {layanan.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 90}>
                <Link
                  to={`/layanan/${item.slug}`}
                  className="card-elevated card-elevated-hover group relative flex h-full flex-col overflow-hidden rounded-2xl"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                    {item.gambar ? (
                      <img
                        src={item.gambar}
                        alt={item.nama}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.06]"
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
                      Pelajari Program
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* 6. 3 Berita Terbaru */}
      <section className="mt-16 border-y border-emerald-900/[0.07] bg-gradient-to-b from-[#edf8f3]/80 via-[#f5fbf8]/60 to-[#f8fbfa] py-16 sm:mt-24 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <SectionKicker>Kabar Terkini</SectionKicker>
                <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
                  Berita Terbaru
                </h2>
              </div>
              <Link
                to="/berita"
                className="group inline-flex w-fit items-center gap-2 text-sm font-bold text-brand-dark transition hover:text-brand"
              >
                Lihat Semua Berita
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5" />
              </Link>
            </div>
          </Reveal>

          {berita.length === 0 ? (
            <div className="mt-8">
              <EmptyState title="Belum ada berita yang diterbitkan." />
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {berita.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 90}>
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
                          className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.06]"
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
                      <h3 className="mt-2 text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-brand sm:text-xl">
                        <Link to={`/berita/${item.slug}`}>{item.judul}</Link>
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3 sm:text-[15px]">
                        {item.ringkasan}
                      </p>
                      <Link
                        to={`/berita/${item.slug}`}
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand"
                      >
                        Baca selengkapnya
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. 3 Agenda Mendatang */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:mt-24 sm:px-6">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <SectionKicker>Kalender Sekolah</SectionKicker>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
                Agenda Mendatang
              </h2>
            </div>
            <Link
              to="/agenda"
              className="group inline-flex w-fit items-center gap-2 text-sm font-bold text-brand-dark transition hover:text-brand"
            >
              Lihat Timeline Lengkap
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5" />
            </Link>
          </div>
        </Reveal>

        {agenda.length === 0 ? (
          <div className="mt-8">
            <EmptyState title="Belum ada agenda mendatang terjadwal." />
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {agenda.map((item, idx) => {
              const { day, month } = getDateParts(item.waktu_mulai);
              return (
                <Reveal key={item.id} delay={idx * 90}>
                  <div className="card-elevated card-elevated-hover group flex h-full min-w-0 items-start gap-3.5 rounded-2xl p-4 sm:gap-4 sm:p-6">
                    <div className="flex h-13 w-13 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#007d50] via-[#009b63] to-[#0ca678] text-white shadow-md shadow-brand/25 transition-transform duration-300 group-hover:scale-105 sm:h-15 sm:w-15">
                      <span className="font-display text-lg font-extrabold leading-none sm:text-xl">
                        {day}
                      </span>
                      <span className="mt-0.5 text-[10px] font-bold tracking-wider text-emerald-100 sm:text-[11px]">
                        {month}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-brand-dark">
                        {formatTanggal(item.waktu_mulai)}
                      </p>
                      <h3 className="mt-1 break-words text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-brand-dark sm:text-lg">
                        {item.nama_kegiatan}
                      </h3>
                      <p className="mt-2 flex items-start gap-1.5 text-sm font-medium text-slate-600">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                        <span className="min-w-0 break-words">{item.tempat}</span>
                      </p>
                      {item.keterangan && (
                        <p className="mt-1.5 break-words text-sm leading-relaxed text-slate-500 line-clamp-2">
                          {item.keterangan}
                        </p>
                      )}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>

      {/* 8. Banner Kontak Bawah (Gradasi Zamrud-Teal + Efek Glass Glow) */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:mt-24 sm:px-6">
        <Reveal>
          <div className="surface-gradient-dark relative overflow-hidden rounded-3xl border border-emerald-400/20 px-6 py-10 text-white shadow-xl shadow-emerald-950/15 sm:px-10 sm:py-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#0ca678]/30 blur-3xl"
            />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <SectionKicker light>Hubungi Kami</SectionKicker>
                <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Ada Pertanyaan Seputar Program atau PSB 2027/2028?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-emerald-100/90 sm:text-base">
                  Kirim pertanyaan atau pesan langsung kepada pengurus{" "}
                  {profil?.nama_singkat || "sekolah"} melalui halaman kontak
                  kami.
                </p>
              </div>
              <Link
                to="/kontak"
                className="group inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/95 px-6 py-3.5 text-sm font-bold text-[#053b28] shadow-lg backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:bg-white active:scale-[0.98] sm:w-auto sm:text-base"
              >
                <MessageSquare className="h-4 w-4" />
                Kirim Pesan Sekarang
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
