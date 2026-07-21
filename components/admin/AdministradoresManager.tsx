"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { formatarData } from "@/lib/utils/format";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { IconPlus } from "@/components/ui/icons";
import type { AdminInfo } from "@/lib/services/admin-management.service";
import type { Client } from "@/lib/types/database.types";

export function AdministradoresManager({
  adminsIniciais,
  clientesComLogin,
  usuarioAtualId,
}: {
  adminsIniciais: AdminInfo[];
  clientesComLogin: Client[];
  usuarioAtualId: string;
}) {
  const router = useRouter();
  const confirmar = useConfirm();
  const toast = useToast();
  const [modalConvite, setModalConvite] = useState(false);
  const [modalPromover, setModalPromover] = useState(false);
  const [senhaGerada, setSenhaGerada] = useState<{ email: string; senha: string } | null>(null);

  async function remover(admin: AdminInfo) {
    const ok = await confirmar({
      mensagem: `Remover o acesso de administrador de "${admin.nome}"? A conta de login dele será excluída.`,
      textoConfirmar: "Remover",
      perigo: true,
    });
    if (!ok) return;
    const resposta = await fetch(`/api/admins/${admin.id}`, { method: "DELETE" });
    if (!resposta.ok) {
      toast((await resposta.json()).erro ?? "Falha ao remover.", "erro");
      return;
    }
    toast("Administrador removido.", "sucesso");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-ink-900">Administradores</h1>
          <p className="mt-1 text-sm text-ink-500">Quem tem acesso total ao painel da Emily Fotos.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {clientesComLogin.length > 0 && (
            <Button variante="outline" onClick={() => setModalPromover(true)}>
              Promover cliente
            </Button>
          )}
          <Button variante="accent" onClick={() => setModalConvite(true)}>
            <IconPlus /> Convidar admin
          </Button>
        </div>
      </div>

      <div className="card animate-fade-in-up overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ink-50 text-xs uppercase tracking-wider text-ink-400">
              <tr>
                <th className="px-5 py-3">Nome</th>
                <th className="px-5 py-3">E-mail</th>
                <th className="px-5 py-3">Desde</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {adminsIniciais.map((admin, index) => (
                <tr
                  key={admin.id}
                  className="animate-fade-in border-t border-ink-100 transition-colors hover:bg-accent-50/40"
                  style={{ animationDelay: `${Math.min(index, 12) * 30}ms` }}
                >
                  <td className="whitespace-nowrap px-5 py-3 font-medium text-ink-900">
                    {admin.nome} {admin.id === usuarioAtualId && <Badge tom="accent">você</Badge>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-ink-600">{admin.email}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-ink-500">{formatarData(admin.criado_em)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    {admin.id !== usuarioAtualId && adminsIniciais.length > 1 && (
                      <button className="text-red-600 transition-colors hover:text-red-700 hover:underline" onClick={() => remover(admin)}>
                        Remover
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal aberto={modalConvite} onFechar={() => setModalConvite(false)} titulo="Convidar administrador">
        <InviteAdminForm
          onSalvo={(info) => {
            setModalConvite(false);
            setSenhaGerada(info);
            router.refresh();
          }}
          onCancelar={() => setModalConvite(false)}
        />
      </Modal>

      <Modal aberto={modalPromover} onFechar={() => setModalPromover(false)} titulo="Promover cliente a administrador">
        <PromoteClientForm
          clientes={clientesComLogin}
          onSalvo={() => {
            setModalPromover(false);
            toast("Cliente promovido a administrador.", "sucesso");
            router.refresh();
          }}
          onCancelar={() => setModalPromover(false)}
        />
      </Modal>

      <Modal aberto={!!senhaGerada} onFechar={() => setSenhaGerada(null)} titulo="Administrador convidado">
        <p className="text-sm text-ink-600">
          Envie estas credenciais provisórias para <strong>{senhaGerada?.email}</strong> — recomende trocar a senha no primeiro acesso.
        </p>
        <p className="mt-3 rounded-lg bg-ink-50 px-4 py-2 font-mono text-sm">{senhaGerada?.senha}</p>
        <div className="mt-4 flex justify-end">
          <Button variante="primary" onClick={() => setSenhaGerada(null)}>
            Entendi
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function InviteAdminForm({ onSalvo, onCancelar }: { onSalvo: (info: { email: string; senha: string }) => void; onCancelar: () => void }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    try {
      const resposta = await fetch("/api/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) {
        setErro(dados.erro ?? "Falha ao convidar administrador.");
        return;
      }
      onSalvo({ email, senha: dados.senhaProvisoria });
    } catch {
      setErro("Falha de conexão.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Nome" required value={nome} onChange={(e) => setNome(e.target.value)} />
      <Input label="E-mail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variante="ghost" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" variante="primary" carregando={carregando}>
          Convidar
        </Button>
      </div>
    </form>
  );
}

function PromoteClientForm({ clientes, onSalvo, onCancelar }: { clientes: Client[]; onSalvo: () => void; onCancelar: () => void }) {
  const [clientId, setClientId] = useState(clientes[0]?.id ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    try {
      const resposta = await fetch("/api/admins/promote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId }),
      });
      if (!resposta.ok) {
        setErro((await resposta.json()).erro ?? "Falha ao promover cliente.");
        return;
      }
      onSalvo();
    } catch {
      setErro("Falha de conexão.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-ink-600">O cliente escolhido passa a ter acesso total ao painel admin, além de continuar como cliente.</p>
      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-500">Cliente</label>
        <select className="input-field" value={clientId} onChange={(e) => setClientId(e.target.value)}>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome} ({c.email})
            </option>
          ))}
        </select>
      </div>
      {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variante="ghost" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" variante="primary" carregando={carregando}>
          Promover
        </Button>
      </div>
    </form>
  );
}
