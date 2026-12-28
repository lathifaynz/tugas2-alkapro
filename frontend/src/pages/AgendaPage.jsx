import { useCallback, useEffect, useState } from "react";
import { Calendar, CheckCircle2, MapPin } from "lucide-react";
import { getAgendaList } from "../lib/api";
import { formatTanggal } from "../lib/format";
import { usePageMeta } from "../hooks/usePageMeta";
import PageHeader from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";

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

function AgendaTimelineItem({ item, selesai }) {
  const { day, month, year } = getDateParts(item.waktu_mulai);
  return (
    <div className="relative flex items-start pl-20 sm:pl-24">
      {/* Node Tanggal pada Garis Timeline */}
      <div
        className={`absolute top-2 left-0 flex h-14 w-14 flex-col items-center justify-center rounded-2xl border-4 border-white shadow-md sm:h-16 sm:w-16 ${
          selesai
            ? "bg-slate-200 text-slate-700"
            : "bg-brand text-white shadow-brand/25"
        }`}
      >
        <span className="font-display text-lg font-extrabold leading-none sm:text-xl">
          {day}
        </span>
        <span
          className={`mt-0.5 text-[10px] font-bold tracking-wider sm:text-[11px] ${
            selesai ? "text-slate-600" : "text-emerald-100"
          }`}
        >
          {month}
        </span>
        <span className="text-[9px] opacity-80 sm:text-[10px]">{year}</span>
      </div>

      {/* Kartu Detail Agenda */}
      <div
        className={`card-elevated card-elevated-hover flex-1 rounded-3xl p-5 sm:p-6 ${
          selesai ? "opacity-90" : ""
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold tracking-wide ${
              selesai
                ? "bg-slate-100 text-slate-600"
                : "bg-brand-soft text-brand-dark"
            }`}
          >
            {formatTanggal(item.waktu_mulai)}
          </span>
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              selesai
                ? "bg-slate-200/80 text-slate-600"
                : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
            }`}
          >
            {selesai ? "Terlaksana" : "Akan Datang"}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-extrabold leading-snug text-slate-900 sm:text-xl">
          {item.nama_kegiatan}
        </h3>

        <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-600">
          <MapPin className="h-4 w-4 shrink-0 text-amber-600" />
          {item.tempat}
        </p>

        {item.keterangan && (
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            {item.keterangan}
          </p>
        )}
      </div>
    </div>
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

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        {loading && <LoadingState label="Memuat agenda kegiatan..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadData} />}

        {!loading && !error && (
          <div className="space-y-16">
            {/* Timeline Agenda Akan Datang */}
            <section>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                  <Calendar className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-widest text-brand-dark">
                    Jadwal Mendatang
                  </p>
                  <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    Agenda Akan Datang ({akanDatang.length})
                  </h2>
                </div>
              </div>

              {akanDatang.length === 0 ? (
                <div className="mt-6">
                  <EmptyState title="Belum ada agenda mendatang yang terjadwal." />
                </div>
              ) : (
                <div className="relative mt-8 space-y-6 before:absolute before:top-6 before:bottom-6 before:left-7 before:w-0.5 before:bg-gradient-to-b before:from-brand before:via-brand/45 before:to-brand/15 sm:before:left-8">
                  {akanDatang.map((item) => (
                    <AgendaTimelineItem
                      key={item.id}
                      item={item}
                      selesai={false}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Timeline Agenda Sudah Terlaksana */}
            <section>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-200 text-slate-700">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-widest text-slate-500">
                    Riwayat Kegiatan
                  </p>
                  <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    Agenda Sudah Terlaksana ({selesai.length})
                  </h2>
                </div>
              </div>

              {selesai.length === 0 ? (
                <div className="mt-6">
                  <EmptyState title="Belum ada catatan agenda yang telah selesai." />
                </div>
              ) : (
                <div className="relative mt-8 space-y-6 before:absolute before:top-6 before:bottom-6 before:left-7 before:w-0.5 before:bg-gradient-to-b before:from-slate-400 before:via-slate-300 before:to-slate-200 sm:before:left-8">
                  {selesai.map((item) => (
                    <AgendaTimelineItem
                      key={item.id}
                      item={item}
                      selesai={true}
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
