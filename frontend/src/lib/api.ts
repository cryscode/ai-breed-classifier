import type { PredictResponse, Species } from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "http://localhost:8000";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB — keep in sync with backend
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
// The backend runs on Cloud Run with scale-to-zero, so the first request after
// an idle period pays a cold start: container boot plus ~183MB of Keras weights
// loading into TensorFlow. That lands around 30-60s. At the old 30s budget the
// browser aborted mid-cold-start and the user saw a timeout on their first scan.
// Drop this back to ~30s if the service ever runs with --min-instances 1.
const REQUEST_TIMEOUT_MS = 90_000;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Client-side guardrails so we fail fast before hitting the network. */
export function validateImageFile(file: File): string | null {
  if (file.size === 0) return "That file looks empty. Please choose a photo.";
  if (file.size > MAX_UPLOAD_BYTES) {
    return `That image is too large (max ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB). Try a smaller photo.`;
  }
  // Some browsers report an empty type for HEIC; allow anything that says image/*.
  if (file.type && !file.type.startsWith("image/")) {
    return "That doesn't look like an image. Please upload a JPEG, PNG, or WebP.";
  }
  return null;
}

export async function predict(
  file: File,
  species: Species,
  signal?: AbortSignal,
): Promise<PredictResponse> {
  const validationError = validateImageFile(file);
  if (validationError) throw new ApiError(validationError, 400);

  const form = new FormData();
  form.append("image", file);
  form.append("species", species);

  // Combine an internal timeout with any caller-provided abort signal.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/predict`, {
      method: "POST",
      body: form,
      signal: controller.signal,
    });
  } catch (err) {
    if (controller.signal.aborted) {
      throw new ApiError(
        "The request took too long or was cancelled. Please check your connection and try again.",
        0,
      );
    }
    throw new ApiError(
      "Couldn't reach the server. Make sure the backend is running and try again.",
      0,
    );
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    let detail = `Something went wrong (HTTP ${res.status}).`;
    try {
      const body = await res.json();
      if (body?.detail) detail = typeof body.detail === "string" ? body.detail : detail;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(detail, res.status);
  }

  return (await res.json()) as PredictResponse;
}
