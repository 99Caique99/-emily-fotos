import { NextRequest, NextResponse } from "next/server";
import { exigirAdmin, isErroGuard } from "@/lib/services/route-guard";
import { clientInputSchema } from "@/lib/validators/auth.validator";
import { atualizarCliente, removerCliente } from "@/lib/services/client.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const { id } = await params;
  const corpo = await request.json().catch(() => null);
  const parsed = clientInputSchema.partial().safeParse(corpo);
  if (!parsed.success) return NextResponse.json({ erro: parsed.error.issues[0]?.message }, { status: 400 });

  try {
    const cliente = await atualizarCliente(id, parsed.data);
    return NextResponse.json({ cliente });
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao atualizar cliente." }, { status: 400 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const { id } = await params;
  try {
    await removerCliente(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao remover cliente." }, { status: 400 });
  }
}
