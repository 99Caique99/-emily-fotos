import { NextRequest, NextResponse } from "next/server";
import { exigirAdmin, isErroGuard } from "@/lib/services/route-guard";
import { gerarUploadUrlOriginal, gerarUploadUrlPreview } from "@/lib/services/photo.service";

/**
 * Emite uma signed upload URL para o admin subir o arquivo direto ao
 * Storage. `destino` decide o bucket: "original" valida tipo/tamanho
 * (JPG ou RAW); "preview" é sempre o JPEG comprimido gerado no navegador.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = await exigirAdmin();
  if (isErroGuard(guard)) return NextResponse.json({ erro: guard.erro }, { status: guard.status });

  const { id } = await params;
  const corpo = await request.json().catch(() => null);
  const nomeArquivo: string | undefined = corpo?.nomeArquivo;
  const tamanhoBytes: number | undefined = corpo?.tamanhoBytes;
  const destino: "original" | "preview" = corpo?.destino === "preview" ? "preview" : "original";

  if (!nomeArquivo) return NextResponse.json({ erro: "nomeArquivo é obrigatório." }, { status: 400 });

  try {
    if (destino === "preview") {
      const resultado = await gerarUploadUrlPreview(id, nomeArquivo);
      return NextResponse.json(resultado);
    }

    if (typeof tamanhoBytes !== "number") return NextResponse.json({ erro: "tamanhoBytes é obrigatório." }, { status: 400 });
    const resultado = await gerarUploadUrlOriginal(id, { nomeArquivo, tamanhoBytes });
    return NextResponse.json(resultado);
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao gerar URL de upload." }, { status: 400 });
  }
}
