import { calcularEstatisticasDashboard } from "@/lib/services/stats.service";
import { StatsCards } from "@/components/admin/StatsCards";
import { StorageUsageWarning } from "@/components/admin/StorageUsageWarning";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await calcularEstatisticasDashboard();

  return (
    <div className="space-y-8">
      <div className="animate-fade-in-up">
        <span className="inline-block h-1 w-10 rounded-full bg-accent-400" />
        <h1 className="mt-3 font-display text-3xl text-ink-900 sm:text-4xl">Dashboard</h1>
        <p className="mt-2 text-sm text-ink-500">Visão geral das suas galerias e clientes.</p>
      </div>

      <StatsCards stats={stats} />
      <StorageUsageWarning storage={stats.storage} />
    </div>
  );
}
