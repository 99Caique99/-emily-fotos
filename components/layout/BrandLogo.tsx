import clsx from "clsx";

export function BrandLogo({ tamanho = "md" }: { tamanho?: "sm" | "md" | "lg" }) {
  const tamanhos = { sm: "text-lg", md: "text-2xl", lg: "text-4xl" };
  return (
    <span className={clsx("font-display tracking-wide text-ink-900", tamanhos[tamanho])}>
      Emily <span className="text-accent-500">Fotos</span>
    </span>
  );
}
