import clsx from "clsx";

type Tom = "neutro" | "accent" | "sucesso" | "alerta" | "perigo";

const classesPorTom: Record<Tom, string> = {
  neutro: "bg-ink-100 text-ink-700",
  accent: "bg-accent-100 text-accent-700",
  sucesso: "bg-emerald-100 text-emerald-700",
  alerta: "bg-amber-100 text-amber-800",
  perigo: "bg-red-100 text-red-700",
};

export function Badge({ tom = "neutro", children }: { tom?: Tom; children: React.ReactNode }) {
  return <span className={clsx("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", classesPorTom[tom])}>{children}</span>;
}
