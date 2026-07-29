import { Stethoscope, Microscope, PawPrint, IdCard } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Disclaimer } from "./Disclaimer";
import { NoDataArt } from "./illustrations";
import type { BreedFacts, HealthProfile } from "@/lib/types";

function Section({
  title,
  Icon,
  items,
}: {
  title: string;
  Icon: LucideIcon;
  items: string[];
}) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <h4 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-plum">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-peach/50 text-peach-deep">
          <Icon className="h-3.5 w-3.5" />
        </span>
        {title}
      </h4>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm leading-snug text-mauve-dark">
            <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-peach-dark" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BreedFactsSection({ facts }: { facts: BreedFacts }) {
  const rows: [string, string | null | undefined][] = [
    ["Origin", facts.origin],
    ["Size", facts.size],
    ["Lifespan", facts.lifespan],
    ["Coat", facts.coat],
    ["Eyes", facts.eye_color],
    ["Temperament", facts.temperament],
  ];
  const present = rows.filter(([, v]) => v);
  if (present.length === 0) return null;
  return (
    <div>
      <h4 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-plum">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-lavender-gray/30 text-mauve-dark">
          <IdCard className="h-3.5 w-3.5" />
        </span>
        Breed facts
      </h4>
      <dl className="grid grid-cols-[5.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        {present.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="font-semibold text-mauve">{label}</dt>
            <dd className="text-mauve-dark">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function HealthCard({ profile }: { profile: HealthProfile }) {
  return (
    <article className="rounded-3xl border border-lavender-gray/30 bg-card-sheen p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="font-display text-h4 text-plum">{profile.display_name}</h3>
        {profile.needs_review && (
          <span
            className="rounded-full bg-lavender-gray/25 px-2.5 py-1 text-caption font-bold uppercase text-mauve-dark"
            title="We don't have curated health specifics for this breed yet."
          >
            General info
          </span>
        )}
      </div>

      {profile.needs_review ? (
        <div className="flex flex-col items-center gap-2 py-3 text-center">
          <NoDataArt className="h-24 w-24" />
          <p className="text-sm leading-relaxed text-mauve-dark">
            We don&apos;t have curated health details for{" "}
            <span className="font-semibold text-plum">{profile.display_name}</span> yet. Ask your
            vet about breed-specific screenings — and check back as our data grows.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <Section title="Common conditions" Icon={Stethoscope} items={profile.conditions} />
          <Section title="Recommended screenings" Icon={Microscope} items={profile.screenings} />
          <Section title="Care considerations" Icon={PawPrint} items={profile.care} />
          {profile.breed_facts && <BreedFactsSection facts={profile.breed_facts} />}
        </div>
      )}

      <div className="mt-4 border-t border-lavender-gray/25 pt-3">
        <Disclaimer text={profile.disclaimer} />
      </div>
    </article>
  );
}
