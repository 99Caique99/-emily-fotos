"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Client Supabase para Client Components. Usa só a chave anônima; a sessão
 * fica em cookies httpOnly geridos pelo @supabase/ssr (não em localStorage),
 * então o token não fica acessível a scripts injetados via XSS.
 *
 * Sem generic de Database aqui de propósito — ver o comentário em
 * lib/types/database.types.ts.
 */
export function createSupabaseBrowserClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
