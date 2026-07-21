import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Limite de storage do free tier configurável via env var — o free tier do
 * Supabase muda de valor com o tempo/plano, então em vez de fixar um número
 * no código deixamos o admin (ou quem fizer o deploy) declarar o limite
 * real em NEXT_PUBLIC_STORAGE_LIMITE_GB.
 */
function limiteBytes(): number {
  const gb = Number(process.env.NEXT_PUBLIC_STORAGE_LIMITE_GB ?? "1");
  return gb * 1024 * 1024 * 1024;
}

export interface UsoDeStorage {
  usadoBytes: number;
  limiteBytes: number;
  percentual: number;
  alerta: "ok" | "atencao" | "critico";
}

export async function calcularUsoDeStorage(): Promise<UsoDeStorage> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("photos").select("tamanho_bytes");
  if (error) throw new Error(error.message);

  const usadoBytes = (data ?? []).reduce((soma, foto) => soma + (foto.tamanho_bytes ?? 0), 0);
  const limite = limiteBytes();
  const percentual = limite > 0 ? Math.min(100, (usadoBytes / limite) * 100) : 0;

  const alerta = percentual >= 95 ? "critico" : percentual >= 80 ? "atencao" : "ok";

  return { usadoBytes, limiteBytes: limite, percentual, alerta };
}
