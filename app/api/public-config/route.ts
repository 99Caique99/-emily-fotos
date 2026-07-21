import { NextResponse } from "next/server";
import { resolverSupabaseUrl, resolverSupabaseAnonKey } from "@/lib/supabase/env";

/**
 * Devolve a URL + chave anônima do Supabase pro navegador buscar em tempo
 * de execução, em vez de depender das variáveis NEXT_PUBLIC_* embutidas no
 * bundle no momento do build. Em alguns provedores (ex.: Netlify, nessa
 * combinação com Next.js 16) esse "embutir no build" falhou de forma
 * intermitente mesmo com a variável configurada certinha; ler via uma rota
 * de servidor é mais confiável porque usa o mesmo mecanismo (env em tempo
 * de execução) que já corrigimos para o resto do backend.
 *
 * Não tem problema nenhum expor isso: é exatamente o mesmo par de valores
 * que NEXT_PUBLIC_SUPABASE_URL/ANON_KEY, feitos pra serem públicos — a
 * segurança real vem das políticas de RLS no banco, não do sigilo dessa URL.
 */
export async function GET() {
  return NextResponse.json({
    url: resolverSupabaseUrl(),
    anonKey: resolverSupabaseAnonKey(),
  });
}
