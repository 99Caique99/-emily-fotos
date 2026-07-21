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
      <div className="animate-fade-in-up">
        <span className="inline-block h-1 w-10 rounded-full bg-accent-400" />
        <h1 className="mt-3 font-display text-3xl text-ink-900 sm:text-4xl">Minhas galerias</h1>
        <p className="mt-2 text-sm text-ink-500">Suas fotos, prontas para visualizar e baixar.</p>
      </div>

      {!galerias || galerias.length === 0 ? (
        <EmptyState titulo="Nenhuma galeria disponível ainda" descricao="Assim que sua fotógrafa liberar as fotos, elas aparecem aqui." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {galerias.map((galeria, index) => {
            const expirada = estaExpirada(galeria.expira_em);
            return (
              <Link
                key={galeria.id}
                href={expirada ? "#" : `/minhas-galerias/${galeria.id}`}
                className={`card group relative animate-fade-in-up overflow-hidden p-6 transition-all duration-300 ease-out ${
                  expirada ? "pointer-events-none opacity-60" : "hover:-translate-y-1 hover:shadow-lift"
                }`}
                style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
              >
                <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-accent-400 to-accent-200 transition-transform duration-300 group-hover:scale-x-100" />
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-2xl text-ink-900">{galeria.titulo}</h2>
                  {expirada && <Badge tom="perigo">Expirada</Badge>}
                </div>
                <p className="mt-1 text-sm text-ink-500">{formatarData(galeria.data_evento)}</p>
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-xs uppercase tracking-wider text-ink-400">{contagemPorGaleria.get(galeria.id) ?? 0} fotos</p>
                  {!expirada && (
                    <span className="text-accent-500 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100">
                      →
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
