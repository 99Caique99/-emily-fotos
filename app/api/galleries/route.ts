import { NextRequest, NextResponse } from "next/server";
import { exigirAdmin, isErroGuard } from "@/lib/services/route-guard";
import { galleryInputSchema } from "@/lib/validators/auth.validator";
import { criarGaleria, listarGalerias } from "@/lib/services/gallery.service";

export async function GET() {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const galerias = await listarGalerias();
  return NextResponse.json({ galerias });
}

export async function POST(request: NextRequest) {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const corpo = await request.json().catch(() => null);
  const parsed = galleryInputSchema.safeParse(corpo);
  if (!parsed.success) return NextResponse.json({ erro: parsed.error.issues[0]?.message }, { status: 400 });

  try {
    const galeria = await criarGaleria(parsed.data, guard.userId);
    return NextResponse.json({ galeria }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao criar galeria." }, { status: 400 });
  }
}
