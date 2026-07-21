import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Helper compartilhado por todos os Route Handlers protegidos: confirma que
 * existe uma sessão válida e que o papel do usuário bate com o exigido.
 * Isso é a checagem "em código" que complementa as policies de RLS —
 * como os services usam o client de service role (que ignora RLS), sem
 * isso qualquer request autenticado poderia chamar qualquer service.
 */
export async function exigirAdmin() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { erro: "Não autenticado.", status: 401 as const };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") return { erro: "Acesso restrito ao administrador.", status: 403 as const };

  return { userId: user.id };
}

export async function exigirCliente() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { erro: "Não autenticado.", status: 401 as const };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "client") return { erro: "Acesso restrito a clientes.", status: 403 as const };

  const admin = createSupabaseAdminClient();
  const { data: cliente } = await admin.from("clients").select("id").eq("profile_id", user.id).single();
  if (!cliente) return { erro: "Ficha de cliente não encontrada.", status: 404 as const };

  return { userId: user.id, clientId: cliente.id };
}

export function isErroGuard<T extends { erro?: string }>(resultado: T): resultado is T & { erro: string; status: number } {
  return typeof resultado.erro === "string";
}
