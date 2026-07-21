"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { validarArquivoParaUpload } from "@/lib/validators/upload.validator";
import { gerarPreviewComMarcaDagua, lerDimensoes } from "@/lib/utils/watermark";

interface ItemUpload {
  nome: string;
  status: "pendente" | "enviando" | "concluido" | "erro";
  mensagem?: string;
}

export function UploadDropzone({ galleryId }: { galleryId: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [arrastando, setArrastando] = useState(false);
  const [itens, setItens] = useState<ItemUpload[]>([]);
  const [aplicarMarcaDagua, setAplicarMarcaDagua] = useState(true);
  const [textoMarcaDagua, setTextoMarcaDagua] = useState("EMILY FOTOS - PRÉVIA");
  const [enviando, setEnviando] = useState(false);

  const atualizarItem = useCallback((index: number, patch: Partial<ItemUpload>) => {
    setItens((atual) => atual.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }, []);

  const processarArquivos = useCallback(
    async (arquivos: File[]) => {
      if (arquivos.length === 0) return;
      setEnviando(true);
      setItens(arquivos.map((a) => ({ nome: a.name, status: "pendente" })));

      const supabase = await createSupabaseBrowserClient();

      for (let i = 0; i < arquivos.length; i++) {
        const arquivo = arquivos[i]!;
        atualizarItem(i, { status: "enviando" });

        try {
          const validacao = validarArquivoParaUpload(arquivo.name, arquivo.size);
          if (!validacao.valido || !validacao.tipo) throw new Error(validacao.erro);

          const respostaUrl = await fetch(`/api/galleries/${galleryId}/upload-url`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nomeArquivo: arquivo.name, tamanhoBytes: arquivo.size, destino: "original" }),
          });
          const dadosUrl = await respostaUrl.json();
          if (!respostaUrl.ok) throw new Error(dadosUrl.erro);

          const { error: erroUpload } = await supabase.storage.from("originals").uploadToSignedUrl(dadosUrl.path, dadosUrl.token, arquivo);
          if (erroUpload) throw new Error(erroUpload.message);

          let storagePathPreview: string | null = null;
          let largura: number | null = null;
          let altura: number | null = null;

          if (validacao.tipo === "jpg") {
            const dimensoesOriginais = await lerDimensoes(arquivo);
            largura = dimensoesOriginais.largura;
            altura = dimensoesOriginais.altura;

            const { blob: previewBlob } = await gerarPreviewComMarcaDagua(arquivo, {
              aplicar: aplicarMarcaDagua,
              texto: textoMarcaDagua,
            });

            const nomePreview = arquivo.name.replace(/\.(jpg|jpeg)$/i, "") + "-preview.jpg";
            const respostaPreviewUrl = await fetch(`/api/galleries/${galleryId}/upload-url`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ nomeArquivo: nomePreview, destino: "preview" }),
            });
            const dadosPreviewUrl = await respostaPreviewUrl.json();
            if (!respostaPreviewUrl.ok) throw new Error(dadosPreviewUrl.erro);

            const { error: erroPreview } = await supabase.storage
              .from("previews")
              .uploadToSignedUrl(dadosPreviewUrl.path, dadosPreviewUrl.token, previewBlob);
            if (erroPreview) throw new Error(erroPreview.message);

            storagePathPreview = dadosPreviewUrl.path;
          }

          const respostaRegistro = await fetch(`/api/galleries/${galleryId}/photos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              nomeArquivo: arquivo.name,
              tipo: validacao.tipo,
              storagePathOriginal: dadosUrl.path,
              storagePathPreview,
              tamanhoBytes: arquivo.size,
              largura,
              altura,
            }),
          });
          if (!respostaRegistro.ok) throw new Error((await respostaRegistro.json()).erro);

          atualizarItem(i, { status: "concluido" });
        } catch (e) {
          atualizarItem(i, { status: "erro", mensagem: e instanceof Error ? e.message : "Falha no upload." });
        }
      }

      setEnviando(false);
      router.refresh();
    },
    [galleryId, aplicarMarcaDagua, textoMarcaDagua, router, atualizarItem]
  );

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setArrastando(false);
    processarArquivos(Array.from(e.dataTransfer.files));
  }

  const concluidos = itens.filter((i) => i.status === "concluido").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 rounded-xl bg-ink-50 px-4 py-3 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={aplicarMarcaDagua} onChange={(e) => setAplicarMarcaDagua(e.target.checked)} />
          Aplicar marca d’água nas prévias
        </label>
        {aplicarMarcaDagua && (
          <input
            className="input-field max-w-xs py-1.5"
            value={textoMarcaDagua}
            onChange={(e) => setTextoMarcaDagua(e.target.value)}
            placeholder="Texto da marca d’água"
          />
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setArrastando(true);
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors sm:p-12 ${
          arrastando ? "border-accent-400 bg-accent-50" : "border-ink-200 hover:border-ink-300"
        }`}
      >
        <p className="font-display text-lg text-ink-800 sm:text-xl">Arraste as fotos aqui</p>
        <p className="mt-1 text-sm text-ink-500">ou toque para selecionar — aceita JPG e RAW (CR2, CR3, NEF, ARW, DNG...)</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          accept=".jpg,.jpeg,.cr2,.cr3,.nef,.arw,.dng,.raf,.orf,.rw2"
          onChange={(e) => processarArquivos(Array.from(e.target.files ?? []))}
        />
      </div>

      {itens.length > 0 && (
        <div className="card space-y-3 p-4">
          <div className="flex items-center justify-between text-sm text-ink-600">
            <span>
              {concluidos}/{itens.length} enviados
            </span>
            {enviando && <span className="text-ink-400">Enviando…</span>}
          </div>
          <ProgressBar percentual={(concluidos / itens.length) * 100} />
          <ul className="max-h-48 space-y-1 overflow-y-auto text-sm">
            {itens.map((item, i) => (
              <li key={`${item.nome}-${i}`} className="flex items-center justify-between gap-2">
                <span className="truncate text-ink-700">{item.nome}</span>
                <span
                  className={
                    item.status === "concluido"
                      ? "text-emerald-600"
                      : item.status === "erro"
                        ? "text-red-600"
                        : item.status === "enviando"
                          ? "text-accent-600"
                          : "text-ink-400"
                  }
                >
                  {item.status === "erro" ? item.mensagem : item.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
