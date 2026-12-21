import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  setAuthSession,
} from "./auth";

const rawApiUrl = import.meta.env.VITE_API_URL || "";
export const API_BASE_URL = rawApiUrl.replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function parseResponse(response) {
  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}

export async function apiFetch(path, options = {}) {
  if (!API_BASE_URL) {
    throw new ApiError(
      "Konfigurasi VITE_API_URL belum diatur. Periksa file .env frontend.",
      0
    );
  }

  const url = `${API_BASE_URL}${path}`;
  const isFormData = options.body instanceof FormData;
  const headers = { ...(options.headers || {}) };

  if (!isFormData && options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      "Tidak dapat terhubung ke server API. Pastikan backend sedang berjalan.",
      0
    );
  }

  const data = await parseResponse(response);
  if (!response.ok) {
    const detail =
      (data && typeof data === "object" && (data.detail || data.message)) ||
      `Permintaan gagal (HTTP ${response.status}).`;
    throw new ApiError(detail, response.status, data);
  }

  return data;
}

async function refreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  try {
    const data = await apiFetch("/api/auth/token/refresh/", {
      method: "POST",
      body: JSON.stringify({ refresh }),
    });
    if (data?.access) {
      setAuthSession({ access: data.access });
      return data.access;
    }
    return null;
  } catch {
    clearAuthSession();
    return null;
  }
}

export async function authFetch(path, options = {}) {
  const token = getAccessToken();
  if (!token) {
    throw new ApiError("Sesi login tidak ditemukan. Silakan masuk kembali.", 401);
  }

  try {
    return await apiFetch(path, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      const newToken = await refreshAccessToken();
      if (newToken) {
        return apiFetch(path, {
          ...options,
          headers: {
            ...(options.headers || {}),
            Authorization: `Bearer ${newToken}`,
          },
        });
      }
      clearAuthSession();
    }
    throw err;
  }
}

// === Endpoint Publik ===

export function getProfil() {
  return apiFetch("/api/profil/");
}

export function getPengurus() {
  return apiFetch("/api/pengurus/");
}

export function getLayananList() {
  return apiFetch("/api/layanan/");
}

export function getLayananDetail(slug) {
  return apiFetch(`/api/layanan/${encodeURIComponent(slug)}/`);
}

export function getBeritaList({ page = 1, search = "" } = {}) {
  const params = new URLSearchParams();
  if (page && Number(page) > 1) params.set("page", String(page));
  if (search && search.trim()) params.set("search", search.trim());
  const qs = params.toString();
  return apiFetch(`/api/berita/${qs ? `?${qs}` : ""}`);
}

export function getBeritaDetail(slug) {
  return apiFetch(`/api/berita/${encodeURIComponent(slug)}/`);
}

export function getAgendaList(waktu = "") {
  const qs = waktu ? `?waktu=${encodeURIComponent(waktu)}` : "";
  return apiFetch(`/api/agenda/${qs}`);
}

export function getTautan() {
  return apiFetch("/api/tautan/");
}

export function kirimPesan(payload) {
  return apiFetch("/api/pesan/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// === Autentikasi & Endpoint Kelola (Staf) ===

export function loginPengurus({ username, password }) {
  return apiFetch("/api/auth/token/", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function getKelolaBerita() {
  return authFetch("/api/kelola/berita/");
}

export function createKelolaBerita(formData) {
  return authFetch("/api/kelola/berita/", {
    method: "POST",
    body: formData,
  });
}

export function updateKelolaBerita(id, formData) {
  return authFetch(`/api/kelola/berita/${id}/`, {
    method: "PATCH",
    body: formData,
  });
}

export function deleteKelolaBerita(id) {
  return authFetch(`/api/kelola/berita/${id}/`, {
    method: "DELETE",
  });
}

export function getKelolaPesan() {
  return authFetch("/api/kelola/pesan/");
}

export function tandaiPesanDibaca(id) {
  return authFetch(`/api/kelola/pesan/${id}/`, {
    method: "PATCH",
    body: JSON.stringify({ sudah_dibaca: true }),
  });
}
