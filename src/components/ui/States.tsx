export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="state" role="status" aria-live="polite">
      <div className="spinner" aria-hidden />
      <p>{label}</p>
    </div>
  );
}

export function SkeletonCards({ count = 6 }: { count?: number }) {
  return (
    <div className="grid" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card skeleton-card"><div className="sk sk-img" /><div className="sk sk-line" /><div className="sk sk-line short" /><div className="sk sk-line" /></div>
      ))}
    </div>
  );
}

export function Empty({ title, hint, action }: { title: string; hint?: string; action?: React.ReactNode }) {
  return (
    <div className="state">
      <div className="state-icon" aria-hidden>◎</div>
      <h3>{title}</h3>
      {hint && <p className="muted">{hint}</p>}
      {action}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state state-error" role="alert">
      <div className="state-icon" aria-hidden>!</div>
      <h3>Something went wrong</h3>
      <p className="muted">{message}</p>
      {onRetry && <button className="btn btn-primary" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Badge({ value }: { value?: string }) {
  const v = (value || "—").toLowerCase();
  const tone = ["paid", "confirmed", "approved", "active", "completed", "success", "succeeded"].includes(v)
    ? "ok" : ["cancelled", "rejected", "failed", "inactive", "expired"].includes(v) ? "bad" : "warn";
  return <span className={`badge badge-${tone}`}>{value || "—"}</span>;
}

export function Pagination({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (p: number) => void }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1);
  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="btn btn-ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>← Prev</button>
      {pages.map((p, i) => (
        <span key={p} className="page-wrap">
          {i > 0 && pages[i - 1] < p - 1 && <span className="muted">…</span>}
          <button className={`btn ${p === page ? "btn-primary" : "btn-ghost"}`} aria-current={p === page ? "page" : undefined} onClick={() => onPage(p)}>{p}</button>
        </span>
      ))}
      <button className="btn btn-ghost" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>Next →</button>
    </nav>
  );
}
