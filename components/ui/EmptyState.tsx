export function EmptyState({ titulo, descricao, acao }: { titulo: string; descricao?: string; acao?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-ink-200 py-16 text-center animate-fade-in">
      <h3 className="font-display text-xl text-ink-800">{titulo}</h3>
      {descricao && <p className="max-w-sm text-sm text-ink-500">{descricao}</p>}
      {acao}
    </div>
  );
}
