import { NextResponse } from "next/server";
import { exigirAdmin, isErroGuard } from "@/lib/services/route-guard";
import { calcularEstatisticasDashboard } from "@/lib/services/stats.service";

export async function GET() {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const estatisticas = await calcularEstatisticasDashboard();
  return NextResponse.json(estatisticas);
}
