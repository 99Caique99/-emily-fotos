import { NextRequest, NextResponse } from "next/server";
import { exigirAdmin, isErroGuard } from "@/lib/services/route-guard";
import { registrarFoto, listarFotosDaGaleria } from "@/lib/services/photo.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const { id } = await params;
  const fotos = await listarFotosDaGaleria(id);
  return NextResponse.json({ fotos });
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const { id } = await params;
  const corpo = await request.json().catch(() => null);
  if (!corpo?.nomeArquivo || !corpo?.tipo || !corpo?.storagePathOriginal) {
    return NextResponse.json({ erro: "Dados incompletos para registrar a foto." }, { status: 400 });
  }

  try {
    const foto = await registrarFoto({
      galleryId: id,
      nomeArquivo: corpo.nomeArquivo,
      tipo: corpo.tipo,
      storagePathOriginal: corpo.storagePathOriginal,
      storagePathPreview: corpo.storagePathPreview ?? null,
      tamanhoBytes: corpo.tamanhoBytes ?? 0,
      largura: corpo.largura ?? null,
      altura: corpo.altura ?? null,
    });
    return NextResponse.json({ foto }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao registrar foto." }, { status: 400 });
  }
}
