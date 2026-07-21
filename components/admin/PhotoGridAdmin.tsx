"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { formatarBytes } from "@/lib/utils/format";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useToast } from "@/components/ui/ToastProvider";
import type { Photo } from "@/lib/types/database.types";

export function PhotoGridAdmin({ fotos }: { fotos: Photo[] }) {
  const router = useRouter();
  const confirmar = useConfirm();
  const toast = useToast();
  const [previews, setPreviews] = useState<Record<string, string>>({});

  useEffect(() => {
    const fotosComPreview = fotos.filter((f) => f.storage_path_preview);
    fotosComPreview.forEach(async (foto) => {
      const resposta = await fetch(`/api/photos/${foto.id}/preview-url`);
      if (!resposta.ok) return;
      const dados = await resposta.json();
      setPreviews((atual) => ({ ...atual, [foto.id]: dados.url }));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fotos.map((f) => f.id).join(",")]);

  async function remover(foto: Photo) {
    const ok = await confirmar({ mensagem: `Remover "${foto.nome_arquivo}"?`, textoConfirmar: "Remover", perigo: true });
    if (!ok) return;
    await fetch(`/api/photos/${foto.id}`, { method: "DELETE" });
    toast("Foto removida.", "sucesso");
    router.refresh();
  }

  if (fotos.length === 0) {
    return <p className="py-10 text-center text-sm text-ink-400">Nenhuma foto enviada ainda.</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {fotos.map((foto, index) => (
        <div
          key={foto.id}
          className="group relative aspect-square animate-scale-in overflow-hidden rounded-xl bg-ink-100 shadow-soft transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-lift"
          style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}
        >
          {previews[foto.id] ? (
            <Image
              src={previews[foto.id]!}
              alt={foto.nome_arquivo}
              fill
              className="animate-fade-in object-cover transition-transform duration-500 group-hover:scale-105"
              unoptimized
            />
          ) : foto.tipo === "raw" ? (
            <div className="flex h-full w-full items-center justify-center text-xs font-medium tracking-wider text-ink-400">RAW</div>
          ) : (
            <div className="skeleton h-full w-full" />
          )}

          <div className="absolute left-2 top-2">
            <Badge tom={foto.tipo === "raw" ? "neutro" : "accent"}>{foto.tipo.toUpperCase()}</Badge>
          </div>

          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
            <span className="truncate text-xs text-white">{formatarBytes(foto.tamanho_bytes)}</span>
            <button className="text-xs text-white underline transition-colors hover:text-red-300" onClick={() => remover(foto)}>
              Remover
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
