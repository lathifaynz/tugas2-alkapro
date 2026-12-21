import { useCallback, useEffect, useState } from "react";
import { UserRound } from "lucide-react";
import { getPengurus, getProfil } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";

export default function ProfilPage() {
  const [profil, setProfil] = useState(null);
  const [pengurus, setPengurus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageMeta(
    "Profil",
    "Profil, sejarah, visi, misi, dan susunan pimpinan SMP Muhammadiyah Al-Kautsar Program Khusus."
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
          Profil Organisasi
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {profil?.nama}
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-500">
          {profil?.jenis} · {profil?.organisasi_induk}
        </p>
      </div>

      {/* Tentang & Sejarah */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="text-xl font-bold text-emerald-900">Tentang Kami</h2>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
            {profil?.tentang}
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="text-xl font-bold text-emerald-900">Sejarah Singkat</h2>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
            {profil?.sejarah}
          </p>
        </section>
      </div>

      {/* Visi & Misi */}
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="rounded-2xl bg-emerald-900 p-6 text-white sm:p-8 lg:col-span-2">
          <h2 className="text-xl font-bold text-amber-400">Visi</h2>
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-emerald-50">
            {profil?.visi}
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-3">
          <h2 className="text-xl font-bold text-emerald-900">Misi</h2>
          <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-slate-700 sm:text-base">
            {misiItems.map((misi, idx) => (
              <li key={idx}>{misi}</li>
            ))}
          </ol>
        </section>
      </div>

      {/* Susunan Pengurus / Pimpinan */}
      <section className="mt-14">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Struktur Pimpinan
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
            Pengurus &amp; Pimpinan Sekolah
          </h2>
        </div>

        {pengurus.length === 0 ? (
          <div className="mt-6">
            <EmptyState title="Data pengurus belum tersedia." />
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pengurus.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                {item.foto ? (
                  <img
                    src={item.foto}
                    alt={item.nama}
                    className="h-56 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-56 items-center justify-center bg-emerald-50 text-emerald-700">
                    <UserRound className="h-16 w-16" />
                  </div>
                )}
                <div className="p-5">
                  <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                    {item.jabatan}
                  </span>
                  <h3 className="mt-2.5 text-lg font-bold text-slate-900">
                    {item.nama}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    Periode: {item.periode}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
