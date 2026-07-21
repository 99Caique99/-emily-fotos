"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

interface OpcoesConfirm {
  titulo?: string;
  mensagem: string;
  textoConfirmar?: string;
  perigo?: boolean;
}

type ConfirmFn = (opcoes: OpcoesConfirm) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

/** Diálogo de confirmação estilizado — substitui o confirm() nativo do
 * navegador (que é feio e não combina com o resto do app) por um modal
 * consistente com o design system, resolvido via Promise pra manter a
 * mesma ergonomia de uso: `if (await confirmar({ mensagem: "..." })) { ... }`. */
export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [opcoes, setOpcoes] = useState<OpcoesConfirm | null>(null);
  const [resolver, setResolver] = useState<((valor: boolean) => void) | null>(null);

  const confirmar = useCallback<ConfirmFn>((novasOpcoes) => {
    return new Promise((resolve) => {
      setOpcoes(novasOpcoes);
      setResolver(() => resolve);
    });
  }, []);

  function responder(valor: boolean) {
    resolver?.(valor);
    setOpcoes(null);
    setResolver(null);
  }

  return (
    <ConfirmContext.Provider value={confirmar}>
      {children}
      <Modal aberto={!!opcoes} onFechar={() => responder(false)} titulo={opcoes?.titulo ?? "Confirmar ação"}>
        <p className="text-sm text-ink-600">{opcoes?.mensagem}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variante="ghost" onClick={() => responder(false)}>
            Cancelar
          </Button>
          <Button
            variante={opcoes?.perigo ? "primary" : "accent"}
            className={opcoes?.perigo ? "!bg-red-600 hover:!bg-red-700" : ""}
            onClick={() => responder(true)}
          >
            {opcoes?.textoConfirmar ?? "Confirmar"}
          </Button>
        </div>
      </Modal>
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm precisa estar dentro de <ConfirmProvider>.");
  return ctx;
}
