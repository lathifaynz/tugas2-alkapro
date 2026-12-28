import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpenText,
  CheckCircle2,
  Layers,
  Sparkles,
  Star,
} from "lucide-react";
import { ApiError, getLayananDetail } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import PageHeader from "../components/PageHeader";
import { ErrorState, LoadingState } from "../components/StateViews";
import { Reveal, SectionKicker } from "../components/Reveal";
import NotFoundPage from "./NotFoundPage";

function parseDeskripsiSections(raw = "") {
  const normalized = (raw || "").replace(/\r\n/g, "\n");
  if (!normalized || !normalized.includes("## ")) return null;

  const chunks = normalized.split(/^## /m).filter((c) => c.trim());
  return chunks.map((chunk) => {
    const lines = chunk.split("\n");
    const heading = lines[0].trim();
    const bodyLines = lines.slice(1).map((l) => l.trim());

    const cards = [];
    const steps = [];
    const pills = [];
    const paragraphs = [];
    let cta = null;

    if (heading.toLowerCase().startsWith("penutup")) {
      const joined = bodyLines.filter(Boolean).join(" ");
      const [ctaTitle, ctaDesc] = joined.split("::").map((s) => s.trim());
      cta = { title: ctaTitle || heading, description: ctaDesc || "" };
    } else {
      for (const line of bodyLines) {
        if (!line) continue;
        const stepMatch = line.match(/^(\d{2})\.\s*(.+?)\s*::\s*(.+)$/);
        const cardMatch = line.match(/^[-•]\s*(.+?)\s*::\s*(.+)$/);
        const pillMatch = line.match(/^\*\s*(.+)$/);

        if (stepMatch) {
          steps.push({
            nomor: stepMatch[1],
            judul: stepMatch[2].trim(),
            deskripsi: stepMatch[3].trim(),
          });
        } else if (cardMatch) {
          cards.push({
            judul: cardMatch[1].trim(),
            deskripsi: cardMatch[2].trim(),
          });
        } else if (pillMatch) {
          pills.push(pillMatch[1].trim());
        } else {
          paragraphs.push(line);
        }
      }
    }

    return { heading, paragraphs, cards, steps, pills, cta };
  });
}

export default function LayananDetailPage() {
  const { slug } = useParams();
  const [layanan, setLayanan] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageMeta(
    layanan ? layanan.nama : "Detail Program",
    layanan?.ringkasan || "Detail program SMP Muhammadiyah Al-Kautsar PK."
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
        setError(err.message || "Gagal memuat detail program.");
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
      <div className="pt-28">
        <LoadingState label="Memuat detail program..." />
      </div>
    );
  }
  if (notFound) {
    return (
      <NotFoundPage
        title="Program Tidak Ditemukan"
        message="Program atau layanan dengan alamat tersebut tidak ditemukan."
      />
    );
  }
  if (error) {
    return (
      <div className="pt-28">
        <ErrorState message={error} onRetry={loadData} />
      </div>
    );
  }

  const sections = parseDeskripsiSections(layanan.deskripsi);

  return (
    <div>
      {/* 1. Hero Section */}
      <PageHeader
        eyebrow="Program Unggulan"
        title={layanan.nama}
        description={layanan.ringkasan}
      >
        <a
          href="#tentang-program"
          className="btn-brand-gradient group inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white sm:w-auto"
        >
          Kenali Program Kami
          <ArrowDown className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
        </a>
      </PageHeader>

      <div
        id="tentang-program"
        className="mx-auto max-w-6xl scroll-mt-24 space-y-12 px-4 py-10 sm:px-6 sm:py-14"
      >
        <Reveal>
          <Link
            to="/layanan"
            className="btn-glass group inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-brand-dark"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
            Kembali ke Daftar Program
          </Link>
        </Reveal>

        {/* Gambar Utama Program dalam Bingkai Frosted Glass */}
        {layanan.gambar && (
          <Reveal delay={60}>
            <div className="glass-panel group rounded-3xl p-2 sm:p-2.5">
              <div className="overflow-hidden rounded-2xl bg-slate-100">
                <img
                  src={layanan.gambar}
                  alt={layanan.nama}
                  className="max-h-[460px] w-full object-cover transition duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </div>
          </Reveal>
        )}

        {/* Render Terstruktur dengan Animasi B (Hover) + C (Mengalir) */}
        {sections ? (
          <div className="space-y-12">
            {sections.map((sec, sIdx) => {
              // CTA / Penutup Banner
              if (sec.cta) {
                return (
                  <Reveal key={sIdx}>
                    <section className="surface-gradient-dark relative overflow-hidden rounded-3xl border border-emerald-400/20 px-6 py-10 text-white shadow-xl shadow-emerald-950/15 sm:px-12 sm:py-14">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-20 -right-16 h-60 w-60 rounded-full bg-[#0ca678]/30 blur-3xl"
                      />
                      <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                        <div className="max-w-2xl">
                          <SectionKicker light>
                            SMP Muhammadiyah Al-Kautsar PK Kartasura
                          </SectionKicker>
                          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                            {sec.cta.title}
                          </h2>
                          {sec.cta.description && (
                            <p className="mt-3 text-sm leading-relaxed text-emerald-100/90 sm:text-base">
                              {sec.cta.description}
                            </p>
                          )}
                        </div>
                        <Link
                          to="/kontak"
                          className="group inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/95 px-7 py-3.5 text-sm font-bold text-[#053b28] shadow-lg backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:bg-white active:scale-[0.98] sm:w-auto sm:text-base"
                        >
                          Hubungi Sekolah
                          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5" />
                        </Link>
                      </div>
                    </section>
                  </Reveal>
                );
              }

              // Kartu Keunggulan (2x2 Grid)
              if (sec.cards.length > 0) {
                return (
                  <section key={sIdx}>
                    <Reveal>
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#009b63] to-[#0ca678] text-white shadow-md shadow-brand/20">
                          <Award className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                          {sec.heading}
                        </h2>
                      </div>
                      {sec.paragraphs.map((p, idx) => (
                        <p key={idx} className="mt-3 max-w-3xl text-sm text-slate-600 sm:text-base">
                          {p}
                        </p>
                      ))}
                    </Reveal>
                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                      {sec.cards.map((card, cIdx) => (
                        <Reveal key={cIdx} delay={cIdx * 80}>
                          <div className="card-elevated card-elevated-hover group relative flex h-full items-start gap-4 overflow-hidden rounded-2xl p-5 sm:p-6">
                            <span
                              aria-hidden="true"
                              className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#007d50] via-[#009b63] to-[#0ca678] transition-transform duration-300 ease-out group-hover:scale-x-100"
                            />
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#009b63] to-[#0ca678] text-white shadow-sm shadow-brand/25 transition-transform duration-300 group-hover:scale-105">
                              <CheckCircle2 className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-base font-extrabold text-slate-950 transition-colors group-hover:text-brand-dark sm:text-lg">
                                {card.judul}
                              </h3>
                              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                                {card.deskripsi}
                              </p>
                            </div>
                          </div>
                        </Reveal>
                      ))}
                    </div>
                  </section>
                );
              }

              // Metode / Materi Pembelajaran (Step Cards 01 - 05)
              if (sec.steps.length > 0) {
                return (
                  <Reveal key={sIdx}>
                    <section className="rounded-3xl border border-emerald-900/[0.08] bg-gradient-to-b from-[#edf8f3]/80 via-[#f5fbf8]/60 to-white p-6 sm:p-10">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#009b63] to-[#0ca678] text-white shadow-md shadow-brand/20">
                          <Layers className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                          {sec.heading}
                        </h2>
                      </div>
                      {sec.paragraphs.map((p, idx) => (
                        <p key={idx} className="mt-3 max-w-3xl text-sm text-slate-600 sm:text-base">
                          {p}
                        </p>
                      ))}
                      <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {sec.steps.map((step, stepIdx) => (
                          <Reveal key={step.nomor} delay={stepIdx * 80}>
                            <div className="card-elevated card-elevated-hover group relative flex h-full flex-col overflow-hidden rounded-2xl p-5 sm:p-6">
                              <span
                                aria-hidden="true"
                                className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#007d50] via-[#009b63] to-[#0ca678] transition-transform duration-300 ease-out group-hover:scale-x-100"
                              />
                              <span className="font-display inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#009b63] to-[#0ca678] text-base font-extrabold text-white shadow-sm shadow-brand/25 transition-transform duration-300 group-hover:scale-105">
                                {step.nomor}
                              </span>
                              <h3 className="mt-4 text-lg font-bold text-slate-950 transition-colors group-hover:text-brand-dark sm:text-xl">
                                {step.judul}
                              </h3>
                              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                                {step.deskripsi}
                              </p>
                            </div>
                          </Reveal>
                        ))}
                      </div>
                    </section>
                  </Reveal>
                );
              }

              // Program Spesial / Daftar Ekskul (Feature Pills/Cards)
              if (sec.pills.length > 0) {
                return (
                  <Reveal key={sIdx}>
                    <section className="card-elevated rounded-2xl p-6 sm:p-10">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#009b63] to-[#0ca678] text-white shadow-md shadow-brand/20">
                          <Sparkles className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                          {sec.heading}
                        </h2>
                      </div>
                      {sec.paragraphs.map((p, idx) => (
                        <p key={idx} className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
                          {p}
                        </p>
                      ))}
                      <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                        {sec.pills.map((pill, pIdx) => (
                          <Reveal key={pIdx} delay={Math.min(pIdx * 45, 320)}>
                            <div className="card-elevated-hover flex h-full items-center gap-3 rounded-xl border border-brand/20 bg-brand-tint/85 px-4 py-3.5 text-sm font-bold text-slate-900 sm:text-[15px]">
                              <Star className="h-4 w-4 shrink-0 text-brand" />
                              <span>{pill}</span>
                            </div>
                          </Reveal>
                        ))}
                      </div>
                    </section>
                  </Reveal>
                );
              }

              // Seksi Paragraf Umum (Tentang Program)
              return (
                <Reveal key={sIdx}>
                  <section className="card-elevated rounded-2xl p-6 sm:p-10">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#009b63] to-[#0ca678] text-white shadow-md shadow-brand/20">
                        <BookOpenText className="h-5 w-5" />
                      </div>
                      <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                        {sec.heading}
                      </h2>
                    </div>
                    <div className="mt-5 space-y-4 text-[15px] leading-8 text-slate-700 sm:text-base">
                      {sec.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </section>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <Reveal>
            <div className="card-elevated rounded-2xl p-6 sm:p-10">
              <h2 className="text-2xl font-extrabold text-slate-950">
                Deskripsi Program
              </h2>
              <div className="mt-5 whitespace-pre-line text-base leading-8 text-slate-700">
                {layanan.deskripsi}
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </div>
  );
}
