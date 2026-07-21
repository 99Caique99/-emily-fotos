/**
 * Resolve a URL/anon key do Supabase para uso em código de SERVIDOR
 * (Route Handlers, middleware/proxy, Server Components).
 *
 * Preferimos `SUPABASE_URL`/`SUPABASE_ANON_KEY` (sem o prefixo NEXT_PUBLIC_)
 * quando disponíveis: variáveis sem esse prefixo são lidas pelo Node em
 * tempo de execução, enquanto `NEXT_PUBLIC_*` é "gravada" dentro do bundle
 * no momento do `next build` — em alguns provedores (ex.: build da Netlify
 * nessa combinação com Next.js 16) esse valor não chega a tempo do build e
 * o app quebra com "Invalid supabaseUrl" mesmo com a variável configurada
 * certinha no painel. As variáveis sem prefixo evitam esse problema.
 *
 * O client do NAVEGADOR (lib/supabase/browser.ts) continua exigindo as
 * versões NEXT_PUBLIC_*, já que só essas chegam ao código que roda no
 * navegador.
 */
export function resolverSupabaseUrl(): string {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) throw new Error("Configure SUPABASE_URL (ou NEXT_PUBLIC_SUPABASE_URL) no ambiente.");
  return url;
}

export function resolverSupabaseAnonKey(): string {
  const key = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key) throw new Error("Configure SUPABASE_ANON_KEY (ou NEXT_PUBLIC_SUPABASE_ANON_KEY) no ambiente.");
  return key;
}
