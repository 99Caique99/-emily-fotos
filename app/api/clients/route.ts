import { NextRequest, NextResponse } from "next/server";
import { exigirAdmin, isErroGuard } from "@/lib/services/route-guard";
import { clientInputSchema } from "@/lib/validators/auth.validator";
import { criarCliente, listarClientes } from "@/lib/services/client.service";

export async function GET() {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const clientes = await listarClientes();
  return NextResponse.json({ clientes });
}

export async function POST(request: NextRequest) {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const corpo = await request.json().catch(() => null);
  const parsed = clientInputSchema.safeParse(corpo);
  if (!parsed.success) return NextResponse.json({ erro: parsed.error.issues[0]?.message }, { status: 400 });

  try {
    const { cliente, senhaProvisoria } = await criarCliente(parsed.data, guard.userId);
    return NextResponse.json({ cliente, senhaProvisoria }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao criar cliente." }, { status: 400 });
  }
}
