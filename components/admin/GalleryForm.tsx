"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { Client, Gallery } from "@/lib/types/database.types";

interface GalleryFormProps {
  clientes: Client[];
  galeriaExistente?: Gallery;
  clientesVinculadosIds?: string[];
  onSalvo: () => void;
  onCancelar: () => void;
}

export function GalleryForm({ clientes, galeriaExistente, clientesVinculadosIds = [], onSalvo, onCancelar }: GalleryFormProps) {
  const [titulo, setTitulo] = useState(galeriaExistente?.titulo ?? "");
  const [descricao, setDescricao] = useState(galeriaExistente?.descricao ?? "");
  const [dataEvento, setDataEvento] = useState(galeriaExistente?.data_evento ?? "");
  const [expiraEm, setExpiraEm] = useState(galeriaExistente?.expira_em?.slice(0, 10) ?? "");
  const [senhaExtra, setSenhaExtra] = useState("");
  const [clientIds, setClientIds] = useState<string[]>(clientesVinculadosIds);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  function alternarCliente(id: string) {
    setClientIds((atual) => (atual.includes(id) ? atual.filter((c) => c !== id) : [...atual, id]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    try {
      const url = galeriaExistente ? `/api/galleries/${galeriaExistente.id}` : "/api/galleries";
      const method = galeriaExistente ? "PATCH" : "POST";
      const resposta = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo,
          descricao: descricao || null,
          dataEvento: dataEvento || null,
          expiraEm: expiraEm ? new Date(expiraEm).toISOString() : null,
          senhaExtra: senhaExtra || undefined,
          clientIds,
        }),
      });
      const dados = await resposta.json();

      if (!resposta.ok) {
        setErro(dados.erro ?? "Falha ao salvar galeria.");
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
    <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
      <Input label="Título" placeholder="Ex: Ensaio de retratos - Dezembro/2026" required value={titulo} onChange={(e) => setTitulo(e.target.value)} />
      <Input label="Descrição" value={descricao ?? ""} onChange={(e) => setDescricao(e.target.value)} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input label="Data do evento" type="date" value={dataEvento ?? ""} onChange={(e) => setDataEvento(e.target.value)} />
        <Input label="Expira em" type="date" value={expiraEm} onChange={(e) => setExpiraEm(e.target.value)} />
      </div>
      <Input
        label="Senha extra (opcional)"
        type="text"
        placeholder={galeriaExistente ? "Deixe em branco para manter" : "Camada extra de proteção"}
        value={senhaExtra}
        onChange={(e) => setSenhaExtra(e.target.value)}
      />

      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-ink-500">Clientes vinculados</p>
        <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-ink-200 p-3">
          {clientes.length === 0 && <p className="text-sm text-ink-400">Cadastre um cliente primeiro.</p>}
          {clientes.map((cliente) => (
            <label key={cliente.id} className="flex items-center gap-2 text-sm text-ink-700">
              <input type="checkbox" checked={clientIds.includes(cliente.id)} onChange={() => alternarCliente(cliente.id)} />
              {cliente.nome} <span className="text-ink-400">({cliente.email})</span>
            </label>
          ))}
        </div>
      </div>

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
