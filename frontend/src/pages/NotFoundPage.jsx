import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { usePageMeta } from "../hooks/usePageMeta";

export default function NotFoundPage({
  title = "Halaman Tidak Ditemukan",
  message = "Maaf, halaman atau konten yang Anda cari tidak tersedia atau telah dipindahkan.",
}) {
  usePageMeta("404 Halaman Tidak Ditemukan", message);

  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 pt-36 pb-24 text-center sm:px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
        <Compass className="h-8 w-8" />
      </div>
      <p className="mt-6 text-sm font-bold uppercase tracking-widest text-amber-600">
        Galat 404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 text-base text-slate-600">{message}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
        <Link
          to="/berita"
          className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Lihat Berita
        </Link>
      </div>
    </section>
  );
}
