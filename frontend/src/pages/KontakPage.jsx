import { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { ApiError, kirimPesan } from "../lib/api";
import { usePageMeta } from "../hooks/usePageMeta";
import { useSite } from "../components/Layout";

const INITIAL_FORM = {
  nama: "",
  email: "",
  subjek: "",
  pesan: "",
};

function firstError(value) {
  if (!value) return "";
  return Array.isArray(value) ? value.join(" ") : String(value);
}

export default function KontakPage() {
  const { profil } = useSite();
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  usePageMeta(
    "Kontak",
    "Alamat, jam layanan, kontak resmi, dan formulir pesan SMP Muhammadiyah Al-Kautsar PK."
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setGeneralError("");
    setSuccessMsg("");

    try {
      await kirimPesan(form);
      setForm(INITIAL_FORM);
      setSuccessMsg(
        "Terima kasih! Pesan Anda berhasil dikirim dan telah tersimpan untuk ditindaklanjuti pengurus."
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 400 && err.data) {
        setFieldErrors(err.data);
      } else if (err instanceof ApiError && err.status === 429) {
        setGeneralError(
          "Terlalu banyak pengiriman pesan dalam satu jam. Silakan coba kembali beberapa saat lagi."
        );
      } else {
        setGeneralError(
          err.message || "Gagal mengirim pesan. Silakan coba lagi."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
          Hubungi Kami
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Kontak &amp; Kirim Pesan
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Punya pertanyaan seputar program sekolah, kegiatan, atau layanan
          informasi? Silakan hubungi kontak resmi atau kirim pesan melalui
          formulir di bawah ini.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        {/* Info Kontak */}
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-emerald-900">
              Informasi Sekretariat
            </h2>
            <ul className="mt-5 space-y-4 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <span className="block font-semibold text-slate-900">Alamat</span>
                  <span>{profil?.alamat || "Belum tersedia"}</span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <span className="block font-semibold text-slate-900">Telepon</span>
                  <span>{profil?.telepon || "Belum tersedia"}</span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <span className="block font-semibold text-slate-900">Email Resmi</span>
                  <span>{profil?.email || "Belum tersedia"}</span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <span className="block font-semibold text-slate-900">Jam Layanan</span>
                  <span>{profil?.jam_layanan || "Belum tersedia"}</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Formulir Kontak */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-3">
          <h2 className="text-lg font-bold text-emerald-900">Kirim Pesan</h2>
          <p className="mt-1 text-sm text-slate-500">
            Semua kolom wajib diisi. Pesan minimal 20 karakter.
          </p>

          {successMsg && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <span>{successMsg}</span>
            </div>
          )}

          {generalError && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {generalError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nama"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Nama Lengkap
                </label>
                <input
                  id="nama"
                  name="nama"
                  type="text"
                  value={form.nama}
                  onChange={handleChange}
                  placeholder="Nama Anda"
                  className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:ring-2 focus:outline-none ${
                    fieldErrors.nama
                      ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                      : "border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/20"
                  }`}
                />
                {fieldErrors.nama && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {firstError(fieldErrors.nama)}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Alamat Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="nama@email.com"
                  className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:ring-2 focus:outline-none ${
                    fieldErrors.email
                      ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                      : "border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/20"
                  }`}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {firstError(fieldErrors.email)}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="subjek"
                className="block text-sm font-semibold text-slate-700"
              >
                Subjek
              </label>
              <input
                id="subjek"
                name="subjek"
                type="text"
                value={form.subjek}
                onChange={handleChange}
                placeholder="Perihal pesan Anda"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:ring-2 focus:outline-none ${
                  fieldErrors.subjek
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/20"
                }`}
              />
              {fieldErrors.subjek && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {firstError(fieldErrors.subjek)}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="pesan"
                className="block text-sm font-semibold text-slate-700"
              >
                Pesan
              </label>
              <textarea
                id="pesan"
                name="pesan"
                rows={5}
                value={form.pesan}
                onChange={handleChange}
                placeholder="Tulis pertanyaan atau pesan Anda (minimal 20 karakter)..."
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:ring-2 focus:outline-none ${
                  fieldErrors.pesan
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/20"
                }`}
              />
              {fieldErrors.pesan && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {firstError(fieldErrors.pesan)}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-900 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Mengirim..." : "Kirim Pesan"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
