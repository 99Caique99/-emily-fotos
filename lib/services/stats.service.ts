import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { calcularUsoDeStorage } from "@/lib/services/storage-usage.service";

export interface EstatisticasDashboard {
  totalClientes: number;
  totalGalerias: number;
  totalFotos: number;
  totalDownloads: number;
  storage: Awaited<ReturnType<typeof calcularUsoDeStorage>>;
}

export async function calcularEstatisticasDashboard(): Promise<EstatisticasDashboard> {
  const admin = createSupabaseAdminClient();

  const [{ count: totalClientes }, { count: totalGalerias }, { count: totalFotos }, { count: totalDownloads }, storage] = await Promise.all([
    admin.from("clients").select("*", { count: "exact", head: true }),
    admin.from("galleries").select("*", { count: "exact", head: true }),
    admin.from("photos").select("*", { count: "exact", head: true }),
    admin.from("downloads").select("*", { count: "exact", head: true }),
    calcularUsoDeStorage(),
  ]);

  return {
    totalClientes: totalClientes ?? 0,
    totalGalerias: totalGalerias ?? 0,
    totalFotos: totalFotos ?? 0,
    totalDownloads: totalDownloads ?? 0,
    storage,
  };
}
