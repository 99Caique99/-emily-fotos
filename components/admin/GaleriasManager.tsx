"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { GalleryForm } from "@/components/admin/GalleryForm";
import { formatarData, estaExpirada } from "@/lib/utils/format";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { IconPlus } from "@/components/ui/icons";
import type { Client, Gallery } from "@/lib/types/database.types";

export function GaleriasManager({ galeriasIniciais, clientes }: { galeriasIniciais: Gallery[]; clientes: Client[] }) {
  const router = useRouter();
  const confirmar = useConfirm();
  const toast = useToast();
  const [modalAberto, setModalAberto] = useState(false);

  function onSalvo() {
    setModalAberto(false);
    toast("Galeria salva.", "sucesso");
    router.refresh();
  }

  async function remover(galeria: Gallery) {
    const ok = await confirmar({
      mensagem: `Excluir a galeria "${galeria.titulo}"? Todas as fotos serão apagadas permanentemente.`,
      textoConfirmar: "Excluir",
      perigo: true,
    });
    if (!ok) return;
    await fetch(`/api/galleries/${galeria.id}`, { method: "DELETE" });
    toast("Galeria excluída.", "sucesso");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-ink-900">Galerias</h1>
          <p className="mt-1 text-sm text-ink-500">Eventos e ensaios entregues aos clientes.</p>
        </div>
        <Button variante="accent" onClick={() => setModalAberto(true)}>
          <IconPlus /> Nova galeria
        </Button>
      </div>

      {galeriasIniciais.length === 0 ? (
        <EmptyState titulo="Nenhuma galeria criada" descricao="Crie a primeira galeria e vincule aos clientes." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {galeriasIniciais.map((galeria, index) => {
            const expirada = estaExpirada(galeria.expira_em);
            return (
              <div
                key={galeria.id}
                className="card-interactive group flex animate-fade-in-up flex-col gap-3 overflow-hidden p-5"
                style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
              >
                <div className="-mx-5 -mt-5 mb-1 h-1 bg-gradient-to-r from-accent-400 via-accent-300 to-transparent opacity-70 transition-opacity group-hover:opacity-100" />
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-xl text-ink-900">{galeria.titulo}</h3>
                  {expirada && <Badge tom="perigo">Expirada</Badge>}
                  {galeria.senha_extra_hash && <Badge tom="neutro">🔒</Badge>}
                </div>
                <p className="text-sm text-ink-500">{formatarData(galeria.data_evento)}</p>
                <div className="mt-auto flex justify-between gap-2 pt-2">
                  <Link href={`/admin/galerias/${galeria.id}`} className="btn-outline text-xs">
                    Gerenciar fotos
                  </Link>
                  <button className="text-xs text-red-600 transition-colors hover:underline" onClick={() => remover(galeria)}>
                    Excluir
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal aberto={modalAberto} onFechar={() => setModalAberto(false)} titulo="Nova galeria">
        <GalleryForm clientes={clientes} onSalvo={onSalvo} onCancelar={() => setModalAberto(false)} />
      </Modal>
    </div>
  );
}
