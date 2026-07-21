import { createClient } from "@supabase/supabase-js";

/**
 * Client com a service_role key — ignora RLS por completo.
 *
 * USO RESTRITO: só pode ser importado dentro de Route Handlers (app/api/**)
 * que já validaram manualmente a role/RBAC do usuário autenticado. Nunca
 * importar isto em um componente de cliente ("use client") nem expor a
 * chave para o navegador — por isso ela usa uma env var SEM o prefixo
 * NEXT_PUBLIC_.
 *
 * Sem generic de Database aqui de propósito — ver o comentário em
 * lib/types/database.types.ts.
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY ou NEXT_PUBLIC_SUPABASE_URL não configurados no ambiente."
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
