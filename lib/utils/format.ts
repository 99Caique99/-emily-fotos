export function formatarBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const unidades = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const valor = bytes / Math.pow(1024, i);
  return `${valor.toFixed(i === 0 ? 0 : 1)} ${unidades[i]}`;
}

export function formatarData(iso: string | null): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));
}

export function formatarDataHora(iso: string | null): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

/**
 * Isolado num helper (em vez de `new Date().getTime() < Date.now()` direto
 * dentro de um componente) porque a regra react-hooks/purity trata leitura
 * de relógio inline no corpo de um componente como impureza.
 */
export function estaExpirada(expiraEm: string | null): boolean {
  if (!expiraEm) return false;
  return new Date(expiraEm).getTime() < Date.now();
}
