export function EmptyState({ titulo, descricao, acao }: { titulo: string; descricao?: string; acao?: React.ReactNode }) {
  return (
    <div className="flex animate-fade-in-up flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-ink-200 bg-ink-50/50 px-6 py-16 text-center transition-colors hover:border-accent-200">
      <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-accent-100 text-accent-500 animate-float">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="9" cy="10" r="2" />
          <path d="m21 15-5-5L5 21" />
        </svg>
      </div>
      <h3 className="font-display text-xl text-ink-800">{titulo}</h3>
      {descricao && <p className="max-w-sm text-sm text-ink-500">{descricao}</p>}
      {acao}
    </div>
  );
}
