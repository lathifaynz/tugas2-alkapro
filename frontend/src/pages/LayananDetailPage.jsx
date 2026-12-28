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
          className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-brand/25 transition hover:-translate-y-0.5 hover:bg-brand-dark"
        >
          Kenali Program Kami
          <ArrowDown className="h-4 w-4" />
        </a>
      </PageHeader>

      <div
        id="tentang-program"
        className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6"
      >
        <Link
          to="/layanan"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-brand-dark shadow-2xs transition hover:bg-brand-soft"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Program
        </Link>

        {/* Gambar Utama Program */}
        {layanan.gambar && (
          <div className="overflow-hidden rounded-3xl shadow-lg ring-1 ring-slate-900/5">
            <img
              src={layanan.gambar}
              alt={layanan.nama}
              className="max-h-[460px] w-full object-cover"
            />
          </div>
        )}

        {/* Render Terstruktur jika memakai heading ## , atau fallback paragraf rapi */}
        {sections ? (
          <div className="space-y-12">
            {sections.map((sec, sIdx) => {
              // CTA / Penutup Banner
              if (sec.cta) {
                return (
                  <section
                    key={sIdx}
                    className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-darker via-brand-dark to-brand px-7 py-12 text-white shadow-xl shadow-brand/20 sm:px-12 sm:py-14"
                  >
                    <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                      <div className="max-w-2xl">
                        <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-200">
                          SMP Muhammadiyah Al-Kautsar PK Kartasura
                        </p>
                        <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                          {sec.cta.title}
                        </h2>
                        {sec.cta.description && (
                          <p className="mt-3 text-base leading-relaxed text-emerald-50/95">
                            {sec.cta.description}
                          </p>
                        )}
                      </div>
                      <Link
                        to="/kontak"
                        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-extrabold text-brand-darker shadow-lg transition hover:bg-brand-soft"
                      >
                        Hubungi Sekolah
                        <ArrowRight className="h-5 w-5" />
                      </Link>
                    </div>
                  </section>
                );
              }

              // Kartu Keunggulan (2x2 Grid)
              if (sec.cards.length > 0) {
                return (
                  <section key={sIdx}>
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                        <Award className="h-6 w-6" />
                      </div>
                      <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                        {sec.heading}
                      </h2>
                    </div>
                    {sec.paragraphs.map((p, idx) => (
                      <p key={idx} className="mt-3 max-w-3xl text-base text-slate-600">
                        {p}
                      </p>
                    ))}
                    <div className="mt-6 grid gap-6 sm:grid-cols-2">
                      {sec.cards.map((card, cIdx) => (
                        <div
                          key={cIdx}
                          className="card-elevated card-elevated-hover flex items-start gap-4 rounded-3xl p-6"
                        >
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-sm shadow-brand/25">
                            <CheckCircle2 className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="text-lg font-extrabold text-slate-950">
                              {card.judul}
                            </h3>
                            <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600">
                              {card.deskripsi}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              }

              // Metode Pembelajaran (Step Cards 01 - 05)
              if (sec.steps.length > 0) {
                return (
                  <section
                    key={sIdx}
                    className="rounded-3xl border border-brand/15 bg-gradient-to-b from-brand-tint to-white p-7 sm:p-10"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                        <Layers className="h-6 w-6" />
                      </div>
                      <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                        {sec.heading}
                      </h2>
                    </div>
                    {sec.paragraphs.map((p, idx) => (
                      <p key={idx} className="mt-3 max-w-3xl text-base text-slate-600">
                        {p}
                      </p>
                    ))}
                    <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {sec.steps.map((step) => (
                        <div
                          key={step.nomor}
                          className="card-elevated card-elevated-hover flex flex-col rounded-3xl p-6"
                        >
                          <span className="font-display inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-lg font-extrabold text-brand">
                            {step.nomor}
                          </span>
                          <h3 className="mt-4 text-xl font-bold text-slate-950">
                            {step.judul}
                          </h3>
                          <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
                            {step.deskripsi}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              }

              // Program Spesial (Feature Pills/Cards)
              if (sec.pills.length > 0) {
                return (
                  <section key={sIdx} className="card-elevated rounded-3xl p-7 sm:p-10">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                        <Sparkles className="h-6 w-6" />
                      </div>
                      <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                        {sec.heading}
                      </h2>
                    </div>
                    {sec.paragraphs.map((p, idx) => (
                      <p key={idx} className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
                        {p}
                      </p>
                    ))}
                    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {sec.pills.map((pill, pIdx) => (
                        <div
                          key={pIdx}
                          className="flex items-center gap-3 rounded-2xl border border-brand/20 bg-brand-tint/80 px-5 py-4 font-bold text-slate-900"
                        >
                          <Star className="h-5 w-5 shrink-0 text-brand" />
                          <span>{pill}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              }

              // Seksi Paragraf Umum (Tentang Program)
              return (
                <section key={sIdx} className="card-elevated rounded-3xl p-7 sm:p-10">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                      <BookOpenText className="h-6 w-6" />
                    </div>
                    <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                      {sec.heading}
                    </h2>
                  </div>
                  <div className="mt-5 space-y-4 text-base leading-8 text-slate-700">
                    {sec.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="card-elevated rounded-3xl p-7 sm:p-10">
            <h2 className="text-2xl font-extrabold text-slate-950">
              Deskripsi Program
            </h2>
            <div className="mt-5 whitespace-pre-line text-base leading-8 text-slate-700">
              {layanan.deskripsi}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
