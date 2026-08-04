"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Trash2, X, Camera, Dog, Cat } from "lucide-react";

import { ResultView } from "@/components/ResultView";
import { EmptyHistoryArt } from "@/components/illustrations";
import { formatConfidence, speciesLabel, timeAgo } from "@/lib/format";
import { clearAllScans, deleteScan, listScans, type ScanRecord } from "@/lib/history";

type LoadState = "loading" | "ready" | "error";

export default function HistoryPage() {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [selected, setSelected] = useState<ScanRecord | null>(null);

  const load = useCallback(async () => {
    try {
      setScans(await listScans());
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = useCallback(async (id: string) => {
    await deleteScan(id);
    setScans((prev) => prev.filter((s) => s.id !== id));
    setSelected((cur) => (cur?.id === id ? null : cur));
  }, []);

  const handleClearAll = useCallback(async () => {
    if (!window.confirm("Delete all saved scans on this device? This can't be undone.")) return;
    await clearAllScans();
    setScans([]);
    setSelected(null);
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-h1 text-plum">Your scan history</h1>
          <p className="mt-2 text-sm text-mauve-dark">
            Saved on this device only — no account needed. Clearing your browser data removes them.
          </p>
        </div>
        {scans.length > 0 && (
          <button
            onClick={handleClearAll}
            className="rounded-full border-2 border-mauve/60 px-4 py-2 text-sm font-bold text-mauve-dark transition-all duration-200 hover:-translate-y-0.5 hover:border-plum hover:bg-mauve hover:text-blush"
          >
            Clear all
          </button>
        )}
      </div>

      {state === "loading" && <p className="mt-16 text-center text-mauve-dark">Loading…</p>}

      {state === "error" && (
        <p className="mt-16 text-center text-mauve-dark">
          History isn&apos;t available in this browser (it may be in private mode).
        </p>
      )}

      {state === "ready" && scans.length === 0 && (
        <div className="mt-12 flex flex-col items-center gap-5 rounded-5xl border border-lavender-gray/30 bg-card-sheen p-10 text-center shadow-card">
          <EmptyHistoryArt className="h-40 w-40" />
          <div>
            <h2 className="font-display text-h3 text-plum">No scans yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-body text-mauve-dark">
              Scan your first pet and it&apos;ll show up here — right on your device, ready to
              revisit any time.
            </p>
          </div>
          <Link
            href="/scan"
            className="inline-flex items-center gap-2 rounded-full bg-peach-cta px-7 py-3.5 text-body font-bold text-plum shadow-peach transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0"
          >
            <Camera className="h-5 w-5" />
            Scan a photo
          </Link>
        </div>
      )}

      {state === "ready" && scans.length > 0 && (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {scans.map((scan) => {
            const top = scan.predictions[0];
            const SpeciesIcon = scan.species === "dog" ? Dog : Cat;
            return (
              <li
                key={scan.id}
                className="group relative overflow-hidden rounded-3xl border border-lavender-gray/30 bg-card-sheen shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-lift"
              >
                <button
                  onClick={() => setSelected(scan)}
                  className="flex w-full items-center gap-3 p-3 text-left"
                >
                  {scan.thumbnail_data_uri ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={scan.thumbnail_data_uri}
                      alt=""
                      className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-2 ring-peach/40"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blush text-mauve">
                      <SpeciesIcon className="h-8 w-8" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-h4 text-plum">{top.display_name}</p>
                    <p className="text-xs font-semibold text-mauve-dark">
                      {speciesLabel(scan.species)} · {formatConfidence(top.confidence)}
                      {scan.low_confidence ? " · uncertain" : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-mauve">{timeAgo(scan.created_at)}</p>
                  </div>
                </button>
                <button
                  onClick={() => handleDelete(scan.id)}
                  aria-label={`Delete ${top.display_name} scan`}
                  className="absolute right-2 top-2 rounded-full bg-white/80 p-2 text-mauve opacity-0 shadow-soft transition hover:bg-red-50 hover:text-red-600 focus:opacity-100 group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-plum/60 p-4 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="my-8 w-full max-w-2xl rounded-4xl bg-blush p-5 shadow-lift animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-h3 text-plum">Scan details</h2>
              <button
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="rounded-full p-2 text-mauve transition-colors hover:bg-white hover:text-plum"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ResultView
              species={selected.species}
              predictions={selected.predictions}
              topConfidence={selected.top_confidence}
              lowConfidence={selected.low_confidence}
              purebredEstimate={selected.purebred_estimate}
              health={selected.health}
              thumbnailUrl={selected.thumbnail_data_uri}
            />
          </div>
        </div>
      )}
    </div>
  );
}
