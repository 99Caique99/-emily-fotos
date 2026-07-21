import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { validarArquivoParaUpload } from "@/lib/validators/upload.validator";

const SEGUNDOS_EXPIRACAO_UPLOAD = 60 * 10; // 10 minutos para concluir o envio do arquivo

export interface PedidoUploadUrl {
  nomeArquivo: string;
  tamanhoBytes: number;
}

/**
 * Valida o arquivo e devolve uma signed upload URL do bucket `originals`.
 * O navegador do admin faz o PUT diretamente pra essa URL — o arquivo
 * (que pode ter 100MB+ de RAW) nunca passa pela função serverless, então
 * não esbarra no limite de payload/tempo de execução do free tier.
 */
export async function gerarUploadUrlOriginal(galleryId: string, pedido: PedidoUploadUrl) {
  const validacao = validarArquivoParaUpload(pedido.nomeArquivo, pedido.tamanhoBytes);
  if (!validacao.valido || !validacao.tipo) {
    throw new Error(validacao.erro ?? "Arquivo inválido.");
  }

  const admin = createSupabaseAdminClient();
  const caminho = `${galleryId}/${crypto.randomUUID()}-${sanitizarNomeArquivo(pedido.nomeArquivo)}`;

  const { data, error } = await admin.storage.from("originals").createSignedUploadUrl(caminho);
  if (error) throw new Error(error.message);

  return { signedUrl: data.signedUrl, token: data.token, path: data.path, tipo: validacao.tipo };
}

export async function gerarUploadUrlPreview(galleryId: string, nomeArquivo: string) {
  const admin = createSupabaseAdminClient();
  const caminho = `${galleryId}/${crypto.randomUUID()}-${sanitizarNomeArquivo(nomeArquivo)}`;
  const { data, error } = await admin.storage.from("previews").createSignedUploadUrl(caminho);
  if (error) throw new Error(error.message);
  return { signedUrl: data.signedUrl, token: data.token, path: data.path };
}

function sanitizarNomeArquivo(nome: string): string {
  return nome.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export interface RegistroFoto {
  galleryId: string;
  nomeArquivo: string;
  tipo: "jpg" | "raw";
  storagePathOriginal: string;
  storagePathPreview?: string | null;
  tamanhoBytes: number;
  largura?: number | null;
  altura?: number | null;
}

export async function registrarFoto(registro: RegistroFoto) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("photos")
    .insert({
      gallery_id: registro.galleryId,
      nome_arquivo: registro.nomeArquivo,
      tipo: registro.tipo,
      storage_path_original: registro.storagePathOriginal,
      storage_path_preview: registro.storagePathPreview ?? null,
      tamanho_bytes: registro.tamanhoBytes,
      largura: registro.largura ?? null,
      altura: registro.altura ?? null,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function listarFotosDaGaleria(galleryId: string) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("photos").select("*").eq("gallery_id", galleryId).order("criado_em", { ascending: true });
  if (error) throw new Error(error.message);
  return data;
}

export async function buscarFoto(photoId: string) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("photos").select("*").eq("id", photoId).single();
  if (error) throw new Error(error.message);
  return data;
}

export async function removerFoto(photoId: string) {
  const admin = createSupabaseAdminClient();
  const foto = await buscarFoto(photoId);

  await admin.storage.from("originals").remove([foto.storage_path_original]);
  if (foto.storage_path_preview) await admin.storage.from("previews").remove([foto.storage_path_preview]);

  const { error } = await admin.from("photos").delete().eq("id", photoId);
  if (error) throw new Error(error.message);
}

export async function gerarPreviewSignedUrl(path: string): Promise<string> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.storage.from("previews").createSignedUrl(path, 60 * 60); // 1h, só para exibir na grade
  if (error) throw new Error(error.message);
  return data.signedUrl;
}

export async function gerarDownloadSignedUrl(bucket: "originals" | "previews", path: string, nomeSugerido: string): Promise<string> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.storage.from(bucket).createSignedUrl(path, SEGUNDOS_EXPIRACAO_UPLOAD, {
    download: nomeSugerido,
  });
  if (error) throw new Error(error.message);
  return data.signedUrl;
}
