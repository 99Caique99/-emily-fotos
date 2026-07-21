import { listarAdmins } from "@/lib/services/admin-management.service";
import { listarClientes } from "@/lib/services/client.service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdministradoresManager } from "@/components/admin/AdministradoresManager";

export const dynamic = "force-dynamic";

export default async function AdministradoresPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [admins, clientes] = await Promise.all([listarAdmins(), listarClientes()]);
  const clientesComLogin = clientes.filter((c) => c.profile_id !== null);

  return <AdministradoresManager adminsIniciais={admins} clientesComLogin={clientesComLogin} usuarioAtualId={user!.id} />;
}
