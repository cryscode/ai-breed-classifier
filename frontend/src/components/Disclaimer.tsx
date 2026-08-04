import { ShieldAlert } from "lucide-react";

/**
 * Persistent "not veterinary advice" disclaimer. Rendered on every screen that
 * shows health information. `variant="inline"` for a compact note, `"banner"`
 * for a more prominent block.
 */
export function Disclaimer({
  text,
  variant = "inline",
}: {
  text?: string;
  variant?: "inline" | "banner";
}) {
  const message =
    text ??
    "This is general, educational information — not veterinary advice, and not a diagnosis. Always consult a licensed veterinarian for health concerns.";

  if (variant === "banner") {
    return (
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-peach-dark/50 bg-peach/25 p-4 text-sm text-mauve-dark shadow-soft"
      >
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-peach-deep" aria-hidden />
        <p className="leading-relaxed">
          <strong className="text-plum">Not veterinary advice. </strong>
          {message}
        </p>
      </div>
    );
  }

  return (
    <p role="note" className="flex items-start gap-2 text-xs leading-relaxed text-mauve-dark">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-peach-deep" aria-hidden />
      <span>
        <strong className="text-plum">Not veterinary advice. </strong>
        {message}
      </span>
    </p>
  );
}
