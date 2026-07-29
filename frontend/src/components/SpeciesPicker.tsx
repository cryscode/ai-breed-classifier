"use client";

import { Dog, Cat } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { Species } from "@/lib/types";

const OPTIONS: { value: Species; label: string; Icon: LucideIcon }[] = [
  { value: "dog", label: "Dog", Icon: Dog },
  { value: "cat", label: "Cat", Icon: Cat },
];

/**
 * Step 1 of the scan flow. We ask the user to pick the species rather than
 * guessing it, because there are two separate models and no "is this a dog/cat"
 * gate — see the note in backend/app/routers/predict.py.
 */
export function SpeciesPicker({
  value,
  onChange,
}: {
  value: Species | null;
  onChange: (species: Species) => void;
}) {
  return (
    <div>
      <p className="mb-3 text-sm font-bold uppercase tracking-wide text-mauve-dark">
        <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-peach text-xs text-plum">
          1
        </span>
        Is this a dog or a cat?
      </p>
      <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Pet species">
        {OPTIONS.map(({ value: v, label, Icon }) => {
          const selected = value === v;
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(v)}
              className={`group flex flex-col items-center gap-2 rounded-3xl border-2 p-5 transition-all duration-200 active:scale-[0.97] ${
                selected
                  ? "border-plum bg-plum-panel text-blush shadow-plum"
                  : "border-lavender-gray/50 bg-white text-plum shadow-soft hover:-translate-y-0.5 hover:border-peach-dark hover:shadow-card"
              }`}
            >
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-colors ${
                  selected ? "bg-white/15 text-peach" : "bg-blush text-mauve group-hover:text-plum"
                }`}
              >
                <Icon className="h-8 w-8" strokeWidth={2} />
              </span>
              <span className="font-display text-lg font-bold">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
