"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ClientForm } from "@/components/admin/ClientForm";
import { formatarData } from "@/lib/utils/format";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { IconPlus } from "@/components/ui/icons";
import type { Client } from "@/lib/types/database.types";

export function ClientesManager({ clientesIniciais }: { clientesIniciais: Client[] }) {
  const router = useRouter();
  const confirmar = useConfirm();
  const toast = useToast();
  const [modalAberto, setModalAberto] = useState(false);
  const [clienteEmEdicao, setClienteEmEdicao] = useState<Client | undefined>(undefined);
  const [senhaGerada, setSenhaGerada] = useState<{ email: string; senha: string } | null>(null);
  const [copiado, setCopiado] = useState(false);

  function abrirCriacao() {
    setClienteEmEdicao(undefined);
    setModalAberto(true);
  }

  function abrirEdicao(cliente: Client) {
    setClienteEmEdicao(cliente);
    setModalAberto(true);
  }

  function onSalvo(info?: { email: string; senhaProvisoria?: string }) {
    setModalAberto(false);
    if (info?.senhaProvisoria) {
      setCopiado(false);
      setSenhaGerada({ email: info.email, senha: info.senhaProvisoria });
    } else {
      toast("Cliente atualizado.", "sucesso");
    }
    router.refresh();
  }

  async function remover(cliente: Client) {
    const ok = await confirmar({
      mensagem: `Remover o cliente "${cliente.nome}"? Isso também apaga o login dele.`,
      textoConfirmar: "Remover",
      perigo: true,
    });
    if (!ok) return;
    await fetch(`/api/clients/${cliente.id}`, { method: "DELETE" });
    toast("Cliente removido.", "sucesso");
    router.refresh();
  }

  async function reenviarCredenciais(cliente: Client) {
    const ok = await confirmar({
      mensagem: `Gerar uma nova senha provisória para "${cliente.nome}"? A senha antiga deixa de funcionar.`,
      textoConfirmar: "Gerar nova senha",
    });
    if (!ok) return;
    const resposta = await fetch(`/api/clients/${cliente.id}/reset-password`, { method: "POST" });
    const dados = await resposta.json();
    if (!resposta.ok) {
      toast(dados.erro ?? "Falha ao gerar nova senha.", "erro");
      return;
    }
    setCopiado(false);
    setSenhaGerada({ email: cliente.email, senha: dados.senhaProvisoria });
  }

  async function copiarCredenciais() {
    if (!senhaGerada) return;
    const texto = `Acesse suas fotos em: ${window.location.origin}/login\nE-mail: ${senhaGerada.email}\nSenha: ${senhaGerada.senha}`;
    await navigator.clipboard.writeText(texto);
    setCopiado(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-ink-900">Clientes</h1>
          <p className="mt-1 text-sm text-ink-500">Cadastre e gerencie os clientes com acesso às galerias.</p>
        </div>
        <Button variante="accent" onClick={abrirCriacao}>
          <IconPlus /> Novo cliente
        </Button>
      </div>

      {clientesIniciais.length === 0 ? (
        <EmptyState titulo="Nenhum cliente cadastrado" descricao="Cadastre o primeiro cliente para vincular a uma galeria." />
      ) : (
        <div className="card animate-fade-in-up overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ink-50 text-xs uppercase tracking-wider text-ink-400">
                <tr>
                  <th className="px-5 py-3">Nome</th>
                  <th className="px-5 py-3">E-mail</th>
                  <th className="px-5 py-3">Evento</th>
                  <th className="px-5 py-3">Cadastrado em</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {clientesIniciais.map((cliente, index) => (
                  <tr
                    key={cliente.id}
                    className="animate-fade-in border-t border-ink-100 transition-colors hover:bg-accent-50/40"
                    style={{ animationDelay: `${Math.min(index, 12) * 30}ms` }}
                  >
                    <td className="whitespace-nowrap px-5 py-3 font-medium text-ink-900">{cliente.nome}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink-600">{cliente.email}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink-600">{cliente.evento ?? "—"}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink-500">{formatarData(cliente.criado_em)}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      <div className="flex justify-end gap-3">
                        <button
                          className="text-ink-600 transition-colors hover:text-ink-800 hover:underline"
                          onClick={() => reenviarCredenciais(cliente)}
                        >
                          Reenviar credenciais
                        </button>
                        <button className="text-accent-600 transition-colors hover:text-accent-700 hover:underline" onClick={() => abrirEdicao(cliente)}>
                          Editar
                        </button>
                        <button className="text-red-600 transition-colors hover:text-red-700 hover:underline" onClick={() => remover(cliente)}>
                          Remover
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal aberto={modalAberto} onFechar={() => setModalAberto(false)} titulo={clienteEmEdicao ? "Editar cliente" : "Novo cliente"}>
        <ClientForm clienteExistente={clienteEmEdicao} onSalvo={onSalvo} onCancelar={() => setModalAberto(false)} />
      </Modal>

      <Modal aberto={!!senhaGerada} onFechar={() => setSenhaGerada(null)} titulo="Credenciais de acesso">
        <p className="text-sm text-ink-600">
          Envie estas credenciais provisórias para <strong>{senhaGerada?.email}</strong> — recomende trocar a senha no primeiro acesso.
        </p>
        <div className="mt-3 space-y-1 rounded-lg bg-ink-50 px-4 py-3 font-mono text-sm">
          <p className="break-all text-ink-500">E-mail: {senhaGerada?.email}</p>
          <p className="break-all text-ink-900">Senha: {senhaGerada?.senha}</p>
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button variante="outline" onClick={copiarCredenciais}>
            {copiado ? "Copiado ✓" : "Copiar tudo"}
          </Button>
          <Button variante="primary" onClick={() => setSenhaGerada(null)}>
            Entendi
          </Button>
        </div>
      </Modal>
    </div>
  );
}
