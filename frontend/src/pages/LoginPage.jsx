import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { LockKeyhole, LogIn } from "lucide-react";
import { ApiError, loginPengurus } from "../lib/api";
import { isAuthenticated, setAuthSession } from "../lib/auth";
import { usePageMeta } from "../hooks/usePageMeta";

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  usePageMeta(
    "Masuk Pengurus",
    "Halaman login dashboard pengurus SMP Muhammadiyah Al-Kautsar PK."
  );

  if (isAuthenticated()) {
    return <Navigate to="/kelola" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Masukkan username dan password Anda.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await loginPengurus({ username: username.trim(), password });
      if (data?.user && !data.user.is_staff) {
        setError("Akun ini tidak memiliki hak akses pengurus/staf.");
        return;
      }
      setAuthSession({
        access: data.access,
        refresh: data.refresh,
        user: data.user || { username: username.trim(), is_staff: true },
      });
      navigate("/kelola", { replace: true });
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 400)) {
        setError("Username atau password salah. Silakan periksa kembali.");
      } else {
        setError(err.message || "Gagal masuk ke sistem. Coba lagi nanti.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 pt-32 pb-20 sm:px-6">
      <div className="card-elevated rounded-3xl p-8 sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/25">
          <LockKeyhole className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-center text-3xl font-extrabold text-slate-900">
          Masuk Pengurus
        </h1>
        <p className="mt-2 text-center text-[15px] text-slate-500">
          Masuk menggunakan akun staf untuk mengelola berita dan pesan masyarakat.
        </p>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm font-semibold text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-bold text-slate-700"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username staf"
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-base focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-bold text-slate-700"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-base focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-base font-extrabold text-white shadow-lg shadow-brand/25 transition hover:bg-brand-dark disabled:opacity-60"
          >
            <LogIn className="h-5 w-5" />
            {submitting ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}
