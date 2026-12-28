import { useCallback, useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { getAgendaList } from "../lib/api";
import { formatTanggal } from "../lib/format";
import { usePageMeta } from "../hooks/usePageMeta";
import PageHeader from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { Reveal, SectionKicker } from "../components/Reveal";

function getDateParts(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return { day: "--", month: "---", year: "" };
  return {
    day: String(d.getDate()).padStart(2, "0"),
    month: new Intl.DateTimeFormat("id-ID", { month: "short" })
      .format(d)
      .toUpperCase(),
    year: String(d.getFullYear()),
  };
}

function AgendaTimelineItem({ item, selesai, index }) {
  const { day, month, year } = getDateParts(item.waktu_mulai);
  return (
    <Reveal delay={Math.min(index * 70, 320)}>
      <div className="group relative flex items-start pl-16 sm:pl-24">
        {/* Node Tanggal pada Garis Timeline */}
        <div
          className={`absolute top-2 left-0 flex h-12 w-12 flex-col items-center justify-center rounded-xl border-4 border-[#f8fbfa] shadow-md transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16 sm:rounded-2xl ${
            selesai
              ? "bg-slate-200 text-slate-700"
              : "bg-gradient-to-br from-[#007d50] via-[#009b63] to-[#0ca678] text-white shadow-brand/25"
          }`}
        >
          <span className="font-display text-base font-extrabold leading-none sm:text-xl">
            {day}
          </span>
          <span
            className={`mt-0.5 text-[9px] font-bold tracking-wider sm:text-[11px] ${
              selesai ? "text-slate-600" : "text-emerald-100"
            }`}
          >
            {month}
          </span>
          <span className="hidden text-[10px] opacity-80 sm:block">{year}</span>
        </div>

        {/* Kartu Detail Agenda */}
        <div
          className={`card-elevated card-elevated-hover flex-1 rounded-2xl p-4 sm:p-6 ${
            selesai ? "opacity-90" : ""
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-xs font-bold tracking-wide ${
                selesai ? "text-slate-500" : "text-brand-dark"
              }`}
            >
              {formatTanggal(item.waktu_mulai)}
            </span>
            <span
              className={`inline-block rounded-md px-2.5 py-0.5 text-[11px] font-bold ${
                selesai
                  ? "bg-slate-100 text-slate-600"
                  : "bg-brand-soft text-brand-dark"
              }`}
            >
              {selesai ? "Terlaksana" : "Akan Datang"}
            </span>
          </div>

          <h3 className="mt-2 text-base font-bold leading-snug text-slate-900 sm:text-xl">
            {item.nama_kegiatan}
          </h3>

          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-600">
            <MapPin className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{item.tempat}</span>
          </p>

          {item.keterangan && (
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              {item.keterangan}
            </p>
          )}
        </div>
      </div>
    </Reveal>
  );
}

export default function AgendaPage() {
  const [akanDatang, setAkanDatang] = useState([]);
  const [selesai, setSelesai] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageMeta(
    "Agenda",
    "Jadwal agenda mendatang dan kegiatan yang sudah terlaksana di SMP Muhammadiyah Al-Kautsar PK."
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [upcoming, past] = await Promise.all([
        getAgendaList("akan-datang"),
        getAgendaList("selesai"),
      ]);
      setAkanDatang(Array.isArray(upcoming) ? upcoming : []);
      setSelesai(Array.isArray(past) ? past : []);
    } catch (err) {
      setError(err.message || "Gagal memuat agenda kegiatan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div>
      <PageHeader
        eyebrow="Kalender Kegiatan"
        title="Agenda Sekolah"
        description="Jadwal kegiatan yang akan berlangsung serta catatan agenda yang telah terlaksana."
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        {loading && <LoadingState label="Memuat agenda kegiatan..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadData} />}

        {!loading && !error && (
          <div className="space-y-16">
            {/* Timeline Agenda Akan Datang */}
            <section>
              <Reveal>
                <SectionKicker>Jadwal Mendatang</SectionKicker>
                <h2 className="mt-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Agenda Akan Datang ({akanDatang.length})
                </h2>
              </Reveal>

              {akanDatang.length === 0 ? (
                <div className="mt-6">
                  <EmptyState title="Belum ada agenda mendatang yang terjadwal." />
                </div>
              ) : (
                <div className="relative mt-8 space-y-5 before:absolute before:top-6 before:bottom-6 before:left-6 before:w-0.5 before:bg-gradient-to-b before:from-brand before:via-brand/45 before:to-brand/15 sm:space-y-6 sm:before:left-8">
                  {akanDatang.map((item, idx) => (
                    <AgendaTimelineItem
                      key={item.id}
                      item={item}
                      selesai={false}
                      index={idx}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Timeline Agenda Sudah Terlaksana */}
            <section>
              <Reveal>
                <SectionKicker>Riwayat Kegiatan</SectionKicker>
                <h2 className="mt-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Agenda Sudah Terlaksana ({selesai.length})
                </h2>
              </Reveal>

              {selesai.length === 0 ? (
                <div className="mt-6">
                  <EmptyState title="Belum ada catatan agenda yang telah selesai." />
                </div>
              ) : (
                <div className="relative mt-8 space-y-5 before:absolute before:top-6 before:bottom-6 before:left-6 before:w-0.5 before:bg-gradient-to-b before:from-slate-400 before:via-slate-300 before:to-slate-200 sm:space-y-6 sm:before:left-8">
                  {selesai.map((item, idx) => (
                    <AgendaTimelineItem
                      key={item.id}
                      item={item}
                      selesai={true}
                      index={idx}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
