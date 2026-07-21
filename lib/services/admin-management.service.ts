import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Toda a gestão de "quem é admin" fica isolada aqui, separada de
 * client.service.ts, porque as regras são bem diferentes: só pode existir
 * a criação sem login prévio (bootstrap) uma única vez, e remover um admin
 * exige garantir que sempre sobra pelo menos um.
 */

export async function existeAdmin(): Promise<boolean> {
  const admin = createSupabaseAdminClient();
  const { count, error } = await admin.from("profiles").select("*", { count: "exact", head: true }).eq("role", "admin");
  if (error) throw new Error(error.message);
  return (count ?? 0) > 0;
}

export interface AdminInfo {
  id: string;
  nome: string;
  email: string;
  criado_em: string;
}

/**
 * `profiles` não guarda e-mail (só `clients` guarda, para os clientes) —
 * para admins buscamos o e-mail direto no Auth, já que é a fonte da verdade
 * do login.
 */
export async function listarAdmins(): Promise<AdminInfo[]> {
  const admin = createSupabaseAdminClient();
  const { data: perfis, error } = await admin.from("profiles").select("*").eq("role", "admin").order("criado_em", { ascending: true });
  if (error) throw new Error(error.message);

  const admins = await Promise.all(
    (perfis ?? []).map(async (perfil) => {
      const { data } = await admin.auth.admin.getUserById(perfil.id);
      return { id: perfil.id, nome: perfil.nome, email: data.user?.email ?? "—", criado_em: perfil.criado_em };
    })
  );

  return admins;
}

/**
 * Cria a primeira conta admin do sistema — só funciona enquanto nenhum
 * admin existir (checagem feita pelo chamador com existeAdmin() dentro da
 * mesma requisição, para não depender de RLS aqui). A senha é escolhida
 * pela própria pessoa, diferente do convite de admin/cliente que gera uma
 * provisória.
 */
export async function criarPrimeiroAdmin(nome: string, email: string, senha: string) {
  const admin = createSupabaseAdminClient();

  const { data: authUser, error: authError } = await admin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
  });

  if (authError || !authUser.user) {
    throw new Error(authError?.message ?? "Falha ao criar a conta de administrador.");
  }

  const { error: profileError } = await admin.from("profiles").insert({ id: authUser.user.id, role: "admin", nome });

  if (profileError) {
    await admin.auth.admin.deleteUser(authUser.user.id);
    throw new Error(profileError.message);
  }

  return authUser.user.id;
}

/** Convida um novo admin por e-mail, com senha provisória — mesmo padrão de criarCliente. */
export async function convidarAdmin(nome: string, email: string) {
  const admin = createSupabaseAdminClient();
  const senhaProvisoria = crypto.randomUUID().slice(0, 12);

  const { data: authUser, error: authError } = await admin.auth.admin.createUser({
    email,
    password: senhaProvisoria,
    email_confirm: true,
  });

  if (authError || !authUser.user) {
    throw new Error(authError?.message ?? "Falha ao criar login do administrador.");
  }

  const { error: profileError } = await admin.from("profiles").insert({ id: authUser.user.id, role: "admin", nome });

  if (profileError) {
    await admin.auth.admin.deleteUser(authUser.user.id);
    throw new Error(profileError.message);
  }

  return { adminId: authUser.user.id, senhaProvisoria };
}

/** Promove um cliente que já tem login próprio a administrador. */
export async function promoverClienteAAdmin(clientId: string) {
  const admin = createSupabaseAdminClient();

  const { data: cliente, error: clienteError } = await admin.from("clients").select("profile_id, nome").eq("id", clientId).single();
  if (clienteError) throw new Error(clienteError.message);
  if (!cliente.profile_id) throw new Error("Este cliente ainda não tem login próprio — peça para ele acessar pelo menos uma vez antes de promover.");

  const { error } = await admin.from("profiles").update({ role: "admin" }).eq("id", cliente.profile_id);
  if (error) throw new Error(error.message);
}

/**
 * Remove a conta de um admin (exclui o login por completo). Nunca deixa o
 * sistema sem nenhum admin, e ninguém pode remover a própria conta por
 * aqui (evita se trancar fora sem querer).
 */
export async function removerAdmin(adminId: string, solicitanteId: string) {
  if (adminId === solicitanteId) throw new Error("Você não pode remover sua própria conta de administrador.");

  const admins = await listarAdmins();
  if (admins.length <= 1) throw new Error("Não é possível remover o último administrador do sistema.");

  const admin = createSupabaseAdminClient();
  const { error } = await admin.auth.admin.deleteUser(adminId);
  if (error) throw new Error(error.message);
}
