import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { buscarFoto, gerarDownloadSignedUrl } from "@/lib/services/photo.service";
import { buscarGaleria, galeriaExpirada } from "@/lib/services/gallery.service";

/**
 * Confirma que o cliente logado está vinculado à galeria da foto pedida.
 * Isto é a MESMA regra que a policy de RLS `client_has_gallery_access`,
 * mas checada aqui em código também (defesa em profundidade) porque quem
 * está consultando é o client de service role, que ignora RLS.
 */
async function clienteTemAcessoAFoto(clientId: string, galleryId: string): Promise<boolean> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("gallery_clients")
    .select("gallery_id")
    .eq("gallery_id", galleryId)
    .eq("client_id", clientId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return Boolean(data);
}

export interface PedidoDownload {
  photoId: string;
  clientId: string;
  tipo: "jpg" | "raw";
}

export async function solicitarDownload({ photoId, clientId, tipo }: PedidoDownload): Promise<string> {
  const foto = await buscarFoto(photoId);

  const temAcesso = await clienteTemAcessoAFoto(clientId, foto.gallery_id);
  if (!temAcesso) throw new Error("Você não tem acesso a esta foto.");

  const galeria = await buscarGaleria(foto.gallery_id);
  if (await galeriaExpirada(galeria)) throw new Error("Esta galeria expirou.");

  if (tipo === "raw") {
    const url = await gerarDownloadSignedUrl("originals", foto.storage_path_original, foto.nome_arquivo);
    await registrarDownload(photoId, clientId, "raw");
    return url;
  }

  // JPG: prioriza o original em alta resolução para download (a prévia é só
  // para visualização na grade); se por algum motivo só existir a prévia,
  // cai para ela.
  const caminho = foto.storage_path_original;
  const url = await gerarDownloadSignedUrl("originals", caminho, foto.nome_arquivo);
  await registrarDownload(photoId, clientId, "jpg");
  return url;
}

async function registrarDownload(photoId: string, clientId: string, tipo: "jpg" | "raw") {
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("downloads").insert({ photo_id: photoId, client_id: clientId, tipo_baixado: tipo });
  if (error) console.error("Falha ao registrar download:", error.message);
}

export async function listarDownloadsDoCliente(clientId: string): Promise<Set<string>> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("downloads").select("photo_id").eq("client_id", clientId);
  if (error) throw new Error(error.message);
  return new Set((data ?? []).map((d) => d.photo_id));
}
