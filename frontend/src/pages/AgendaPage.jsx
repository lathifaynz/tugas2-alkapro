import { useCallback, useEffect, useState } from "react";
import { Calendar, CheckCircle2, Clock, MapPin } from "lucide-react";
import { getAgendaList } from "../lib/api";
import { formatTanggalWaktu } from "../lib/format";
import { usePageMeta } from "../hooks/usePageMeta";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";

function AgendaCard({ item, selesai }) {
  return (
    <div
      className={`rounded-2xl border bg-white p-5 shadow-xs ${
        selesai ? "border-slate-200 opacity-90" : "border-emerald-200"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            selesai
              ? "bg-slate-100 text-slate-600"
              : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {selesai ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <Clock className="h-3.5 w-3.5" />
          )}
          {formatTanggalWaktu(item.waktu_mulai)}
        </span>
      </div>
      <h3 className="mt-3 text-lg font-bold text-slate-900">
        {item.nama_kegiatan}
      </h3>
      <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-600">
        <MapPin className="h-4 w-4 shrink-0 text-amber-600" />
        {item.tempat}
      </p>
      {item.keterangan && (
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          {item.keterangan}
        </p>
      )}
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
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
          Kalender Kegiatan
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Agenda Sekolah
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Informasi kegiatan yang akan berlangsung serta dokumentasi agenda yang
          telah terlaksana.
        </p>
      </div>

      {loading && <LoadingState label="Memuat agenda kegiatan..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadData} />}

      {!loading && !error && (
        <div className="mt-10 space-y-12">
          {/* Agenda Akan Datang */}
          <section>
            <div className="flex items-center gap-2.5">
              <Calendar className="h-5 w-5 text-emerald-700" />
              <h2 className="text-xl font-extrabold text-slate-900">
                Agenda Akan Datang ({akanDatang.length})
              </h2>
            </div>

            {akanDatang.length === 0 ? (
              <div className="mt-4">
                <EmptyState title="Belum ada agenda mendatang yang terjadwal." />
              </div>
            ) : (
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {akanDatang.map((item) => (
                  <AgendaCard key={item.id} item={item} selesai={false} />
                ))}
              </div>
            )}
          </section>

          {/* Agenda Sudah Terlaksana */}
          <section>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-slate-500" />
              <h2 className="text-xl font-extrabold text-slate-900">
                Agenda Sudah Terlaksana ({selesai.length})
              </h2>
            </div>

            {selesai.length === 0 ? (
              <div className="mt-4">
                <EmptyState title="Belum ada catatan agenda yang telah selesai." />
              </div>
            ) : (
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {selesai.map((item) => (
                  <AgendaCard key={item.id} item={item} selesai={true} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
