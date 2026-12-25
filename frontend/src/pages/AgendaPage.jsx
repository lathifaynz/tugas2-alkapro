import { useCallback, useEffect, useState } from "react";
import { Calendar, CheckCircle2, MapPin } from "lucide-react";
import { getAgendaList } from "../lib/api";
import { formatTanggalWaktu } from "../lib/format";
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

function AgendaCard({ item, selesai }) {
  const { day, month, year } = getDateParts(item.waktu_mulai);
  return (
    <div
      className={`card-elevated card-elevated-hover flex gap-5 rounded-3xl p-6 ${
        selesai ? "opacity-90" : ""
      }`}
    >
      <div
        className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl shadow-md ${
          selesai
            ? "bg-slate-200 text-slate-700"
            : "bg-brand text-white shadow-brand/25"
        }`}
      >
        <span className="font-display text-2xl font-extrabold leading-none">
          {day}
        </span>
        <span
          className={`mt-1 text-xs font-bold tracking-wider ${
            selesai ? "text-slate-600" : "text-emerald-100"
          }`}
        >
          {month}
        </span>
        <span className="text-[11px] opacity-80">{year}</span>
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-xl font-bold leading-snug text-slate-900">
          {item.nama_kegiatan}
        </h3>
        <p className="mt-1.5 text-sm font-semibold text-emerald-700">
          {formatTanggalWaktu(item.waktu_mulai)}
        </p>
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

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        {loading && <LoadingState label="Memuat agenda kegiatan..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadData} />}

        {!loading && !error && (
          <div className="space-y-14">
            <section>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                  <Calendar className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Agenda Akan Datang ({akanDatang.length})
                </h2>
              </div>

              {akanDatang.length === 0 ? (
                <div className="mt-6">
                  <EmptyState title="Belum ada agenda mendatang yang terjadwal." />
                </div>
              ) : (
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {akanDatang.map((item) => (
                    <AgendaCard key={item.id} item={item} selesai={false} />
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-200 text-slate-700">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Agenda Sudah Terlaksana ({selesai.length})
                </h2>
              </div>

              {selesai.length === 0 ? (
                <div className="mt-6">
                  <EmptyState title="Belum ada catatan agenda yang telah selesai." />
                </div>
              ) : (
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {selesai.map((item) => (
                    <AgendaCard key={item.id} item={item} selesai={true} />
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
