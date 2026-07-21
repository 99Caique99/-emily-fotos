import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { buscarGaleria, validarSenhaExtra } from "@/lib/services/gallery.service";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });

  const corpo = await request.json().catch(() => null);
  const galeria = await buscarGaleria(id);
  const valida = await validarSenhaExtra(galeria, corpo?.senha);

  if (!valida) return NextResponse.json({ erro: "Senha incorreta." }, { status: 401 });
  return NextResponse.json({ ok: true });
}
