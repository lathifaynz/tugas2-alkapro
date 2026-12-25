import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  Edit3,
  ImagePlus,
  LogOut,
  Mail,
  Newspaper,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  ApiError,
  createKelolaBerita,
  deleteKelolaBerita,
  getKelolaBerita,
  getKelolaPesan,
  tandaiPesanDibaca,
  updateKelolaBerita,
} from "../lib/api";
import { clearAuthSession, getAuthUser } from "../lib/auth";
import { formatTanggalWaktu, toDatetimeLocalValue } from "../lib/format";
import { usePageMeta } from "../hooks/usePageMeta";
import PageHeader from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

function firstError(value) {
  if (!value) return "";
  return Array.isArray(value) ? value.join(" ") : String(value);
}

const EMPTY_FORM = {
  judul: "",
  ringkasan: "",
  isi: "",
  status: "terbit",
  tanggal_terbit: "",
};

export default function KelolaPage() {
  const navigate = useNavigate();
  const user = getAuthUser();

  const [activeTab, setActiveTab] = useState("berita");
  const [beritaList, setBeritaList] = useState([]);
  const [pesanList, setPesanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  usePageMeta(
    "Dashboard Pengurus",
    "Pengelolaan berita dan pesan masuk SMP Muhammadiyah Al-Kautsar PK."
  );

  const handleAuthError = useCallback(
    (err) => {
      if (err instanceof ApiError && err.status === 401) {
        clearAuthSession();
        navigate("/masuk", { replace: true });
        return true;
      }
      return false;
    },
    [navigate]
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [beritaData, pesanData] = await Promise.all([
        getKelolaBerita(),
        getKelolaPesan(),
      ]);
      setBeritaList(Array.isArray(beritaData) ? beritaData : []);
      setPesanList(Array.isArray(pesanData) ? pesanData : []);
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(err.message || "Gagal memuat data dashboard.");
      }
    } finally {
      setLoading(false);
    }
  }, [handleAuthError]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = () => {
    clearAuthSession();
    navigate("/masuk", { replace: true });
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      tanggal_terbit: toDatetimeLocalValue(new Date().toISOString()),
    });
    setImageFile(null);
    setImagePreview("");
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setForm({
      judul: item.judul || "",
      ringkasan: item.ringkasan || "",
      isi: item.isi || "",
      status: item.status || "draf",
      tanggal_terbit: toDatetimeLocalValue(item.tanggal_terbit),
    });
    setImageFile(null);
    setImagePreview(item.gambar_sampul || "");
    setFormErrors({});
    setModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFormErrors((prev) => ({
        ...prev,
        gambar_sampul: "Ukuran gambar maksimal 4 MB.",
      }));
      e.target.value = "";
      return;
    }
    setFormErrors((prev) => ({ ...prev, gambar_sampul: "" }));
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSaveBerita = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormErrors({});
    setFeedback("");

    try {
      const fd = new FormData();
      fd.append("judul", form.judul);
      fd.append("ringkasan", form.ringkasan);
      fd.append("isi", form.isi);
      fd.append("status", form.status);
      if (form.tanggal_terbit) {
        fd.append("tanggal_terbit", new Date(form.tanggal_terbit).toISOString());
      }
      if (imageFile) {
        fd.append("gambar_sampul", imageFile);
      }

      if (editingId) {
        await updateKelolaBerita(editingId, fd);
        setFeedback("Berita berhasil diperbarui.");
      } else {
        await createKelolaBerita(fd);
        setFeedback("Berita baru berhasil ditambahkan.");
      }

      setModalOpen(false);
      await loadAll();
    } catch (err) {
      if (handleAuthError(err)) return;
      if (err instanceof ApiError && err.status === 400 && err.data) {
        setFormErrors(err.data);
      } else {
        setFormErrors({
          non_field_errors: err.message || "Gagal menyimpan berita.",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBerita = async (item) => {
    if (!window.confirm(`Hapus berita "${item.judul}"?`)) return;
    setFeedback("");
    try {
      await deleteKelolaBerita(item.id);
      setFeedback("Berita berhasil dihapus.");
      setBeritaList((prev) => prev.filter((b) => b.id !== item.id));
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(err.message || "Gagal menghapus berita.");
      }
    }
  };

  const handleMarkRead = async (pesan) => {
    setFeedback("");
    try {
      const updated = await tandaiPesanDibaca(pesan.id);
      setPesanList((prev) =>
        prev.map((p) => (p.id === pesan.id ? { ...p, ...updated } : p))
      );
      setFeedback(`Pesan dari ${pesan.nama} ditandai sudah dibaca.`);
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(err.message || "Gagal memperbarui status pesan.");
      }
    }
  };

  const unreadCount = pesanList.filter((p) => !p.sudah_dibaca).length;

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard Pengurus"
        title="Kelola Konten Website"
        description={`Masuk sebagai ${user?.username || "Staf"} — kelola berita, draf, unggah foto, dan pesan masuk masyarakat.`}
      >
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white px-5 py-3 text-sm font-bold text-red-700 shadow-sm transition hover:bg-red-600 hover:text-white hover:border-red-600"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {feedback && (
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-[15px] font-semibold text-emerald-900">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback("")}
              className="text-emerald-700 hover:text-emerald-950"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Tab Navigasi */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab("berita")}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[15px] font-bold transition ${
                activeTab === "berita"
                  ? "bg-brand text-white shadow-sm"
                  : "text-slate-600 hover:text-brand"
              }`}
            >
              <Newspaper className="h-4 w-4" />
              Berita ({beritaList.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("pesan")}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[15px] font-bold transition ${
                activeTab === "pesan"
                  ? "bg-brand text-white shadow-sm"
                  : "text-slate-600 hover:text-brand"
              }`}
            >
              <Mail className="h-4 w-4" />
              Pesan Masuk ({pesanList.length})
              {unreadCount > 0 && (
                <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-extrabold text-emerald-950">
                  {unreadCount} baru
                </span>
              )}
            </button>
          </div>

          {activeTab === "berita" && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-[15px] font-bold text-white shadow-md shadow-brand/25 transition hover:bg-brand-dark"
            >
              <Plus className="h-5 w-5" />
              Tambah Berita
            </button>
          )}
        </div>

        {loading && <LoadingState label="Memuat data pengurus..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadAll} />}

        {/* TAB BERITA */}
        {!loading && !error && activeTab === "berita" && (
          <div className="mt-7">
            {beritaList.length === 0 ? (
              <EmptyState
                title="Belum ada berita"
                description='Klik "Tambah Berita" untuk mulai menulis berita baru.'
              />
            ) : (
              <div className="card-elevated overflow-x-auto rounded-3xl">
                <table className="w-full text-left text-[15px]">
                  <thead className="border-b border-slate-200 bg-slate-50/90 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Berita</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Tanggal Terbit</th>
                      <th className="px-6 py-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {beritaList.map((item) => (
                      <tr key={item.id} className="transition hover:bg-emerald-50/30">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            {item.gambar_sampul ? (
                              <img
                                src={item.gambar_sampul}
                                alt={item.judul}
                                className="h-14 w-20 shrink-0 rounded-xl object-cover shadow-2xs"
                              />
                            ) : (
                              <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                                <Newspaper className="h-6 w-6" />
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-slate-900">{item.judul}</p>
                              <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">
                                {item.ringkasan}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold ${
                              item.status === "terbit"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {item.status === "terbit" ? "Terbit" : "Draf"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                          {formatTanggalWaktu(item.tanggal_terbit)}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Ubah
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteBerita(item)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB PESAN MASUK */}
        {!loading && !error && activeTab === "pesan" && (
          <div className="mt-7 space-y-4">
            {pesanList.length === 0 ? (
              <EmptyState
                title="Belum ada pesan masuk"
                description="Pesan dari formulir kontak publik akan tampil di sini."
              />
            ) : (
              pesanList.map((pesan) => (
                <div
                  key={pesan.id}
                  className={`card-elevated rounded-3xl p-6 ${
                    pesan.sudah_dibaca
                      ? ""
                      : "border-l-4 border-l-emerald-700"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-lg font-bold text-slate-900">
                          {pesan.subjek}
                        </h3>
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${
                            pesan.sudah_dibaca
                              ? "bg-slate-100 text-slate-600"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {pesan.sudah_dibaca ? "Sudah dibaca" : "Belum dibaca"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-500">
                        Dari <strong className="text-slate-700">{pesan.nama}</strong> (
                        {pesan.email}) · {formatTanggalWaktu(pesan.waktu_kirim)}
                      </p>
                    </div>

                    {!pesan.sudah_dibaca && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(pesan)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900"
                      >
                        <Check className="h-4 w-4" />
                        Tandai Sudah Dibaca
                      </button>
                    )}
                  </div>

                  <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-700">
                    {pesan.pesan}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* MODAL FORM BERITA */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="text-xl font-extrabold text-slate-900">
                {editingId ? "Ubah Berita" : "Tambah Berita Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formErrors.non_field_errors && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-700">
                {firstError(formErrors.non_field_errors)}
              </div>
            )}

            <form onSubmit={handleSaveBerita} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700">
                  Judul Berita
                </label>
                <input
                  type="text"
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
                {formErrors.judul && (
                  <p className="mt-1 text-sm font-medium text-red-600">
                    {firstError(formErrors.judul)}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700">
                  Ringkasan
                </label>
                <textarea
                  rows={2}
                  value={form.ringkasan}
                  onChange={(e) => setForm({ ...form, ringkasan: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
                {formErrors.ringkasan && (
                  <p className="mt-1 text-sm font-medium text-red-600">
                    {firstError(formErrors.ringkasan)}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700">
                  Isi Berita
                </label>
                <textarea
                  rows={5}
                  value={form.isi}
                  onChange={(e) => setForm({ ...form, isi: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
                {formErrors.isi && (
                  <p className="mt-1 text-sm font-medium text-red-600">
                    {firstError(formErrors.isi)}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-bold text-slate-700">
                    Status Terbit
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                  >
                    <option value="terbit">Terbit</option>
                    <option value="draf">Draf</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700">
                    Tanggal Terbit
                  </label>
                  <input
                    type="datetime-local"
                    value={form.tanggal_terbit}
                    onChange={(e) =>
                      setForm({ ...form, tanggal_terbit: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700">
                  Gambar Sampul (opsional, maks. 4 MB)
                </label>
                <label className="mt-1.5 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
                  <ImagePlus className="h-5 w-5 text-emerald-700" />
                  <span>
                    {imageFile ? imageFile.name : "Pilih file gambar (PNG/JPG/WebP)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                {formErrors.gambar_sampul && (
                  <p className="mt-1 text-sm font-medium text-red-600">
                    {firstError(formErrors.gambar_sampul)}
                  </p>
                )}
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Pratinjau sampul"
                    className="mt-3 max-h-48 rounded-2xl object-cover shadow-sm"
                  />
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-800 px-6 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-900 disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Berita"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
