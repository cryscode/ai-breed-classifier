import { formatConfidencePrecise } from "@/lib/format";

/**
 * A labelled confidence bar. The top prediction gets a rich plum→mauve fill; the
 * rest use the warm peach accent. The fill animates in from the left.
 */
export function ConfidenceBar({
  label,
  value,
  emphasis = false,
}: {
  label: string;
  value: number; // 0-1
  emphasis?: boolean;
}) {
  const pct = Math.max(0, Math.min(100, value * 100));
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span
          className={`truncate ${
            emphasis ? "text-body font-bold text-plum" : "text-sm font-semibold text-mauve-dark"
          }`}
        >
          {label}
        </span>
        <span
          className={`shrink-0 font-display tabular-nums ${
            emphasis ? "text-body-lg font-bold text-plum" : "text-sm font-semibold text-mauve-dark"
          }`}
        >
          {formatConfidencePrecise(value)}
        </span>
      </div>
      <div
        className={`w-full overflow-hidden rounded-full bg-lavender-gray/25 shadow-[inset_0_1px_2px_rgba(60,32,64,0.08)] ${
          emphasis ? "h-3.5" : "h-2.5"
        }`}
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} confidence`}
      >
        <div
          className={`h-full origin-left animate-bar-grow rounded-full ${
            emphasis
              ? "bg-gradient-to-r from-plum to-mauve"
              : "bg-gradient-to-r from-peach-dark to-peach"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
