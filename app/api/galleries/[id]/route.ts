import { NextRequest, NextResponse } from "next/server";
import { exigirAdmin, isErroGuard } from "@/lib/services/route-guard";
import { galleryInputSchema } from "@/lib/validators/auth.validator";
import { atualizarGaleria, removerGaleria, vincularClientes, desvincularCliente } from "@/lib/services/gallery.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const { id } = await params;
  const corpo = await request.json().catch(() => null);
  const parsed = galleryInputSchema.partial().safeParse(corpo);
  if (!parsed.success) return NextResponse.json({ erro: parsed.error.issues[0]?.message }, { status: 400 });

  try {
    const galeria = await atualizarGaleria(id, parsed.data);
    if (parsed.data.clientIds) await vincularClientes(id, parsed.data.clientIds);
    return NextResponse.json({ galeria });
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao atualizar galeria." }, { status: 400 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const { id } = await params;
  try {
    await removerGaleria(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao remover galeria." }, { status: 400 });
  }
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  // Usado só para desvincular um cliente específico: DELETE em body por
  // limitação do App Router não aceitar corpo em DELETE de forma simples
  // no client fetch — mantemos a semântica clara com uma ação explícita.
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const { id } = await params;
  const corpo = await request.json().catch(() => null);
  if (corpo?.acao === "desvincular" && corpo?.clientId) {
    await desvincularCliente(id, corpo.clientId);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ erro: "Ação inválida." }, { status: 400 });
}
