import { NextRequest, NextResponse } from "next/server";
import { exigirAdmin, isErroGuard } from "@/lib/services/route-guard";
import { promoverClienteAAdmin } from "@/lib/services/admin-management.service";

export async function POST(request: NextRequest) {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const corpo = await request.json().catch(() => null);
  if (!corpo?.clientId) return NextResponse.json({ erro: "clientId é obrigatório." }, { status: 400 });

  try {
    await promoverClienteAAdmin(corpo.clientId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao promover cliente." }, { status: 400 });
  }
}
