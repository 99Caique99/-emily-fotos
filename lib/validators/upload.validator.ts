import { z } from "zod";

/** Extensões RAW aceitas pelas principais marcas de câmera. */
const EXTENSOES_RAW = ["cr2", "cr3", "nef", "arw", "dng", "raf", "orf", "rw2"] as const;
const EXTENSOES_JPG = ["jpg", "jpeg"] as const;

export const TAMANHO_MAXIMO_JPG_BYTES = 25 * 1024 * 1024; // 25MB
export const TAMANHO_MAXIMO_RAW_BYTES = 200 * 1024 * 1024; // 200MB

function extensaoDe(nomeArquivo: string): string {
  const partes = nomeArquivo.split(".");
  return partes.length > 1 ? partes[partes.length - 1]!.toLowerCase() : "";
}

export function identificarTipoArquivo(nomeArquivo: string): "jpg" | "raw" | null {
  const ext = extensaoDe(nomeArquivo);
  if ((EXTENSOES_JPG as readonly string[]).includes(ext)) return "jpg";
  if ((EXTENSOES_RAW as readonly string[]).includes(ext)) return "raw";
  return null;
}

/**
 * Validação de tipo/tamanho reforçada no servidor — a validação no
 * navegador (input accept=, checagem antes do upload) é só UX; um
 * atacante pode chamar a API diretamente, então isto é o que realmente
 * protege contra upload malicioso.
 */
export const uploadUrlRequestSchema = z.object({
  nomeArquivo: z.string().min(1).max(255),
  tamanhoBytes: z.number().int().positive(),
});

export interface ResultadoValidacaoUpload {
  valido: boolean;
  erro?: string;
  tipo?: "jpg" | "raw";
}

export function validarArquivoParaUpload(nomeArquivo: string, tamanhoBytes: number): ResultadoValidacaoUpload {
  const tipo = identificarTipoArquivo(nomeArquivo);
  if (!tipo) {
    return { valido: false, erro: "Formato não suportado. Envie JPG ou RAW (CR2, CR3, NEF, ARW, DNG, RAF, ORF, RW2)." };
  }

  const limite = tipo === "jpg" ? TAMANHO_MAXIMO_JPG_BYTES : TAMANHO_MAXIMO_RAW_BYTES;
  if (tamanhoBytes > limite) {
    const limiteMb = Math.round(limite / (1024 * 1024));
    return { valido: false, erro: `Arquivo maior que o limite de ${limiteMb}MB para ${tipo.toUpperCase()}.` };
  }

  if (tamanhoBytes <= 0) {
    return { valido: false, erro: "Arquivo vazio ou corrompido." };
  }

  return { valido: true, tipo };
}
