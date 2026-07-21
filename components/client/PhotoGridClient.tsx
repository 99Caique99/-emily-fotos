"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import { DownloadButton } from "@/components/client/DownloadButton";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { baixarTudoComoZip } from "@/lib/utils/zip-download";
import { formatarBytes } from "@/lib/utils/format";
import type { Photo } from "@/lib/types/database.types";

/** Agrupa as linhas de photos pelo nome-base (sem extensão): uma "foto"
 * lógica pode ter uma linha JPG e uma linha RAW — aqui elas viram um único
 * card com os dois botões de download, como pedido ("escolher JPG ou RAW"). */
function agruparPorNomeBase(fotos: Photo[]) {
  const grupos = new Map<string, { jpg?: Photo; raw?: Photo }>();
  for (const foto of fotos) {
    const base = foto.nome_arquivo.replace(/\.[^.]+$/, "");
    const grupo = grupos.get(base) ?? {};
    grupo[foto.tipo] = foto;
    grupos.set(base, grupo);
  }
  return Array.from(grupos.entries()).map(([base, grupo]) => ({ base, ...grupo }));
}

export function PhotoGridClient({ fotos, downloadedIdsIniciais, galeriaTitulo }: { fotos: Photo[]; downloadedIdsIniciais: string[]; galeriaTitulo: string }) {
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [baixados, setBaixados] = useState<Set<string>>(new Set(downloadedIdsIniciais));
  const [lightboxAberto, setLightboxAberto] = useState(false);
  const [indiceAtual, setIndiceAtual] = useState(0);
  const [progressoZip, setProgressoZip] = useState<{ atual: number; total: number } | null>(null);

  const grupos = useMemo(() => agruparPorNomeBase(fotos), [fotos]);
  const fotosComPreview = useMemo(() => fotos.filter((f) => f.storage_path_preview), [fotos]);

  useEffect(() => {
    fotosComPreview.forEach(async (foto) => {
      const resposta = await fetch(`/api/photos/${foto.id}/preview-url`);
      if (!resposta.ok) return;
      const dados = await resposta.json();
      setPreviews((atual) => ({ ...atual, [foto.id]: dados.url }));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fotosComPreview.map((f) => f.id).join(",")]);

  function marcarBaixado(photoId: string) {
    setBaixados((atual) => new Set(atual).add(photoId));
  }

  async function baixarTudo() {
    setProgressoZip({ atual: 0, total: fotos.length });
    try {
      const arquivos = await Promise.all(
        fotos.map(async (foto) => {
          const resposta = await fetch(`/api/photos/${foto.id}/download-url`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ tipo: foto.tipo }),
          });
          const dados = await resposta.json();
          marcarBaixado(foto.id);
          return { nome: foto.nome_arquivo, url: dados.url as string };
        })
      );

      await baixarTudoComoZip(arquivos, `${galeriaTitulo}.zip`, (atual, total) => setProgressoZip({ atual, total }));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Falha ao gerar o ZIP.");
    } finally {
      setProgressoZip(null);
    }
  }

  const slidesLightbox = fotosComPreview.map((f) => ({ src: previews[f.id] ?? "" })).filter((s) => s.src);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-500">
          {fotos.length} arquivo{fotos.length === 1 ? "" : "s"} · {baixados.size} já baixado{baixados.size === 1 ? "" : "s"}
        </p>
        <Button variante="primary" onClick={baixarTudo} disabled={!!progressoZip}>
          {progressoZip ? `Preparando ZIP (${progressoZip.atual}/${progressoZip.total})…` : "Baixar tudo em ZIP"}
        </Button>
      </div>

      {progressoZip && <ProgressBar percentual={(progressoZip.atual / progressoZip.total) * 100} />}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {grupos.map((grupo) => {
          const fotoPrincipal = grupo.jpg ?? grupo.raw!;
          const indiceNoLightbox = grupo.jpg ? fotosComPreview.findIndex((f) => f.id === grupo.jpg!.id) : -1;

          return (
            <div key={grupo.base} className="card overflow-hidden">
              <div
                className="relative aspect-square cursor-pointer bg-ink-100"
                onClick={() => {
                  if (indiceNoLightbox >= 0) {
                    setIndiceAtual(indiceNoLightbox);
                    setLightboxAberto(true);
                  }
                }}
              >
                {grupo.jpg && previews[grupo.jpg.id] ? (
                  <Image src={previews[grupo.jpg.id]!} alt={fotoPrincipal.nome_arquivo} fill className="object-cover transition-transform duration-300 hover:scale-105" unoptimized />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-ink-400">{grupo.raw ? "RAW" : "…"}</div>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 p-3">
                <span className="truncate text-xs text-ink-500">{formatarBytes((grupo.jpg?.tamanho_bytes ?? 0) + (grupo.raw?.tamanho_bytes ?? 0))}</span>
                <div className="flex gap-2">
                  {grupo.jpg && <DownloadButton photoId={grupo.jpg.id} tipo="jpg" jaBaixado={baixados.has(grupo.jpg.id)} onBaixado={marcarBaixado} />}
                  {grupo.raw && <DownloadButton photoId={grupo.raw.id} tipo="raw" jaBaixado={baixados.has(grupo.raw.id)} onBaixado={marcarBaixado} />}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Lightbox
        open={lightboxAberto}
        close={() => setLightboxAberto(false)}
        index={indiceAtual}
        slides={slidesLightbox}
        plugins={[Zoom]}
      />
    </div>
  );
}
