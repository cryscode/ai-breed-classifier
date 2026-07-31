/**
 * Phase 2: thin client for the backend /api/scans endpoints.
 * Mirrors history.ts function signatures so the history page
 * can swap between local and remote with minimal changes.
 */
import { API_BASE } from "./api";
import type { ScanRecord } from "./history";

// What the backend POST /api/scans accepts
// Matches ScanCreate in backend/app/routers/scans.py
interface ScanCreatePayload {
  species: string;
  predictions: ScanRecord["predictions"];
  top_confidence: number;
  low_confidence: boolean;
  purebred_estimate: ScanRecord["purebred_estimate"];
  thumbnail_data_uri: string | null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (res.status === 204) return undefined as T;
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export async function saveRemoteScan(record: ScanRecord): Promise<void> {
  const payload: ScanCreatePayload = {
    species: record.species,
    predictions: record.predictions,
    top_confidence: record.top_confidence,
    low_confidence: record.low_confidence,
    purebred_estimate: record.purebred_estimate,
    thumbnail_data_uri: record.thumbnail_data_uri,
  };
  await request("/api/scans", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deleteRemoteScan(id: string): Promise<void> {
  await request(`/api/scans/${id}`, { method: "DELETE" });
}