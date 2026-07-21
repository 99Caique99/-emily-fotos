import { calcularEstatisticasDashboard } from "@/lib/services/stats.service";
import { StatsCards } from "@/components/admin/StatsCards";
import { StorageUsageWarning } from "@/components/admin/StorageUsageWarning";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await calcularEstatisticasDashboard();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-ink-900">Dashboard</h1>
        <p className="mt-1 text-sm text-ink-500">Visão geral das suas galerias e clientes.</p>
      </div>

      <StatsCards stats={stats} />
      <StorageUsageWarning storage={stats.storage} />
    </div>
  );
}
