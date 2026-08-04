import { BadgeCheck, Blend, Sparkles, Trees, Info, Dog, Cat } from "lucide-react";

import { ConfidenceBar } from "./ConfidenceBar";
import { Disclaimer } from "./Disclaimer";
import { HealthCard } from "./HealthCard";
import { formatConfidence, isWildCanid, speciesLabel } from "@/lib/format";
import type { BreedPrediction, HealthProfile, PurebredEstimate, Species } from "@/lib/types";

export interface ResultViewProps {
  species: Species;
  predictions: BreedPrediction[];
  topConfidence: number;
  lowConfidence: boolean;
  purebredEstimate: PurebredEstimate;
  health: HealthProfile[];
  thumbnailUrl?: string | null;
}

export function ResultView({
  species,
  predictions,
  topConfidence,
  lowConfidence,
  purebredEstimate,
  health,
  thumbnailUrl,
}: ResultViewProps) {
  const top = predictions[0];
  // Display-layer only: three model classes are wild canids, not pets. We keep
  // the confidence bars but replace the health card with a clear notice.
  const wild = isWildCanid(top.breed);
  const SpeciesIcon = species === "dog" ? Dog : Cat;

  return (
    <div className="space-y-5">
      {/* Summary card */}
      <section
        className="animate-pop-in overflow-hidden rounded-4xl border border-lavender-gray/30 bg-card-sheen p-5 shadow-card"
        style={{ animationDelay: "0ms" }}
      >
        <div className="flex items-start gap-4">
          <div className="shrink-0 rounded-3xl bg-peach/40 p-1.5 shadow-peach-sm">
            {thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={thumbnailUrl}
                alt="Your uploaded pet"
                className="h-20 w-20 rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blush text-mauve">
                <SpeciesIcon className="h-10 w-10" />
              </div>
            )}
          </div>
          <div className="min-w-0 pt-1">
            <p className="flex items-center gap-1.5 text-caption font-bold uppercase text-mauve">
              <Sparkles className="h-3.5 w-3.5 text-peach-deep" />
              {speciesLabel(species)} · top match
            </p>
            <h2 className="font-display text-h2 leading-tight text-plum">{top.display_name}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-peach-cta px-3 py-1 text-sm font-bold text-plum shadow-peach-sm">
                {formatConfidence(top.confidence)} confident
              </span>
              {!lowConfidence && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-mauve/30 bg-white/60 px-3 py-1 text-sm font-semibold text-mauve-dark">
                  {purebredEstimate.is_purebred ? (
                    <BadgeCheck className="h-4 w-4 text-peach-deep" />
                  ) : (
                    <Blend className="h-4 w-4 text-mauve" />
                  )}
                  {purebredEstimate.label}
                  {purebredEstimate.is_purebred
                    ? ` · ${formatConfidence(purebredEstimate.confidence)}`
                    : ""}
                </span>
              )}
            </div>
          </div>
        </div>

        {lowConfidence && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-2xl border border-peach-dark/60 bg-peach/30 p-4 text-sm text-plum"
          >
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-peach-deep" />
            <div>
              <p className="font-bold">Results may be uncertain</p>
              <p className="mt-1 leading-relaxed text-mauve-dark">
                We&apos;re not very confident about this one. It might not be a clear photo of a{" "}
                {species}, or it could be a breed the model doesn&apos;t recognise. Try a
                well-lit, close-up photo of the pet facing the camera — and double-check you
                picked the right species.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Top-3 predictions */}
      <section
        className="animate-fade-in-up rounded-4xl border border-lavender-gray/30 bg-card-sheen p-5 shadow-card"
        style={{ animationDelay: "90ms" }}
      >
        <h3 className="mb-4 text-caption font-bold uppercase text-mauve">
          Top {predictions.length} predictions
        </h3>
        <div className="space-y-4">
          {predictions.map((p, i) => (
            <ConfidenceBar
              key={p.breed}
              label={p.display_name}
              value={p.confidence}
              emphasis={i === 0}
            />
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-mauve">
          Breeds that look alike are easy to mix up, so we show the top matches — not just one.
          The purebred vs. mixed estimate is a rough heuristic, not a genetic test.
        </p>
      </section>

      {/* Wild-canid notice — shown instead of a health card when the top match
          is one of the three non-domestic classes (dhole, dingo, African wild
          dog). Display-layer only; the model output is unchanged. */}
      {!lowConfidence && wild && (
        <section
          data-testid="wild-canid-notice"
          className="animate-fade-in-up rounded-4xl border border-peach-dark/50 bg-peach/25 p-5 shadow-soft"
          style={{ animationDelay: "180ms" }}
        >
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/70 text-peach-deep shadow-peach-sm">
              <Trees className="h-6 w-6" />
            </span>
            <div>
              <h3 className="font-display text-h4 text-plum">Not a domestic breed</h3>
              <p className="mt-1 text-sm leading-relaxed text-mauve-dark">
                {top.display_name} is a wild canid, not typically kept as a pet — so there&apos;s
                no breed health information to show. If this is your pet, it may be a domestic
                breed that resembles a {top.display_name}; try another clear photo.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Health information */}
      {!lowConfidence && !wild && health.length > 0 && (
        <section
          className="animate-fade-in-up space-y-4"
          style={{ animationDelay: "180ms" }}
        >
          <h3 className="font-display text-h3 text-plum">Health information</h3>
          <Disclaimer variant="banner" />
          <div className="grid gap-4 sm:grid-cols-2">
            {health.map((profile) => (
              <HealthCard key={profile.breed} profile={profile} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
