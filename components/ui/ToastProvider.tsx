"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type TipoToast = "erro" | "sucesso" | "info";

interface Toast {
  id: number;
  mensagem: string;
  tipo: TipoToast;
}

const ToastContext = createContext<((mensagem: string, tipo?: TipoToast) => void) | null>(null);

/** Aviso flutuante temporário — substitui o alert() nativo do navegador, que
 * trava a página e destoa completamente do visual do resto do app. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((mensagem: string, tipo: TipoToast = "info") => {
    const id = Date.now() + Math.random();
    setToasts((atual) => [...atual, { id, mensagem, tipo }]);
    setTimeout(() => {
      setToasts((atual) => atual.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:px-6">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto w-full max-w-sm rounded-xl border px-4 py-3 text-sm shadow-lift backdrop-blur ${
                t.tipo === "erro"
                  ? "border-red-200 bg-red-50/95 text-red-700"
                  : t.tipo === "sucesso"
                    ? "border-emerald-200 bg-emerald-50/95 text-emerald-700"
                    : "border-ink-200 bg-white/95 text-ink-800"
              }`}
            >
              {t.mensagem}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast precisa estar dentro de <ToastProvider>.");
  return ctx;
}
