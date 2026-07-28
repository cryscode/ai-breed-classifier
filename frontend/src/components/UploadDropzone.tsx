"use client";

import { useRef, useState } from "react";
import { ImagePlus, Camera } from "lucide-react";

/**
 * Upload input supporting: drag-and-drop + click-to-browse (desktop), photo
 * library selection, and direct camera capture on mobile
 * (`capture="environment"`). Purely an input surface — the parent owns the
 * selected file, preview, and validation messaging.
 */
export function UploadDropzone({
  onFile,
  disabled = false,
}: {
  onFile: (file: File) => void;
  disabled?: boolean;
}) {
  const [dragging, setDragging] = useState(false);
  const browseRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  function handleFiles(files: FileList | null) {
    if (files && files.length > 0) onFile(files[0]);
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        onClick={() => !disabled && browseRef.current?.click()}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            browseRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) handleFiles(e.dataTransfer.files);
        }}
        className={`group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed p-8 text-center transition-all duration-200 ${
          dragging
            ? "scale-[1.01] border-peach-deep bg-peach/25 shadow-card"
            : "border-lavender-gray bg-blush-light hover:border-peach-dark hover:bg-white hover:shadow-card"
        } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
      >
        <span
          className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-peach/60 text-plum transition-transform duration-300 ${
            dragging ? "scale-110" : "group-hover:-translate-y-1"
          }`}
        >
          <ImagePlus className="h-8 w-8" />
        </span>
        <p className="font-display text-lg font-bold text-plum">
          Drag &amp; drop a photo, or tap to choose
        </p>
        <p className="text-sm text-mauve-dark">JPEG, PNG, or WebP · up to 10&nbsp;MB</p>
        <input
          ref={browseRef}
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={disabled}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = ""; // allow re-selecting the same file
          }}
        />
      </div>

      {/* Camera capture — shows the camera directly on mobile; on desktop it
          just opens the file picker, which is a graceful fallback. */}
      <div className="mt-4 text-center">
        <button
          type="button"
          disabled={disabled}
          onClick={() => cameraRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-full border-2 border-mauve px-5 py-2.5 text-sm font-bold text-mauve-dark transition-all duration-200 hover:-translate-y-0.5 hover:border-plum hover:bg-mauve hover:text-blush hover:shadow-card disabled:opacity-60"
        >
          <Camera className="h-4 w-4" /> Take a photo
        </button>
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          disabled={disabled}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
