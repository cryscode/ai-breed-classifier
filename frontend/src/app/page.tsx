import Link from "next/link";
import {
  Camera,
  ScanSearch,
  HeartPulse,
  Gauge,
  PawPrint,
  BookmarkCheck,
  Stethoscope,
  ArrowRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const STEPS: { Icon: LucideIcon; title: string; body: string }[] = [
  {
    Icon: Camera,
    title: "Upload a photo",
    body: "Snap a picture or choose one from your library. Tell us if it's a dog or a cat.",
  },
  {
    Icon: ScanSearch,
    title: "Get breed predictions",
    body: "See the top breed matches with confidence scores, plus a purebred-vs-mixed estimate.",
  },
  {
    Icon: HeartPulse,
    title: "See health info",
    body: "Learn the conditions that breed is prone to, plus care tips to discuss with your vet.",
  },
];

const DIFFERENTIATORS: { Icon: LucideIcon; title: string; body: string }[] = [
  { Icon: Stethoscope, title: "Health, not just a name", body: "Each result links the predicted breed to the conditions and care considerations worth knowing about." },
  { Icon: PawPrint, title: "Dogs and cats", body: "One tool for both species, covering 130+ dog breeds and 14 cat breeds." },
  { Icon: Gauge, title: "Confidence you can read", body: "Every result shows the top matches with confidence scores, and flags when a photo is unclear or the breed is uncertain." },
  { Icon: BookmarkCheck, title: "Saved on your device", body: "Your scans are kept on your device, so you can revisit past results whenever you need them." },
];

export default function LandingPage() {
  return (
    <div className="overflow-x-clip">
      {/* ============================ HERO ============================ */}
      <section className="relative overflow-hidden bg-hero-wash">
        {/* organic blobs — the background motif (no all-over paw pattern) */}
        <div className="pointer-events-none absolute -left-32 -top-24 h-96 w-96 animate-float-slow rounded-blob bg-peach-light/60 blur-3xl" />
        <div className="pointer-events-none absolute right-1/4 top-1/3 h-72 w-72 animate-float rounded-blob bg-lavender-gray-light/40 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-5 pb-24 pt-14 sm:pt-16 lg:grid-cols-12 lg:gap-4 lg:pb-28">
          {/* Copy — wider column, left-anchored (breaks the center axis) */}
          <div className="animate-fade-in-up lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-sm font-bold text-mauve-dark shadow-soft">
              <PawMarkInline className="h-4 w-4 text-peach-deep" />
              Breed &amp; health insights for dogs and cats
            </span>
            {/* Oversized display headline; hangs into the gutter + bleeds under the art */}
            <h1 className="mt-5 font-display text-[2.7rem] font-black leading-[1.02] tracking-tight text-plum sm:text-6xl lg:-ml-1 lg:text-[4.6rem]">
              Find out your pet&apos;s{" "}
              <span className="relative whitespace-nowrap text-plum">
                breed
                <Squiggle className="absolute -bottom-2 left-0 h-3 w-full text-peach-deep" />
              </span>
              <span className="block text-mauve">&amp; what to watch for.</span>
            </h1>
            <p className="mt-6 max-w-lg text-body-lg text-mauve-dark">
              Upload a photo of your dog or cat. Pawspect predicts the breed, estimates whether
              it&apos;s purebred or mixed, and shows the health conditions that breed tends to face.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/scan"
                className="group inline-flex items-center gap-2 rounded-full bg-peach-cta px-7 py-3.5 text-body font-bold text-plum shadow-peach transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0"
              >
                <Camera className="h-5 w-5" />
                Scan a photo
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/history"
                className="inline-flex items-center gap-2 rounded-full border-2 border-plum/15 bg-white/70 px-6 py-3.5 text-body font-bold text-plum shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-plum/30 hover:shadow-card"
              >
                View history
              </Link>
            </div>
          </div>

          {/* Art — bleeds off the right edge, overlaps the headline; rotated stamp */}
          <div className="relative animate-fade-in-up [animation-delay:120ms] lg:col-span-5">
            <div className="relative mx-auto aspect-square w-[78%] max-w-sm rounded-blob bg-gradient-to-br from-peach-light to-peach shadow-lift lg:w-[130%] lg:max-w-none lg:-mr-24">
              <HeroArt className="absolute inset-0 h-full w-full" />
            </div>
            {/* signature: hand-set rotated stamp */}
            <div className="absolute -left-2 bottom-2 rotate-[-12deg] rounded-full bg-plum px-4 py-2 text-center shadow-plum sm:left-2 lg:-left-6">
              <span className="block font-display text-lg font-black leading-none text-peach">
                Dogs &amp; cats
              </span>
              <span className="block text-caption font-bold text-blush/80">breed + health</span>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== HOW IT WORKS — zigzag timeline ==================== */}
      <section className="mx-auto max-w-3xl px-5 py-20 sm:py-24">
        <div className="mb-14 max-w-md">
          <p className="text-caption font-bold uppercase text-peach-deep">The process</p>
          <h2 className="mt-1 font-display text-h1 text-plum">How it works</h2>
          <p className="mt-3 text-body text-mauve-dark">
            Three steps, from a photo to health insights.
          </p>
        </div>

        <ol className="relative">
          {/* connecting path */}
          <span
            aria-hidden
            className="absolute bottom-6 left-7 top-6 border-l-2 border-dashed border-mauve/30 md:left-1/2 md:-translate-x-1/2"
          />
          {STEPS.map((step, i) => {
            const left = i % 2 === 0;
            return (
              <li key={step.title} className="relative mb-12 last:mb-0">
                {/* node on the path */}
                <span className="absolute left-7 top-1 z-10 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-2xl bg-plum text-peach shadow-plum md:left-1/2">
                  <step.Icon className="h-7 w-7" strokeWidth={2} />
                </span>
                {/* content: alternates left/right on desktop */}
                <div
                  className={`relative pl-20 md:w-[calc(50%-3.5rem)] md:pl-0 ${
                    left ? "md:pr-4 md:text-right" : "md:ml-auto md:pl-4 md:text-left"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`pointer-events-none absolute -top-6 font-display text-7xl font-black text-peach/50 ${
                      left ? "left-20 md:left-auto md:right-0" : "left-20 md:left-0"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <div className="relative">
                    <h3 className="font-display text-h3 text-plum">{step.title}</h3>
                    <p className="mt-2 text-body text-mauve-dark">{step.body}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* ============ WHY PAWSPECT — full-bleed plum band, asymmetric ============ */}
      <section className="relative overflow-hidden bg-plum-panel text-blush">
        {/* texture confined to this one band, very faint */}
        <div className="pointer-events-none absolute inset-0 bg-paw-pattern opacity-[0.06]" />
        <div className="pointer-events-none absolute -right-20 -top-16 h-72 w-72 rounded-blob bg-peach/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-blob bg-mauve/40 blur-3xl" />

        <div className="relative mx-auto grid max-w-5xl gap-10 px-5 py-20 sm:py-24 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <p className="text-caption font-bold uppercase text-peach">Why Pawspect</p>
            <h2 className="mt-1 font-display text-h1 text-blush">Why Pawspect?</h2>
            <p className="mt-4 text-body text-blush/75">
              What you get from a single photo — the likely breed, an honest read on how
              confident the model is, and the health context that comes with it.
            </p>
            <p className="mt-8 font-display text-5xl font-black leading-none text-peach">
              130<span className="align-super text-2xl">+</span>
              <span className="ml-2 align-middle text-lg font-bold text-blush/70">dog breeds</span>
            </p>
            <p className="mt-3 font-display text-5xl font-black leading-none text-peach">
              14
              <span className="ml-2 align-middle text-lg font-bold text-blush/70">cat breeds</span>
            </p>
          </div>

          {/* Feature rows — a divided list, first row emphasized. Not a 2x2 grid. */}
          <ul className="lg:col-span-7">
            {DIFFERENTIATORS.map((d, i) => (
              <li
                key={d.title}
                className={`flex items-start gap-4 border-t border-white/10 py-5 first:border-t-0 ${
                  i === 0 ? "first:pt-0" : ""
                }`}
              >
                <span
                  className={`flex shrink-0 items-center justify-center rounded-2xl bg-white/10 text-peach ${
                    i === 0 ? "h-14 w-14" : "h-11 w-11"
                  }`}
                >
                  <d.Icon className={i === 0 ? "h-7 w-7" : "h-5 w-5"} />
                </span>
                <div>
                  <h3
                    className={`font-display text-blush ${i === 0 ? "text-h3" : "text-h4"}`}
                  >
                    {d.title}
                  </h3>
                  <p className={`mt-1 text-blush/70 ${i === 0 ? "text-body" : "text-sm"}`}>
                    {d.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ==================== CTA — warm asymmetric closer ==================== */}
      <section className="mx-auto max-w-5xl px-5 py-20">
        <div className="relative overflow-hidden rounded-5xl bg-peach-cta px-7 py-14 shadow-peach sm:px-12">
          <div className="pointer-events-none absolute -right-10 -top-12 h-56 w-56 rounded-blob bg-white/30 blur-2xl" />
          {/* big rotated paw watermark, off to the side */}
          <PawMarkInline className="pointer-events-none absolute -bottom-8 right-4 h-40 w-40 rotate-12 text-plum/10" />
          <div className="relative max-w-xl">
            <h2 className="font-display text-h1 leading-tight text-plum">
              Ready to meet your pet&apos;s breed?
            </h2>
            <p className="mt-3 text-body-lg text-plum/80">
              It only takes a photo and a few seconds.
            </p>
            <Link
              href="/scan"
              className="group mt-7 inline-flex items-center gap-2 rounded-full bg-plum-panel px-8 py-3.5 text-body font-bold text-blush shadow-plum transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0"
            >
              <Camera className="h-5 w-5" />
              Scan a photo
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Landing-only inline art (kept in this file to keep the change       */
/* isolated to page.tsx). Palette hexes are illustration-asset values. */
/* ------------------------------------------------------------------ */

function PawMarkInline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
      <ellipse cx="16" cy="21" rx="7.5" ry="6" />
      <ellipse cx="7.5" cy="13" rx="3.4" ry="4.2" />
      <ellipse cx="13.2" cy="9" rx="3.4" ry="4.4" />
      <ellipse cx="18.8" cy="9" rx="3.4" ry="4.4" />
      <ellipse cx="24.5" cy="13" rx="3.4" ry="4.2" />
    </svg>
  );
}

/** Hand-drawn underline swoosh under a headline word. */
function Squiggle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 18" className={className} fill="none" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M3 12 C 45 4, 90 4, 130 9 S 185 15, 197 6"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Characterful dog (head tilt, collar + heart tag) with a cat peeking behind. */
function HeroArt({ className }: { className?: string }) {
  const C = {
    blushLight: "#FAF3F6",
    mauve: "#725873",
    mauveDark: "#584359",
    plum: "#3C2040",
    peach: "#F2CAA7",
    peachLight: "#F8DCC2",
    peachDeep: "#E9B084",
    peachC: "#C97F3F",
  };
  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label="A friendly dog and a cat peeking behind">
      {/* cat peeking, upper-left */}
      <g transform="translate(132 150)">
        <polygon points="-40,-46 -22,-16 -52,-20" fill={C.plum} />
        <polygon points="6,-50 22,-20 -8,-18" fill={C.plum} />
        <polygon points="-38,-40 -28,-21 -45,-24" fill={C.peach} />
        <circle cx="-16" cy="0" r="46" fill={C.plum} />
        <circle cx="-28" cy="-4" r="6.5" fill={C.blushLight} />
        <circle cx="-4" cy="-4" r="6.5" fill={C.blushLight} />
        <circle cx="-27" cy="-3" r="3.2" fill={C.plum} />
        <circle cx="-5" cy="-3" r="3.2" fill={C.plum} />
        <path d="M-16 6 l-4 4 h8 z" fill={C.peachDeep} />
        <path d="M-40 6 h-14 M-40 12 h-12 M4 6 h14 M4 12 h12" stroke="#C7C8D6" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* dog, front-right, head tilted */}
      <g transform="translate(232 232) rotate(7)">
        {/* ears */}
        <ellipse cx="-78" cy="-8" rx="24" ry="46" fill={C.mauveDark} transform="rotate(-18 -78 -8)" />
        <ellipse cx="78" cy="-8" rx="24" ry="46" fill={C.mauveDark} transform="rotate(18 78 -8)" />
        {/* head */}
        <circle cx="0" cy="0" r="92" fill={C.mauve} />
        {/* soft shading crescent for depth */}
        <path d="M0 -92 A92 92 0 0 1 65 65 A78 78 0 0 0 0 -78 Z" fill={C.mauveDark} opacity="0.35" />
        {/* snout */}
        <ellipse cx="0" cy="44" rx="56" ry="46" fill={C.peachLight} />
        {/* eyes */}
        <circle cx="-30" cy="-12" r="14" fill={C.blushLight} />
        <circle cx="30" cy="-12" r="14" fill={C.blushLight} />
        <circle cx="-27" cy="-9" r="7" fill={C.plum} />
        <circle cx="33" cy="-9" r="7" fill={C.plum} />
        <circle cx="-24" cy="-12" r="2.4" fill={C.blushLight} />
        <circle cx="36" cy="-12" r="2.4" fill={C.blushLight} />
        {/* nose + mouth */}
        <ellipse cx="0" cy="26" rx="15" ry="11" fill={C.plum} />
        <path d="M0 37 v12 q0 9 -12 9 M0 49 q0 9 12 9" stroke={C.plum} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        {/* tongue */}
        <path d="M-8 58 q8 16 16 0 q0 -3 -8 -3 q-8 0 -8 3z" fill={C.peachC} />
      </g>

      {/* collar + heart tag */}
      <g transform="translate(232 330)">
        <path d="M-70 -6 Q0 30 70 -6 L66 8 Q0 40 -66 8 Z" fill={C.plum} />
        <path d="M0 18 c-4 -8 -16 -6 -16 3 0 6 8 11 16 17 8 -6 16 -11 16 -17 0 -9 -12 -11 -16 -3z" fill={C.peach} />
      </g>
    </svg>
  );
}
