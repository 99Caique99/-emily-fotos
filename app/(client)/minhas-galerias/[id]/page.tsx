import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { GalleryPasswordGate } from "@/components/client/GalleryPasswordGate";
import { PhotoGridClient } from "@/components/client/PhotoGridClient";
import { formatarData, estaExpirada } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function GaleriaClientePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  // RLS (client_has_gallery_access) garante que só carrega se o cliente
  // logado estiver vinculado; se não estiver, vem vazio e cai no notFound.
  const { data: galeria } = await supabase.from("galleries").select("*").eq("id", id).single();
  if (!galeria) notFound();

  const expirada = estaExpirada(galeria.expira_em);
  if (expirada) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-center">
        <p className="text-ink-500">Esta galeria expirou e não está mais disponível para visualização.</p>
      </div>
    );
  }

  const { data: fotos } = await supabase.from("photos").select("*").eq("gallery_id", id).order("criado_em", { ascending: true });
  const { data: downloads } = await supabase.from("downloads").select("photo_id");

  const idsDaGaleria = new Set((fotos ?? []).map((f) => f.id));
  const downloadedIds = (downloads ?? []).map((d) => d.photo_id).filter((photoId) => idsDaGaleria.has(photoId));

  return (
    <GalleryPasswordGate galleryId={id} exigido={!!galeria.senha_extra_hash}>
      <div className="space-y-6">
        <div className="animate-fade-in-up border-b border-ink-100 pb-6">
          <span className="inline-block h-1 w-10 rounded-full bg-accent-400" />
          <h1 className="mt-3 font-display text-3xl text-ink-900 sm:text-4xl md:text-5xl">{galeria.titulo}</h1>
          <p className="mt-2 text-sm text-ink-500">{formatarData(galeria.data_evento)}</p>
          {galeria.descricao && <p className="mt-3 max-w-2xl text-sm text-ink-600">{galeria.descricao}</p>}
        </div>

        <PhotoGridClient fotos={fotos ?? []} downloadedIdsIniciais={downloadedIds} galeriaTitulo={galeria.titulo} />
      </div>
    </GalleryPasswordGate>
  );
}
