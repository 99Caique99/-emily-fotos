import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { formatarData, estaExpirada } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function MinhasGaleriasPage() {
  const supabase = await createSupabaseServerClient();

  // RLS (policy galleries_select_linked_client) já garante que só vêm as
  // galerias vinculadas ao cliente logado — não precisa filtrar aqui.
  const { data: galerias } = await supabase.from("galleries").select("*").order("criado_em", { ascending: false });

  const ids = (galerias ?? []).map((g) => g.id);
  const { data: fotos } = ids.length > 0 ? await supabase.from("photos").select("gallery_id").in("gallery_id", ids) : { data: [] };

  const contagemPorGaleria = new Map<string, number>();
  (fotos ?? []).forEach((f) => contagemPorGaleria.set(f.gallery_id, (contagemPorGaleria.get(f.gallery_id) ?? 0) + 1));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-ink-900">Minhas galerias</h1>
        <p className="mt-1 text-sm text-ink-500">Suas fotos, prontas para visualizar e baixar.</p>
      </div>

      {!galerias || galerias.length === 0 ? (
        <EmptyState titulo="Nenhuma galeria disponível ainda" descricao="Assim que sua fotógrafa liberar as fotos, elas aparecem aqui." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {galerias.map((galeria) => {
            const expirada = estaExpirada(galeria.expira_em);
            return (
              <Link
                key={galeria.id}
                href={expirada ? "#" : `/minhas-galerias/${galeria.id}`}
                className={`card group overflow-hidden p-6 transition-shadow ${expirada ? "pointer-events-none opacity-60" : "hover:shadow-md"}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-2xl text-ink-900">{galeria.titulo}</h2>
                  {expirada && <Badge tom="perigo">Expirada</Badge>}
                </div>
                <p className="mt-1 text-sm text-ink-500">{formatarData(galeria.data_evento)}</p>
                <p className="mt-4 text-xs uppercase tracking-wider text-ink-400">{contagemPorGaleria.get(galeria.id) ?? 0} fotos</p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
