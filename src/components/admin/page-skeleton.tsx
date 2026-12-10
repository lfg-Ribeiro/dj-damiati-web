/** Espaço reservado enquanto os dados da página carregam. */
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando" className="animate-pulse">
      <div className="mb-8 h-9 w-56 rounded-lg bg-white/5" />
      <div className="space-y-3">
        <div className="h-20 rounded-xl bg-white/5" />
        <div className="h-20 rounded-xl bg-white/5" />
        <div className="h-20 rounded-xl bg-white/5" />
      </div>
    </div>
  );
}
