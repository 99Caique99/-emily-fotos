/**
 * Camada decorativa atrás dos cards de login/setup/recuperação de senha:
 * três manchas suaves e desfocadas que flutuam devagar. Puramente visual —
 * position: absolute + pointer-events: none, não afeta layout nem cliques.
 */
export function AuthBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="auth-blob -left-24 -top-24 h-72 w-72 animate-float bg-accent-200/50 sm:h-96 sm:w-96" />
      <div className="auth-blob -bottom-32 -right-16 h-80 w-80 animate-float-delayed bg-ink-200/40 sm:h-[28rem] sm:w-[28rem]" />
      <div className="auth-blob left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 animate-float bg-accent-100/40" />
    </div>
  );
}
