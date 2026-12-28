import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";

export function LoadingState({ label = "Memuat data..." }) {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center py-20 text-slate-500">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-[#009b63]" />
      <p className="mt-4 text-sm font-medium">{label}</p>
    </div>
  );
}

export function ErrorState({ message = "Gagal memuat data dari server.", onRetry }) {
  return (
    <div className="mx-auto my-10 max-w-lg rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
      <AlertTriangle className="mx-auto h-10 w-10 text-red-600" />
      <h3 className="mt-3 text-base font-bold text-red-900">Terjadi Kendala</h3>
      <p className="mt-1 text-sm text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <RefreshCw className="h-4 w-4" />
          Coba Lagi
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title = "Belum ada data", description = "" }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <Inbox className="mx-auto h-10 w-10 text-slate-400" />
      <p className="mt-3 text-base font-semibold text-slate-700">{title}</p>
      {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
    </div>
  );
}
