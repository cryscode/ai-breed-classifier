import { PawMark } from "./illustrations";

/**
 * On-brand loading animation: three paw prints "walking" in sequence. Falls
 * back to static (no bounce) under prefers-reduced-motion via the global rule.
 */
export function PawLoader({
  size = "md",
  label,
}: {
  size?: "sm" | "md";
  label?: string;
}) {
  const paw = size === "sm" ? "h-4 w-4" : "h-7 w-7";
  const delays = ["0s", "0.18s", "0.36s"];
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-end gap-2">
        {delays.map((d, i) => (
          <PawMark
            key={i}
            className={`${paw} text-peach-deep animate-paw-bounce ${i % 2 === 1 ? "-rotate-12" : "rotate-6"}`}
            style={{ animationDelay: d }} // stagger so they read as footsteps
          />
        ))}
      </div>
      {label && <p className="text-sm font-semibold text-mauve-dark">{label}</p>}
    </div>
  );
}
