import { useMemoryNavigation } from '../hooks/useMemoryNavigation';

export function MemoryTimeline() {
  const {
    memories,
    activeMemory,
    visitedIds,
    progressRatio,
    selectMemory,
  } = useMemoryNavigation();

  const visitedSet = new Set(visitedIds);

  return (
    <div className="pointer-events-auto flex flex-col gap-2">
      <div
        aria-hidden="true"
        className="h-[1px] w-full overflow-hidden bg-[var(--her-border-muted)]"
      >
        <div
          className="h-full bg-[var(--her-accent-champagne)]/75 transition-[width] duration-300"
          style={{ width: `${Math.round(progressRatio * 100)}%` }}
        />
      </div>

      <nav
        aria-label="Memory timeline"
        className="flex flex-wrap items-center gap-1.5"
      >
        {memories.map((memory) => {
          const isSelected = memory.id === activeMemory.id;
          const isVisited = visitedSet.has(memory.id);
          const code = String(memory.order).padStart(2, '0');

          return (
            <button
              key={memory.id}
              type="button"
              onClick={() => selectMemory(memory.id)}
              aria-current={isSelected ? 'step' : undefined}
              aria-label={`Select memory ${code}: ${memory.title}`}
              className={`font-mono-tech relative cursor-pointer border px-2.5 py-1 text-[10px] tracking-[0.14em] transition-colors ${
                isSelected
                  ? 'border-[var(--her-ink-ivory)] bg-[var(--her-ink-ivory)] text-[var(--her-bg-void)]'
                  : isVisited
                    ? 'border-[var(--her-accent-champagne)]/45 bg-[var(--her-bg-surface)]/85 text-[var(--her-ink-ivory)] hover:border-[var(--her-border-strong)]'
                    : 'border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/65 text-[var(--her-ink-secondary)] hover:border-[var(--her-border-strong)] hover:text-[var(--her-ink-ivory)]'
              }`}
            >
              {code}
              {isVisited && !isSelected && (
                <span
                  aria-hidden="true"
                  className="ml-1 inline-block h-1 w-1 rounded-full bg-[var(--her-accent-champagne)] align-middle"
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

