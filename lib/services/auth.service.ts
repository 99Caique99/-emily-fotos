import { createSupabaseAdminClient } from "@/lib/supabase/admin";

type SupabaseAdminClient = ReturnType<typeof createSupabaseAdminClient>;

const MAX_TENTATIVAS = 5;
const JANELA_MINUTOS = 15;

/**
 * Verifica, via a função SQL `login_esta_bloqueado`, se este e-mail/IP já
 * estourou o limite de tentativas de login. Roda ANTES de chamar o Supabase
 * Auth para não gastar a cota de auth em tentativas de força bruta.
 */
export async function loginEstaBloqueado(supabaseAdmin: SupabaseAdminClient, email: string, ip: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin.rpc("login_esta_bloqueado", {
    p_email: email,
    p_ip: ip,
    p_max_tentativas: MAX_TENTATIVAS,
    p_janela_minutos: JANELA_MINUTOS,
  });

  if (error) {
    // Se a checagem falhar por algum motivo de infra, não travamos o login
    // (fail-open) — mas logamos para investigar, já que isso reduz a
    // proteção contra força bruta temporariamente.
    console.error("Falha ao checar rate limit de login:", error.message);
    return false;
  }

  return Boolean(data);
}

export async function registrarTentativaLogin(supabaseAdmin: SupabaseAdminClient, email: string, ip: string, sucesso: boolean) {
  const { error } = await supabaseAdmin.rpc("registrar_tentativa_login", {
    p_email: email,
    p_ip: ip,
    p_sucesso: sucesso,
  });
  if (error) console.error("Falha ao registrar tentativa de login:", error.message);
}

export function extrairIpDaRequisicao(headers: Headers): string {
  // Vercel/proxies populam x-forwarded-for; em dev local cai no fallback.
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0]!.trim();
  return headers.get("x-real-ip") ?? "127.0.0.1";
}

export async function buscarPerfilPorId(id: string) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("profiles").select("*").eq("id", id).single();
  if (error) return null;
  return data;
}
