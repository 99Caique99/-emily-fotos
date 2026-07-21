import clsx from "clsx";

export function ProgressBar({ percentual, tom = "accent" }: { percentual: number; tom?: "accent" | "alerta" | "perigo" }) {
  const cores = {
    accent: "bg-gradient-to-r from-accent-400 to-accent-500",
    alerta: "bg-amber-500",
    perigo: "bg-red-500",
  };

  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-ink-100">
      <div
        className={clsx("relative h-full rounded-full transition-all duration-700 ease-out", cores[tom])}
        style={{ width: `${Math.min(100, Math.max(0, percentual))}%` }}
      >
        <div className="absolute inset-0 animate-shimmer bg-shimmer" />
      </div>
    </div>
  );
}
