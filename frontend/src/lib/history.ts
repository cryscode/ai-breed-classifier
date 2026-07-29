/**
 * Phase 1 history: anonymous, device-local scan history in IndexedDB.
 *
 * IndexedDB is used over localStorage because it handles binary/blob-ish data
 * (base64 thumbnails) and has a far larger quota. The record shape mirrors the
 * backend `scans` model (see backend/app/db.py) — including a `user_id` that is
 * always null today — so Phase 2 cross-device sync is a direct field mapping
 * rather than a rewrite.
 */
import { openDB, type DBSchema, type IDBPDatabase } from "idb";

import type { BreedPrediction, HealthProfile, PredictResponse, PurebredEstimate, Species } from "./types";

export interface ScanRecord {
  id: string;
  user_id: string | null; // Phase 2: owner id; always null in Phase 1
  species: Species;
  predictions: BreedPrediction[];
  top_confidence: number;
  low_confidence: boolean;
  purebred_estimate: PurebredEstimate;
  health: HealthProfile[];
  thumbnail_data_uri: string | null;
  created_at: number; // epoch ms
}

interface BreedDB extends DBSchema {
  scans: {
    key: string;
    value: ScanRecord;
    indexes: { "by-created": number };
  };
}

const DB_NAME = "ai-breed-classifier";
const DB_VERSION = 1;
const STORE = "scans";

let dbPromise: Promise<IDBPDatabase<BreedDB>> | null = null;

function getDb(): Promise<IDBPDatabase<BreedDB>> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB is not available in this environment"));
  }
  if (!dbPromise) {
    dbPromise = openDB<BreedDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("by-created", "created_at");
      },
    });
  }
  return dbPromise;
}

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Build a persistable record from a prediction response + optional thumbnail. */
export function toScanRecord(
  response: PredictResponse,
  thumbnailDataUri: string | null,
): ScanRecord {
  return {
    id: newId(),
    user_id: null,
    species: response.species,
    predictions: response.predictions,
    top_confidence: response.top_confidence,
    low_confidence: response.low_confidence,
    purebred_estimate: response.purebred_estimate,
    health: response.health,
    thumbnail_data_uri: thumbnailDataUri,
    created_at: Date.now(),
  };
}

export async function saveScan(record: ScanRecord): Promise<void> {
  const db = await getDb();
  await db.put(STORE, record);
}

export async function listScans(): Promise<ScanRecord[]> {
  const db = await getDb();
  const all = await db.getAllFromIndex(STORE, "by-created");
  return all.reverse(); // newest first
}

export async function getScan(id: string): Promise<ScanRecord | undefined> {
  const db = await getDb();
  return db.get(STORE, id);
}

export async function deleteScan(id: string): Promise<void> {
  const db = await getDb();
  await db.delete(STORE, id);
}

export async function clearAllScans(): Promise<void> {
  const db = await getDb();
  await db.clear(STORE);
}
