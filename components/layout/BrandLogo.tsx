import clsx from "clsx";

export function BrandLogo({ tamanho = "md" }: { tamanho?: "sm" | "md" | "lg" }) {
  const tamanhos = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl sm:text-4xl",
  };
  return (
    <span className={clsx("group inline-flex items-center gap-1.5 font-display tracking-wide text-ink-900", tamanhos[tamanho])}>
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-500 transition-transform duration-300 group-hover:scale-150" />
      Emily <span className="bg-gradient-to-r from-accent-600 to-accent-400 bg-clip-text text-transparent">Fotos</span>
    </span>
  );
}
