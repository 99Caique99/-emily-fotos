"use client";

import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function GalleryPasswordGate({ galleryId, exigido, children }: { galleryId: string; exigido: boolean; children: React.ReactNode }) {
  const chave = `emily-fotos-galeria-${galleryId}`;
  const [liberado, setLiberado] = useState(!exigido);
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    // sessionStorage só existe no navegador (o componente é renderizado no
    // servidor primeiro) — por isso a leitura só pode acontecer aqui, num
    // efeito de "sincronizar com sistema externo" após a montagem, e não
    // direto no corpo do componente.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (exigido && sessionStorage.getItem(chave) === "ok") setLiberado(true);
  }, [chave, exigido]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    try {
      const resposta = await fetch(`/api/galleries/${galleryId}/verify-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senha }),
      });
      if (!resposta.ok) {
        setErro((await resposta.json()).erro ?? "Senha incorreta.");
        return;
      }
      sessionStorage.setItem(chave, "ok");
      setLiberado(true);
    } finally {
      setCarregando(false);
    }
  }

  if (liberado) return <>{children}</>;

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
      <BrandLogo tamanho="md" />
      <p className="text-sm text-ink-500">Esta galeria tem uma senha extra de proteção.</p>
      <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-3">
        <Input type="password" placeholder="Senha da galeria" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <Button type="submit" variante="primary" carregando={carregando} className="w-full">
          Acessar galeria
        </Button>
      </form>
    </div>
  );
}
