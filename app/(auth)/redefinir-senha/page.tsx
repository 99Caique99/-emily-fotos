"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { AuthBackground } from "@/components/auth/AuthBackground";

type EstadoLink = "verificando" | "valido" | "invalido";

export default function RedefinirSenhaPage() {
  const router = useRouter();
  const [estadoLink, setEstadoLink] = useState<EstadoLink>("verificando");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    let cancelado = false;
    let cancelarInscricao: (() => void) | undefined;

    createSupabaseBrowserClient().then((supabase) => {
      if (cancelado) return;

      // O link do e-mail traz um token na URL que o supabase-js troca por uma
      // sessão de recuperação automaticamente ao carregar a página — por isso
      // escutamos o evento em vez de tentar ler o token nós mesmos.
      const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && session)) {
          setEstadoLink("valido");
        }
      });
      cancelarInscricao = () => subscription.subscription.unsubscribe();

      supabase.auth.getSession().then(({ data }) => {
        if (data.session) setEstadoLink((atual) => (atual === "verificando" ? "valido" : atual));
      });
    });

    const timeoutId = setTimeout(() => {
      setEstadoLink((atual) => (atual === "verificando" ? "invalido" : atual));
    }, 3000);

    return () => {
      cancelado = true;
      cancelarInscricao?.();
      clearTimeout(timeoutId);
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }
    if (senha.length < 8) {
      setErro("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }

    setCarregando(true);
    try {
      const supabase = await createSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({ password: senha });

      if (error) {
        setErro("Não foi possível redefinir a senha. Solicite um novo link.");
        return;
      }

      await supabase.auth.signOut();
      router.replace("/login?redefinida=1");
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
          <p className="mt-2 text-sm text-ink-500">Criar uma nova senha</p>
        </div>

        <div className="card space-y-5 p-6 shadow-lift sm:p-8">
          {estadoLink === "verificando" && <p className="text-sm text-ink-500">Verificando o link…</p>}

          {estadoLink === "invalido" && (
            <p className="text-sm text-ink-600">
              Este link é inválido ou expirou.{" "}
              <Link href="/esqueci-senha" className="font-medium text-accent-600 underline underline-offset-2">
                Solicite um novo
              </Link>
              .
            </p>
          )}

          {estadoLink === "valido" && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="Nova senha"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
              <Input
                label="Confirmar nova senha"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
              />

              {erro && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {erro}
                </p>
              )}

              <Button type="submit" variante="primary" carregando={carregando} className="w-full">
                Salvar nova senha
              </Button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
