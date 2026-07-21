import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { solicitarDownload } from "@/lib/services/download.service";
import { buscarFoto, gerarDownloadSignedUrl } from "@/lib/services/photo.service";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  const corpo = await request.json().catch(() => null);
  const tipo: "jpg" | "raw" = corpo?.tipo === "raw" ? "raw" : "jpg";

  try {
    if (profile?.role === "admin") {
      // Admin pode baixar qualquer foto para conferência, sem contar como
      // "download do cliente" nas estatísticas.
      const foto = await buscarFoto(id);
      const url = await gerarDownloadSignedUrl("originals", foto.storage_path_original, foto.nome_arquivo);
      return NextResponse.json({ url });
    }

    const { data: cliente } = await supabase.from("clients").select("id").eq("profile_id", user.id).single();
    if (!cliente) return NextResponse.json({ erro: "Ficha de cliente não encontrada." }, { status: 404 });

    const url = await solicitarDownload({ photoId: id, clientId: cliente.id, tipo });
    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao gerar link de download." }, { status: 400 });
  }
}
