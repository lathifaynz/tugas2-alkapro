import { useState } from "react";
import { CheckCircle2, Clock, ExternalLink, Mail, MapPin, Phone, Send } from "lucide-react";
import { ApiError, kirimPesan } from "../lib/api";
import { formatJamLayanan } from "../lib/format";
import { usePageMeta } from "../hooks/usePageMeta";
import { useSite } from "../components/Layout";
import PageHeader from "../components/PageHeader";
import { Reveal } from "../components/Reveal";

const GMAPS_EMBED_URL =
  "https://maps.google.com/maps?q=SMP%20Muhammadiyah%20Al-Kautsar%20PK%20Kartasura&t=&z=16&ie=UTF8&iwloc=&output=embed";
const GMAPS_LINK_URL =
  "https://www.google.com/maps/search/?api=1&query=SMP+Muhammadiyah+Al-Kautsar+PK+Kartasura";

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
    <div>
      <PageHeader
        eyebrow="Hubungi Kami"
        title="Kontak & Kirim Pesan"
        description="Punya pertanyaan seputar program sekolah, kegiatan, atau pendaftaran siswa baru? Kirim pesan langsung melalui formulir di bawah ini."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Info Kontak */}
          <Reveal direction="left" className="space-y-6 lg:col-span-2">
            <div className="surface-gradient-dark relative overflow-hidden rounded-3xl border border-emerald-400/20 p-6 text-white shadow-xl shadow-emerald-950/15 sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#0ca678]/25 blur-3xl"
              />
              <div className="relative">
                <h2 className="text-2xl font-extrabold text-white">
                  Informasi
                </h2>
                <p className="mt-2 text-sm text-emerald-100/85">
                  Alamat dan jam operasional SMP Muhammadiyah Al-Kautsar PK Kartasura.
                </p>

                <ul className="mt-7 space-y-5 text-[15px] text-emerald-50">
                  <li className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-emerald-300">
                        Alamat
                      </span>
                      <span className="mt-0.5 block leading-relaxed">
                        {profil?.alamat || "Belum tersedia"}
                      </span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-emerald-300">
                        Hotline Admin
                      </span>
                      {profil?.telepon && /\d{6,}/.test(profil.telepon) ? (
                        <a
                          href={`https://wa.me/${profil.telepon.replace(/\D/g, "").replace(/^0/, "62")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-0.5 block font-semibold text-white underline-offset-4 hover:underline"
                        >
                          {profil.telepon}
                        </a>
                      ) : (
                        <span className="mt-0.5 block">
                          {profil?.telepon || "Belum tersedia"}
                        </span>
                      )}
                    </div>
                  </li>
                  {profil?.email && (
                    <li className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                        <Mail className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="block text-xs font-bold uppercase tracking-wider text-emerald-300">
                          Email Resmi
                        </span>
                        <span className="mt-0.5 block">{profil.email}</span>
                      </div>
                    </li>
                  )}
                  <li className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-emerald-300">
                        Jam Layanan
                      </span>
                      <span className="mt-0.5 block whitespace-pre-line leading-relaxed">
                        {formatJamLayanan(profil?.jam_layanan) || "Belum tersedia"}
                      </span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>

            {/* Peta Lokasi Google Maps */}
            <div className="card-elevated overflow-hidden rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 pb-3">
                <h3 className="text-base font-extrabold text-slate-900">
                  Lokasi Sekolah
                </h3>
                <a
                  href={GMAPS_LINK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline"
                >
                  Buka Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <iframe
                  title="Peta Lokasi SMP Muhammadiyah Al-Kautsar PK Kartasura"
                  src={GMAPS_EMBED_URL}
                  className="h-56 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </Reveal>

          {/* Formulir Kontak */}
          <Reveal direction="right" delay={80} className="lg:col-span-3">
            <div className="card-elevated rounded-2xl p-6 sm:p-10">
            <h2 className="text-2xl font-extrabold text-emerald-950">
              Kirim Pesan
            </h2>
            <p className="mt-1.5 text-[15px] text-slate-500">
              Semua kolom wajib diisi. Isi pesan minimal 20 karakter.
            </p>

            {successMsg && (
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-[15px] font-medium text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <span>{successMsg}</span>
              </div>
            )}

            {generalError && (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-[15px] font-medium text-red-800">
                {generalError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="nama"
                    className="block text-sm font-bold text-slate-700"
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
                    className={`mt-2 w-full rounded-xl border px-4 py-3 text-base focus:ring-2 focus:outline-none ${
                      fieldErrors.nama
                        ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                        : "border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/20"
                    }`}
                  />
                  {fieldErrors.nama && (
                    <p className="mt-1.5 text-sm font-medium text-red-600">
                      {firstError(fieldErrors.nama)}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-bold text-slate-700"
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
                    className={`mt-2 w-full rounded-xl border px-4 py-3 text-base focus:ring-2 focus:outline-none ${
                      fieldErrors.email
                        ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                        : "border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/20"
                    }`}
                  />
                  {fieldErrors.email && (
                    <p className="mt-1.5 text-sm font-medium text-red-600">
                      {firstError(fieldErrors.email)}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="subjek"
                  className="block text-sm font-bold text-slate-700"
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
                  className={`mt-2 w-full rounded-xl border px-4 py-3 text-base focus:ring-2 focus:outline-none ${
                    fieldErrors.subjek
                      ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                      : "border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/20"
                  }`}
                />
                {fieldErrors.subjek && (
                  <p className="mt-1.5 text-sm font-medium text-red-600">
                    {firstError(fieldErrors.subjek)}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pesan"
                  className="block text-sm font-bold text-slate-700"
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
                  className={`mt-2 w-full rounded-xl border px-4 py-3 text-base focus:ring-2 focus:outline-none ${
                    fieldErrors.pesan
                      ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                      : "border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/20"
                  }`}
                />
                {fieldErrors.pesan && (
                  <p className="mt-1.5 text-sm font-medium text-red-600">
                    {firstError(fieldErrors.pesan)}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-brand-gradient inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-base font-bold text-white disabled:opacity-60 sm:w-auto"
              >
                <Send className="h-5 w-5" />
                {submitting ? "Mengirim..." : "Kirim Pesan"}
              </button>
            </form>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
