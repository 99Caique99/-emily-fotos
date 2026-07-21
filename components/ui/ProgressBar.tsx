import clsx from "clsx";

export function ProgressBar({ percentual, tom = "accent" }: { percentual: number; tom?: "accent" | "alerta" | "perigo" }) {
  const cores = {
    accent: "bg-accent-500",
    alerta: "bg-amber-500",
    perigo: "bg-red-500",
  };

  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-ink-100">
      <div
        className={clsx("h-full rounded-full transition-all duration-500", cores[tom])}
        style={{ width: `${Math.min(100, Math.max(0, percentual))}%` }}
      />
    </div>
  );
}
