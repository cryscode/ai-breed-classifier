"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, CheckCircle2, AlertCircle, X, Sparkles } from "lucide-react";

import { PawLoader } from "@/components/PawLoader";
import { ResultView } from "@/components/ResultView";
import { SpeciesPicker } from "@/components/SpeciesPicker";
import { UploadDropzone } from "@/components/UploadDropzone";
import { ApiError, predict, validateImageFile } from "@/lib/api";
import { createThumbnail } from "@/lib/image";
import { saveScan, toScanRecord } from "@/lib/history";
import type { PredictResponse, Species } from "@/lib/types";

import { saveRemoteScan } from "@/lib/api-scans";

type Status = "idle" | "loading" | "done" | "error";

export default function ScanPage() {
  const [species, setSpecies] = useState<Species | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Manage the object URL lifecycle for the preview image.
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleFile = useCallback((selected: File) => {
    const validationError = validateImageFile(selected);
    if (validationError) {
      setError(validationError);
      setStatus("error");
      return;
    }
    setFile(selected);
    setResult(null);
    setSaved(false);
    setError(null);
    setStatus("idle");
  }, []);

  const runPrediction = useCallback(async () => {
    if (!species || !file) return;
    setStatus("loading");
    setError(null);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await predict(file, species, controller.signal);
      setResult(response);
      setStatus("done");

      // Auto-save to device-local history (non-fatal if storage is unavailable).
      try {
        const thumb = await createThumbnail(file);
        const record = toScanRecord(response, thumb);
        await saveScan(record);              // saves to IndexedDB
        await saveRemoteScan(record);        // saves to backend
        setSaved(true);
      } catch {
        setSaved(false);
      }
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
      setError(message);
      setStatus("error");
    }
  }, [species, file]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setFile(null);
    setResult(null);
    setError(null);
    setSaved(false);
    setStatus("idle");
    setSpecies(null);
  }, []);

  const canSubmit = Boolean(species && file) && status !== "loading";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-h1 text-plum">Scan a photo</h1>
      <p className="mt-2 text-body text-mauve-dark">
        Pick the species, add a clear photo, and we&apos;ll identify the breed.
      </p>

      {/* Results view */}
      {status === "done" && result ? (
        <div className="mt-8">
          <ResultView
            species={result.species}
            predictions={result.predictions}
            topConfidence={result.top_confidence}
            lowConfidence={result.low_confidence}
            purebredEstimate={result.purebred_estimate}
            health={result.health}
            thumbnailUrl={previewUrl}
          />
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 rounded-full bg-plum-panel px-6 py-3 font-bold text-blush shadow-plum transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              <RotateCcw className="h-4 w-4" />
              Scan another
            </button>
            {saved ? (
              <Link
                href="/history"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-mauve-dark underline-offset-2 hover:text-plum hover:underline"
              >
                <CheckCircle2 className="h-4 w-4 text-peach-deep" />
                Saved to your history
              </Link>
            ) : (
              <span className="text-sm text-mauve">
                Couldn&apos;t save to history on this device.
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {/* Step 1: species */}
          <div className="rounded-4xl border border-lavender-gray/30 bg-card-sheen p-5 shadow-card">
            <SpeciesPicker value={species} onChange={setSpecies} />
          </div>

          {/* Step 2: upload */}
          <div
            className={`rounded-4xl border border-lavender-gray/30 bg-card-sheen p-5 shadow-card transition-opacity duration-300 ${
              species ? "" : "pointer-events-none opacity-50"
            }`}
            aria-hidden={!species}
          >
            <p className="mb-3 text-sm font-bold uppercase tracking-wide text-mauve-dark">
              <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-peach text-xs text-plum">
                2
              </span>
              Add a photo
            </p>
            {previewUrl ? (
              <div className="flex flex-col items-center gap-4">
                <div className="rounded-3xl bg-peach/30 p-2 shadow-peach-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Selected pet preview"
                    className="max-h-64 w-auto rounded-2xl object-contain"
                  />
                </div>
                <button
                  onClick={() => setFile(null)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-mauve-dark transition-colors hover:bg-blush hover:text-plum disabled:opacity-50"
                  disabled={status === "loading"}
                >
                  <X className="h-4 w-4" />
                  Choose a different photo
                </button>
              </div>
            ) : (
              <UploadDropzone onFile={handleFile} disabled={!species} />
            )}
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit / loading */}
          {status === "loading" ? (
            <div className="flex flex-col items-center gap-4 rounded-4xl border border-lavender-gray/30 bg-card-sheen p-8 shadow-card">
              <PawLoader label="Sniffing out the breed…" />
              <p className="text-sm text-mauve">This can take a few seconds.</p>
            </div>
          ) : (
            <button
              onClick={runPrediction}
              disabled={!canSubmit}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-peach-cta px-6 py-4 text-body font-bold text-plum shadow-peach transition-all duration-200 enabled:hover:-translate-y-0.5 enabled:hover:shadow-lift enabled:active:translate-y-0 disabled:cursor-not-allowed disabled:bg-none disabled:bg-lavender-gray/50 disabled:text-mauve disabled:shadow-none sm:w-auto"
            >
              <Sparkles className="h-5 w-5" />
              Identify breed
            </button>
          )}
        </div>
      )}
    </div>
  );
}
