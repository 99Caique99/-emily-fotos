import { NextRequest, NextResponse } from "next/server";
import { exigirAdmin, isErroGuard } from "@/lib/services/route-guard";
import { inviteAdminSchema } from "@/lib/validators/auth.validator";
import { listarAdmins, convidarAdmin } from "@/lib/services/admin-management.service";

export async function GET() {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const admins = await listarAdmins();
  return NextResponse.json({ admins });
}

export async function POST(request: NextRequest) {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const corpo = await request.json().catch(() => null);
  const parsed = inviteAdminSchema.safeParse(corpo);
  if (!parsed.success) return NextResponse.json({ erro: parsed.error.issues[0]?.message }, { status: 400 });

  try {
    const { adminId, senhaProvisoria } = await convidarAdmin(parsed.data.nome, parsed.data.email);
    return NextResponse.json({ adminId, senhaProvisoria }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao convidar administrador." }, { status: 400 });
  }
}
