import { listarGalerias } from "@/lib/services/gallery.service";
import { listarClientes } from "@/lib/services/client.service";
import { GaleriasManager } from "@/components/admin/GaleriasManager";

export const dynamic = "force-dynamic";

export default async function GaleriasPage() {
  const [galerias, clientes] = await Promise.all([listarGalerias(), listarClientes()]);
  return <GaleriasManager galeriasIniciais={galerias} clientes={clientes} />;
}
