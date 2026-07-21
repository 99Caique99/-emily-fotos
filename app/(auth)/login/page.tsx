"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AuthBackground } from "@/components/auth/AuthBackground";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [precisaDeSetup, setPrecisaDeSetup] = useState(false);

  useEffect(() => {
    fetch("/api/setup")
      .then((r) => r.json())
      .then((d) => setPrecisaDeSetup(!d.existeAdmin))
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    try {
      const resposta = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
      const dados = await resposta.json();

      if (!resposta.ok) {
        setErro(dados.erro ?? "Não foi possível entrar.");
        return;
      }

      const destino = searchParams.get("redirect") ?? (dados.role === "admin" ? "/admin" : "/minhas-galerias");
      router.replace(destino);
      router.refresh();
    } catch {
      setErro("Falha de conexão. Tente novamente.");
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
          <p className="mt-2 text-sm text-ink-500">Acesso às suas galerias privadas</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-5 p-6 shadow-lift sm:p-8">
          <Input label="E-mail" type="email" name="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input
            label="Senha"
            type="password"
            name="senha"
            autoComplete="current-password"
            required
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />

          <div className="-mt-2 text-right">
            <Link href="/esqueci-senha" className="text-xs font-medium text-accent-600 underline underline-offset-2">
              Esqueci minha senha
            </Link>
          </div>

          {searchParams.get("redefinida") === "1" && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Senha redefinida! Entre com a nova senha.</p>
          )}

          {erro && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {erro}
            </p>
          )}

          <Button type="submit" variante="primary" carregando={carregando} className="w-full">
            Entrar
          </Button>
        </form>

        {precisaDeSetup && (
          <p className="mt-6 text-center text-sm text-ink-500">
            Primeiro acesso?{" "}
            <Link href="/setup" className="font-medium text-accent-600 underline underline-offset-2">
              Criar conta de administrador
            </Link>
          </p>
        )}

        <p className="mt-6 text-center text-xs text-ink-400">Emily Fotos — entrega profissional de fotografias</p>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
