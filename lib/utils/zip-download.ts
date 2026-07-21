"use client";

import { downloadZip } from "client-zip";

export interface ArquivoParaZip {
  nome: string;
  url: string;
}

/**
 * Monta um ZIP no navegador a partir de signed URLs e dispara o download.
 * Feito 100% client-side (client-zip usa streams, não guarda tudo em
 * memória de uma vez) para não precisar de uma função serverless seguindo
 * dezenas de RAWs de 30-100MB — isso estouraria o limite de execução/
 * memória do free tier da Vercel.
 */
export async function baixarTudoComoZip(arquivos: ArquivoParaZip[], nomeZip: string, onProgresso?: (concluidos: number, total: number) => void) {
  let concluidos = 0;

  const entradas = arquivos.map(async (arquivo) => {
    const resposta = await fetch(arquivo.url);
    if (!resposta.ok) {
      throw new Error(`Falha ao baixar ${arquivo.nome} (HTTP ${resposta.status})`);
    }
    concluidos += 1;
    onProgresso?.(concluidos, arquivos.length);
    return { name: arquivo.nome, input: resposta };
  });

  const blob = await downloadZip(await Promise.all(entradas)).blob();

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeZip;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
