"use client";

/**
 * Gera, inteiramente no navegador (via <canvas>), a prévia que o cliente vai
 * ver: redimensionada (mais leve que o original) e com marca d'água opcional.
 * Isso roda no upload do ADMIN, não a cada visualização do cliente — então
 * não custa nada de servidor e o original em alta resolução nunca é exposto
 * antes de o admin decidir liberar o download.
 */

const LARGURA_MAXIMA_PREVIEW = 1600;
const QUALIDADE_JPEG = 0.82;

export interface OpcoesMarcaDagua {
  aplicar: boolean;
  texto: string;
}

export async function gerarPreviewComMarcaDagua(
  arquivoJpg: File,
  opcoes: OpcoesMarcaDagua
): Promise<{ blob: Blob; largura: number; altura: number }> {
  const bitmap = await createImageBitmap(arquivoJpg);

  const escala = Math.min(1, LARGURA_MAXIMA_PREVIEW / bitmap.width);
  const largura = Math.round(bitmap.width * escala);
  const altura = Math.round(bitmap.height * escala);

  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D não suportado neste navegador.");

  ctx.drawImage(bitmap, 0, 0, largura, altura);
  bitmap.close();

  if (opcoes.aplicar && opcoes.texto.trim()) {
    desenharMarcaDaguaRepetida(ctx, largura, altura, opcoes.texto.trim());
  }

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Falha ao gerar preview."))),
      "image/jpeg",
      QUALIDADE_JPEG
    );
  });

  return { blob, largura, altura };
}

function desenharMarcaDaguaRepetida(ctx: CanvasRenderingContext2D, largura: number, altura: number, texto: string) {
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 1;
  ctx.font = `${Math.max(18, Math.round(largura / 22))}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const anguloRad = (-28 * Math.PI) / 180;
  const passoX = largura / 2.2;
  const passoY = altura / 4.5;

  ctx.translate(largura / 2, altura / 2);
  ctx.rotate(anguloRad);

  for (let y = -altura; y < altura; y += passoY) {
    for (let x = -largura; x < largura; x += passoX) {
      ctx.strokeText(texto, x, y);
      ctx.fillText(texto, x, y);
    }
  }

  ctx.restore();
}

/** Lê as dimensões de um JPG sem marca d'água (usado quando o admin desativa a marca). */
export async function lerDimensoes(arquivo: File): Promise<{ largura: number; altura: number }> {
  const bitmap = await createImageBitmap(arquivo);
  const dimensoes = { largura: bitmap.width, altura: bitmap.height };
  bitmap.close();
  return dimensoes;
}
