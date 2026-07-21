import { createClient } from "@supabase/supabase-js";
import { resolverSupabaseUrl } from "@/lib/supabase/env";

/**
 * Client com a service_role key — ignora RLS por completo.
 *
 * USO RESTRITO: só pode ser importado dentro de Route Handlers (app/api/**)
 * que já validaram manualmente a role/RBAC do usuário autenticado. Nunca
 * importar isto em um componente de cliente ("use client") nem expor a
 * chave para o navegador — por isso ela usa uma env var SEM o prefixo
 * NEXT_PUBLIC_.
 */
export function createSupabaseAdminClient() {
  const url = resolverSupabaseUrl();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY não configurada no ambiente.");
  }

  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
