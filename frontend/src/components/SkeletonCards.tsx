export function SkeletonCards({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="ps-card p-5 animate-skeleton"
          style={{ animationDelay: `${i * 100}ms` }}
        >
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-full shrink-0" style={{ background: 'var(--ps-bg-elevated)' }} />
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full" style={{ background: 'var(--ps-bg-elevated)' }} />
                <div className="h-3 rounded w-20" style={{ background: 'var(--ps-bg-elevated)' }} />
              </div>
              <div className="h-4 rounded w-3/4" style={{ background: 'var(--ps-bg-elevated)' }} />
              <div className="h-3 rounded w-full" style={{ background: 'var(--skeleton-muted)' }} />
              <div className="h-3 rounded w-2/3" style={{ background: 'var(--skeleton-muted)' }} />
            </div>
          </div>
          <div className="mt-3 flex gap-1.5">
            <div className="h-5 rounded-full w-16" style={{ background: 'var(--skeleton-muted)' }} />
            <div className="h-5 rounded-full w-14" style={{ background: 'var(--skeleton-muted)' }} />
            <div className="h-5 rounded-full w-12" style={{ background: 'var(--skeleton-muted)' }} />
          </div>
          <div className="mt-3 flex items-center gap-4">
            <div className="h-3 rounded w-10" style={{ background: 'var(--skeleton-muted)' }} />
            <div className="h-3 rounded w-10" style={{ background: 'var(--skeleton-muted)' }} />
            <div className="h-3 rounded w-16 ml-auto" style={{ background: 'var(--skeleton-muted)' }} />
          </div>
        </div>
      ))}
    </div>
  );
}
