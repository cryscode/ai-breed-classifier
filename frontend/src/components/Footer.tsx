import Link from "next/link";

import { PawMark } from "./illustrations";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-lavender-gray/40 bg-blush-fade">
      <div className="mx-auto max-w-5xl px-4 py-10 text-sm text-mauve-dark">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 font-display text-lg font-bold text-plum">
            <PawMark className="h-5 w-5 text-mauve" />
            Pawspect
          </div>
          <nav className="flex gap-5 font-semibold">
            <Link href="/" className="transition-colors hover:text-plum">
              Home
            </Link>
            <Link href="/scan" className="transition-colors hover:text-plum">
              Scan
            </Link>
            <Link href="/history" className="transition-colors hover:text-plum">
              History
            </Link>
          </nav>
        </div>
        <p className="mt-6 rounded-2xl border border-lavender-gray/30 bg-white/70 p-4 text-xs leading-relaxed text-mauve-dark shadow-soft">
          <strong className="text-plum">Not veterinary advice.</strong> Pawspect provides
          general, educational information about pet breeds and their common health tendencies.
          Breed predictions are estimates from an AI model and can be wrong, especially for
          mixed-breed pets and visually similar breeds. Nothing here is a diagnosis. Always
          consult a licensed veterinarian for real health concerns about your pet.
        </p>
        <p className="mt-4 text-xs text-mauve">
          Free to use. No ads, no paywalls. Your scan history stays on your device.
        </p>
      </div>
    </footer>
  );
}
