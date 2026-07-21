import Link from "next/link";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { formatarBytes } from "@/lib/utils/format";
import type { UsoDeStorage } from "@/lib/services/storage-usage.service";

export function StorageUsageWarning({ storage }: { storage: UsoDeStorage }) {
  const tom = storage.alerta === "critico" ? "perigo" : storage.alerta === "atencao" ? "alerta" : "accent";

  return (
    <div className="card animate-fade-in-up p-6" style={{ animationDelay: "280ms" }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wider text-ink-400">Espaço usado</p>
        <p className="text-sm text-ink-600">
          {formatarBytes(storage.usadoBytes)} de {formatarBytes(storage.limiteBytes)}
        </p>
      </div>
      <div className="mt-3">
        <ProgressBar percentual={storage.percentual} tom={tom} />
      </div>
      {storage.alerta !== "ok" && (
        <p className="mt-3 text-sm text-ink-600">
          {storage.alerta === "critico" ? "Armazenamento quase no limite." : "Armazenamento ficando cheio."} Considere{" "}
          <Link href="/admin/galerias" className="font-medium text-accent-600 underline underline-offset-2">
            excluir galerias antigas
          </Link>{" "}
          para liberar espaço.
        </p>
      )}
    </div>
  );
}
