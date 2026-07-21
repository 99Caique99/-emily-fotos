"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { AuthBackground } from "@/components/auth/AuthBackground";

export default function EsqueciSenhaPage() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    try {
      const supabase = await createSupabaseBrowserClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/redefinir-senha`,
      });

      // Não diferenciamos "e-mail não existe" de "e-mail enviado" na resposta:
      // isso evitaria que alguém use este formulário para descobrir quais
      // e-mails têm conta cadastrada (enumeração de usuários).
      if (error) {
        setErro("Não foi possível enviar o e-mail agora. Tente novamente em instantes.");
        return;
      }
      setEnviado(true);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <AuthBackground />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm"
      >
        <div className="mb-10 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <BrandLogo tamanho="lg" />
          </motion.div>
          <p className="mt-2 text-sm text-ink-500">Recuperar acesso à sua conta</p>
        </div>

        <div className="card space-y-5 p-6 shadow-lift sm:p-8">
          {enviado ? (
            <p className="text-sm text-ink-600">
              Se <strong>{email}</strong> tiver uma conta cadastrada, enviamos um link para redefinir a senha. Confira também a caixa de
              spam.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="text-sm text-ink-600">Informe o e-mail da sua conta e enviaremos um link para você criar uma nova senha.</p>
              <Input label="E-mail" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />

              {erro && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {erro}
                </p>
              )}

              <Button type="submit" variante="primary" carregando={carregando} className="w-full">
                Enviar link
              </Button>
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-ink-500">
          <Link href="/login" className="font-medium text-accent-600 underline underline-offset-2">
            Voltar para o login
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
