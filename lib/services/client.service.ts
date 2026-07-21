import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { ClientInput } from "@/lib/validators/auth.validator";

/**
 * Cadastra o cliente e já cria a conta de login dele (papel "client") com
 * uma senha provisória aleatória — o fluxo real de entrega é a fotógrafa
 * enviar esse link/senha por WhatsApp/e-mail, ou o cliente usar "esqueci
 * minha senha" no primeiro acesso.
 */
export async function criarCliente(input: ClientInput, adminId: string) {
  const admin = createSupabaseAdminClient();

  const senhaProvisoria = crypto.randomUUID().slice(0, 12);

  const { data: authUser, error: authError } = await admin.auth.admin.createUser({
    email: input.email,
    password: senhaProvisoria,
    email_confirm: true,
  });

  if (authError || !authUser.user) {
    throw new Error(authError?.message ?? "Falha ao criar login do cliente.");
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: authUser.user.id,
    role: "client",
    nome: input.nome,
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(authUser.user.id);
    throw new Error(profileError.message);
  }

  const { data: cliente, error: clientError } = await admin
    .from("clients")
    .insert({
      profile_id: authUser.user.id,
      nome: input.nome,
      email: input.email,
      telefone: input.telefone ?? null,
      evento: input.evento ?? null,
      criado_por: adminId,
    })
    .select("*")
    .single();

  if (clientError) {
    await admin.auth.admin.deleteUser(authUser.user.id);
    throw new Error(clientError.message);
  }

  return { cliente, senhaProvisoria };
}

export async function listarClientes() {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("clients").select("*").order("criado_em", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function atualizarCliente(id: string, input: Partial<ClientInput>) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("clients")
    .update({
      ...(input.nome !== undefined ? { nome: input.nome } : {}),
      ...(input.telefone !== undefined ? { telefone: input.telefone } : {}),
      ...(input.evento !== undefined ? { evento: input.evento } : {}),
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Gera uma nova senha provisória pro cliente — usado quando a fotógrafa
 * perdeu/fechou o popup com a senha original e precisa mandar credenciais
 * novas, sem precisar apagar e recriar o cadastro do cliente.
 */
export async function redefinirSenhaCliente(id: string): Promise<string> {
  const admin = createSupabaseAdminClient();

  const { data: cliente, error: clienteError } = await admin.from("clients").select("profile_id").eq("id", id).single();
  if (clienteError) throw new Error(clienteError.message);
  if (!cliente.profile_id) throw new Error("Este cliente ainda não tem login criado.");

  const senhaProvisoria = crypto.randomUUID().slice(0, 12);
  const { error } = await admin.auth.admin.updateUserById(cliente.profile_id, { password: senhaProvisoria });
  if (error) throw new Error(error.message);

  return senhaProvisoria;
}

export async function removerCliente(id: string) {
  const admin = createSupabaseAdminClient();

  const { data: cliente } = await admin.from("clients").select("profile_id").eq("id", id).single();

  const { error } = await admin.from("clients").delete().eq("id", id);
  if (error) throw new Error(error.message);

  // Remove também o login do cliente, já que sem a ficha ele não deveria
  // mais conseguir entrar em nada.
  if (cliente?.profile_id) {
    await admin.auth.admin.deleteUser(cliente.profile_id);
  }
}
