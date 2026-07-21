import { redirect } from "next/navigation";
import { existeAdmin } from "@/lib/services/admin-management.service";
import { SetupForm } from "@/components/auth/SetupForm";

export const dynamic = "force-dynamic";

export default async function SetupPage() {
  // Só existe "primeiro acesso" enquanto não houver nenhum admin — depois
  // disso, criar admin novo só pelo painel (ver /admin/administradores).
  if (await existeAdmin()) redirect("/login");

  return <SetupForm />;
}
