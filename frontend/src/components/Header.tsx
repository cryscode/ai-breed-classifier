import Link from "next/link";
import { Clock, Camera } from "lucide-react";

import { PawMark } from "./illustrations";

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-plum-panel text-blush shadow-plum">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link
          href="/"
          className="group flex items-center gap-2.5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-peach text-plum shadow-peach-sm transition-transform duration-300 group-hover:rotate-6">
            <PawMark className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">Pawspect</span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-2 text-sm">
          <Link
            href="/history"
            className="flex items-center gap-1.5 rounded-full px-3 py-2 font-semibold text-blush/85 transition-colors hover:bg-white/10 hover:text-blush"
          >
            <Clock className="h-4 w-4" />
            History
          </Link>
          <Link
            href="/scan"
            className="flex items-center gap-1.5 rounded-full bg-peach-cta px-4 py-2 font-bold text-plum shadow-peach-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-peach active:translate-y-0"
          >
            <Camera className="h-4 w-4" />
            Scan a photo
          </Link>
        </div>
      </nav>
    </header>
  );
}
