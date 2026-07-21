import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(6, "A senha precisa ter pelo menos 6 caracteres"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const clientInputSchema = z.object({
  nome: z.string().min(2, "Informe o nome completo"),
  email: z.string().email("E-mail inválido"),
  telefone: z.string().optional().nullable(),
  evento: z.string().optional().nullable(),
});

export type ClientInput = z.infer<typeof clientInputSchema>;

export const setupAdminSchema = z.object({
  nome: z.string().min(2, "Informe o nome completo"),
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres"),
});

export type SetupAdminInput = z.infer<typeof setupAdminSchema>;

export const inviteAdminSchema = z.object({
  nome: z.string().min(2, "Informe o nome completo"),
  email: z.string().email("E-mail inválido"),
});

export type InviteAdminInput = z.infer<typeof inviteAdminSchema>;

export const galleryInputSchema = z.object({
  titulo: z.string().min(2, "Informe um título para a galeria"),
  descricao: z.string().optional().nullable(),
  dataEvento: z.string().optional().nullable(),
  senhaExtra: z.string().min(4).optional().nullable(),
  expiraEm: z.string().optional().nullable(),
  clientIds: z.array(z.string().uuid()).default([]),
});

export type GalleryInput = z.infer<typeof galleryInputSchema>;
