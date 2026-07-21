"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { Client } from "@/lib/types/database.types";

interface ClientFormProps {
  clienteExistente?: Client;
  onSalvo: (info?: { email: string; senhaProvisoria?: string }) => void;
  onCancelar: () => void;
}

export function ClientForm({ clienteExistente, onSalvo, onCancelar }: ClientFormProps) {
  const [nome, setNome] = useState(clienteExistente?.nome ?? "");
  const [email, setEmail] = useState(clienteExistente?.email ?? "");
  const [telefone, setTelefone] = useState(clienteExistente?.telefone ?? "");
  const [evento, setEvento] = useState(clienteExistente?.evento ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    try {
      const url = clienteExistente ? `/api/clients/${clienteExistente.id}` : "/api/clients";
      const method = clienteExistente ? "PATCH" : "POST";
      const resposta = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, telefone: telefone || null, evento: evento || null }),
      });
      const dados = await resposta.json();

      if (!resposta.ok) {
        setErro(dados.erro ?? "Falha ao salvar cliente.");
        return;
      }

      onSalvo(clienteExistente ? undefined : { email, senhaProvisoria: dados.senhaProvisoria });
    } catch {
      setErro("Falha de conexão.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Nome" required value={nome} onChange={(e) => setNome(e.target.value)} />
      <Input label="E-mail" type="email" required disabled={!!clienteExistente} value={email} onChange={(e) => setEmail(e.target.value)} />
      <Input label="Telefone" value={telefone ?? ""} onChange={(e) => setTelefone(e.target.value)} />
      <Input label="Evento" placeholder="Ex: Casamento João e Maria" value={evento ?? ""} onChange={(e) => setEvento(e.target.value)} />

      {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variante="ghost" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" variante="primary" carregando={carregando}>
          Salvar
        </Button>
      </div>
    </form>
  );
}
