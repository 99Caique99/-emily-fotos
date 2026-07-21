"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { IconDownload } from "@/components/ui/icons";

export function DownloadButton({
  photoId,
  tipo,
  jaBaixado,
  onBaixado,
}: {
  photoId: string;
  tipo: "jpg" | "raw";
  jaBaixado: boolean;
  onBaixado: (photoId: string) => void;
}) {
  const toast = useToast();
  const [carregando, setCarregando] = useState(false);

  async function baixar() {
    setCarregando(true);
    try {
      const resposta = await fetch(`/api/photos/${photoId}/download-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) {
        toast(dados.erro ?? "Falha ao gerar link de download.", "erro");
        return;
      }
      window.location.href = dados.url;
      onBaixado(photoId);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <Button variante={jaBaixado ? "outline" : "accent"} onClick={baixar} carregando={carregando} className="text-xs">
      {jaBaixado ? "✓" : <IconDownload className="h-3.5 w-3.5" />} {tipo.toUpperCase()}
    </Button>
  );
}
