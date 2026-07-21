import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { buscarFoto, gerarPreviewSignedUrl } from "@/lib/services/photo.service";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });

  try {
    const foto = await buscarFoto(id);
    if (!foto.storage_path_preview) return NextResponse.json({ erro: "Sem prévia disponível." }, { status: 404 });

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();

    if (profile?.role !== "admin") {
      const admin = createSupabaseAdminClient();
      const { data: cliente } = await admin.from("clients").select("id").eq("profile_id", user.id).single();
      const { data: acesso } = cliente
        ? await admin.from("gallery_clients").select("gallery_id").eq("gallery_id", foto.gallery_id).eq("client_id", cliente.id).maybeSingle()
        : { data: null };
      if (!acesso) return NextResponse.json({ erro: "Sem acesso a esta foto." }, { status: 403 });
    }

    const url = await gerarPreviewSignedUrl(foto.storage_path_preview);
    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ erro: e instanceof Error ? e.message : "Falha ao gerar prévia." }, { status: 400 });
  }
}
