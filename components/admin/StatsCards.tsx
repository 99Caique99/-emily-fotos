import { CountUp } from "@/components/ui/CountUp";
import type { EstatisticasDashboard } from "@/lib/services/stats.service";

export function StatsCards({ stats }: { stats: EstatisticasDashboard }) {
  const itens = [
    { rotulo: "Clientes", valor: stats.totalClientes },
    { rotulo: "Galerias", valor: stats.totalGalerias },
    { rotulo: "Fotos", valor: stats.totalFotos },
    { rotulo: "Downloads", valor: stats.totalDownloads },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {itens.map((item, index) => (
        <div
          key={item.rotulo}
          className="card-interactive animate-fade-in-up p-6"
          style={{ animationDelay: `${index * 70}ms` }}
        >
          <p className="text-xs font-medium uppercase tracking-wider text-ink-400">{item.rotulo}</p>
          <p className="mt-2 font-display text-4xl text-ink-900">
            <CountUp valor={item.valor} />
          </p>
        </div>
      ))}
    </div>
  );
}
