import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { loginSchema } from "@/lib/validators/auth.validator";
import { extrairIpDaRequisicao, loginEstaBloqueado, registrarTentativaLogin } from "@/lib/services/auth.service";

export async function POST(request: NextRequest) {
  const corpo = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(corpo);

  if (!parsed.success) {
    return NextResponse.json({ erro: parsed.error.issues[0]?.message ?? "Dados inválidos." }, { status: 400 });
  }

  const { email, senha } = parsed.data;
  const ip = extrairIpDaRequisicao(request.headers);
  const admin = createSupabaseAdminClient();

  if (await loginEstaBloqueado(admin, email, ip)) {
    return NextResponse.json(
      { erro: "Muitas tentativas de login. Aguarde alguns minutos antes de tentar novamente." },
      { status: 429 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });

  await registrarTentativaLogin(admin, email, ip, !error);

  if (error || !data.user) {
    return NextResponse.json({ erro: "E-mail ou senha incorretos." }, { status: 401 });
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();

  return NextResponse.json({ role: profile?.role ?? "client" });
}
