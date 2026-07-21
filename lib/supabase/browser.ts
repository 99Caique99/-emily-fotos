"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Client Supabase para Client Components. Usa só a chave anônima; a sessão
 * fica em cookies httpOnly geridos pelo @supabase/ssr (não em localStorage),
 * então o token não fica acessível a scripts injetados via XSS.
 *
 * Assíncrono de propósito: em vez de ler NEXT_PUBLIC_SUPABASE_URL/ANON_KEY
 * embutidos no bundle no momento do build (mecanismo que falhou de forma
 * intermitente em produção), busca esses valores em /api/public-config,
 * que lê a mesma env var em tempo de execução no servidor — mais confiável.
 * O resultado fica em cache no módulo, então só busca uma vez por sessão
 * de navegação.
 *
 * Sem generic de Database aqui de propósito — ver o comentário em
 * lib/types/database.types.ts.
 */
let configPromise: Promise<{ url: string; anonKey: string }> | null = null;

function buscarConfigPublica() {
  if (!configPromise) {
    configPromise = fetch("/api/public-config")
      .then((r) => r.json())
      .catch((erro) => {
        configPromise = null; // permite tentar de novo numa próxima chamada
        throw erro;
      });
  }
  return configPromise;
}

export async function createSupabaseBrowserClient(): Promise<SupabaseClient> {
  const { url, anonKey } = await buscarConfigPublica();
  return createBrowserClient(url, anonKey);
}
