/**
 * Central API and external service URLs.
 * Set VITE_API_BASE_URL and VITE_3D_GALLERY_URL in .env (see .env.example).
 */
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
const GALLERY_3D_BASE_URL =
  import.meta.env.VITE_3D_GALLERY_URL ?? "http://localhost:3006";

export function getApiBaseUrl() {
  return API_BASE_URL.replace(/\/$/, "");
}

export function get3DGalleryBaseUrl() {
  return GALLERY_3D_BASE_URL.replace(/\/$/, "");
}

export function apiUrl(path) {
  const base = getApiBaseUrl();
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}

let nextAccountWarmup = 0;

// Start Render while the visitor fills out the form. The form can submit independently.
export function warmAccountApi() {
  const now = Date.now();
  if (now < nextAccountWarmup) return;
  nextAccountWarmup = now + 2 * 60 * 1000;

  void fetch(apiUrl("/"), {
    cache: "no-store",
    credentials: "omit",
    signal: AbortSignal.timeout?.(75_000),
  }).catch(() => {
    // A failed warm-up must never prevent sign-in or registration.
  });
}

export function gallery3dUrl(path) {
  const base = get3DGalleryBaseUrl();
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}
