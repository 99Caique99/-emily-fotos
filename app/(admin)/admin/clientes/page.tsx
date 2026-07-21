import { listarClientes } from "@/lib/services/client.service";
import { ClientesManager } from "@/components/admin/ClientesManager";

export const dynamic = "force-dynamic";

export default async function ClientesPage() {
  const clientes = await listarClientes();
  return <ClientesManager clientesIniciais={clientes} />;
}
