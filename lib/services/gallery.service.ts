import bcrypt from "bcryptjs";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { GalleryInput } from "@/lib/validators/auth.validator";

const SALT_ROUNDS = 12;

export async function criarGaleria(input: GalleryInput, adminId: string) {
  const admin = createSupabaseAdminClient();

  const senhaExtraHash = input.senhaExtra ? await bcrypt.hash(input.senhaExtra, SALT_ROUNDS) : null;

  const { data: galeria, error } = await admin
    .from("galleries")
    .insert({
      titulo: input.titulo,
      descricao: input.descricao ?? null,
      data_evento: input.dataEvento ?? null,
      senha_extra_hash: senhaExtraHash,
      expira_em: input.expiraEm ?? null,
      admin_id: adminId,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  if (input.clientIds.length > 0) {
    await vincularClientes(galeria.id, input.clientIds);
  }

  return galeria;
}

export async function vincularClientes(galleryId: string, clientIds: string[]) {
  const admin = createSupabaseAdminClient();
  const linhas = clientIds.map((clientId) => ({ gallery_id: galleryId, client_id: clientId }));
  const { error } = await admin.from("gallery_clients").upsert(linhas, { onConflict: "gallery_id,client_id" });
  if (error) throw new Error(error.message);
}

export async function desvincularCliente(galleryId: string, clientId: string) {
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("gallery_clients").delete().eq("gallery_id", galleryId).eq("client_id", clientId);
  if (error) throw new Error(error.message);
}

export async function listarGalerias() {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("galleries").select("*").order("criado_em", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function buscarGaleria(id: string) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("galleries").select("*").eq("id", id).single();
  if (error) throw new Error(error.message);
  return data;
}

export async function atualizarGaleria(id: string, input: Partial<GalleryInput>) {
  const admin = createSupabaseAdminClient();

  const patch: Record<string, unknown> = {};
  if (input.titulo !== undefined) patch.titulo = input.titulo;
  if (input.descricao !== undefined) patch.descricao = input.descricao;
  if (input.dataEvento !== undefined) patch.data_evento = input.dataEvento;
  if (input.expiraEm !== undefined) patch.expira_em = input.expiraEm;
  if (input.senhaExtra) patch.senha_extra_hash = await bcrypt.hash(input.senhaExtra, SALT_ROUNDS);

  const { data, error } = await admin.from("galleries").update(patch).eq("id", id).select("*").single();
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Apaga a galeria inteira, incluindo os arquivos no Storage — é o caminho
 * principal para a fotógrafa liberar espaço quando o free tier estiver
 * ficando cheio (ver storage-usage.service.ts).
 */
export async function removerGaleria(id: string) {
  const admin = createSupabaseAdminClient();

  const { data: fotos } = await admin.from("photos").select("storage_path_original, storage_path_preview").eq("gallery_id", id);

  const caminhosOriginais = (fotos ?? []).map((f) => f.storage_path_original);
  const caminhosPreview = (fotos ?? []).filter((f) => f.storage_path_preview).map((f) => f.storage_path_preview as string);

  if (caminhosOriginais.length > 0) await admin.storage.from("originals").remove(caminhosOriginais);
  if (caminhosPreview.length > 0) await admin.storage.from("previews").remove(caminhosPreview);

  const { error } = await admin.from("galleries").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function listarClientesVinculadosIds(galleryId: string): Promise<string[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("gallery_clients").select("client_id").eq("gallery_id", galleryId);
  if (error) throw new Error(error.message);
  return (data ?? []).map((d) => d.client_id);
}

export async function galeriaExpirada(gallery: { expira_em: string | null }): Promise<boolean> {
  if (!gallery.expira_em) return false;
  return new Date(gallery.expira_em).getTime() < Date.now();
}

export async function validarSenhaExtra(gallery: { senha_extra_hash: string | null }, senhaInformada: string | undefined): Promise<boolean> {
  if (!gallery.senha_extra_hash) return true;
  if (!senhaInformada) return false;
  return bcrypt.compare(senhaInformada, gallery.senha_extra_hash);
}
