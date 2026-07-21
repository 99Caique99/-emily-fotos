import { NextRequest, NextResponse } from "next/server";
import { exigirAdmin, isErroGuard } from "@/lib/services/route-guard";
import { redefinirSenhaCliente } from "@/lib/services/client.service";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const { id } = await params;
  try {
    const senhaProvisoria = await redefinirSenhaCliente(id);
    return NextResponse.json({ senhaProvisoria });
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao gerar nova senha." }, { status: 400 });
  }
}
