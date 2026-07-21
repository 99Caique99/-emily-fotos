import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { resolverSupabaseUrl, resolverSupabaseAnonKey } from "@/lib/supabase/env";

/**
 * Client Supabase para uso em Server Components, Server Actions e Route
 * Handlers. Usa a chave anônima + cookies httpOnly da sessão do usuário,
 * então toda query passa pelas policies de RLS como o usuário logado
 * (nunca com privilégio de service role).
 *
 * Sem generic de Database aqui de propósito — ver o comentário em
 * lib/types/database.types.ts.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(
    resolverSupabaseUrl(),
    resolverSupabaseAnonKey(),
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            // Chamado a partir de um Server Component: o Next não deixa
            // escrever cookie aqui. O middleware já cuida do refresh de
            // sessão nesse caso, então é seguro ignorar.
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: "", ...options });
          } catch {
            // Ver comentário acima.
          }
        },
      },
    }
  );
}
