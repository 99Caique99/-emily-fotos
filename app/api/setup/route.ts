import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { existeAdmin, criarPrimeiroAdmin } from "@/lib/services/admin-management.service";
import { setupAdminSchema } from "@/lib/validators/auth.validator";
import { extrairIpDaRequisicao, loginEstaBloqueado, registrarTentativaLogin } from "@/lib/services/auth.service";

/** Rota pública (sem exigirAdmin) só para a tela /setup saber se deve se mostrar. */
export async function GET() {
  return NextResponse.json({ existeAdmin: await existeAdmin() });
}

/**
 * Cria a primeira conta admin do sistema. Reforçamos a checagem "só se não
 * existir nenhum admin ainda" aqui dentro (não só na página), porque esta
 * rota fica intencionalmente fora do RBAC normal — sem essa checagem
 * qualquer pessoa poderia chamar a API direto e virar admin.
 */
export async function POST(request: NextRequest) {
  if (await existeAdmin()) {
    return NextResponse.json({ erro: "Já existe um administrador cadastrado. Peça para ele te convidar pelo painel." }, { status: 403 });
  }

  const corpo = await request.json().catch(() => null);
  const parsed = setupAdminSchema.safeParse(corpo);
  if (!parsed.success) return NextResponse.json({ erro: parsed.error.issues[0]?.message }, { status: 400 });

  try {
    await criarPrimeiroAdmin(parsed.data.nome, parsed.data.email, parsed.data.senha);
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao criar administrador." }, { status: 400 });
  }

  // Já loga a pessoa automaticamente, mesmo fluxo do rate limit do login normal.
  const ip = extrairIpDaRequisicao(request.headers);
  const admin = createSupabaseAdminClient();
  if (await loginEstaBloqueado(admin, parsed.data.email, ip)) {
    return NextResponse.json({ ok: true, autoLoginFalhou: true });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.senha });
  await registrarTentativaLogin(admin, parsed.data.email, ip, !error);

  return NextResponse.json({ ok: true, autoLoginFalhou: !!error });
}
