// Tipos escritos à mão espelhando supabase/migrations/0001_schema.sql — usados
// como anotação nas funções de lib/services/** e nas props dos componentes.
//
// Propositalmente NÃO passamos isso como generic para os clients do
// supabase-js (createClient<Database>, createServerClient<Database>...): o
// formato exigido por esse generic mudou entre versões recentes do
// supabase-js/postgrest-js e só é gerado de forma confiável a partir de um
// projeto Supabase real. Preferimos clients "soltos" (sem generic) + os
// tipos explícitos aqui, que são estáveis independente da versão da lib.
//
// Quando o projeto Supabase estiver criado, dá pra gerar o schema oficial e
// (opcionalmente) voltar a tipar os clients com:
//   npx supabase gen types typescript --project-id <id> > lib/types/database.types.ts

export type Role = "admin" | "client";
export type TipoArquivo = "jpg" | "raw";

export interface Profile {
  id: string;
  role: Role;
  nome: string;
  telefone: string | null;
  criado_em: string;
}

export interface Client {
  id: string;
  profile_id: string | null;
  nome: string;
  email: string;
  telefone: string | null;
  evento: string | null;
  criado_por: string;
  criado_em: string;
}

export interface Gallery {
  id: string;
  titulo: string;
  descricao: string | null;
  data_evento: string | null;
  senha_extra_hash: string | null;
  expira_em: string | null;
  admin_id: string;
  criado_em: string;
}

export interface GalleryClient {
  gallery_id: string;
  client_id: string;
}

export interface Photo {
  id: string;
  gallery_id: string;
  nome_arquivo: string;
  tipo: TipoArquivo;
  storage_path_original: string;
  storage_path_preview: string | null;
  tamanho_bytes: number;
  largura: number | null;
  altura: number | null;
  criado_em: string;
}

export interface Download {
  id: string;
  photo_id: string;
  client_id: string;
  tipo_baixado: TipoArquivo;
  criado_em: string;
}
