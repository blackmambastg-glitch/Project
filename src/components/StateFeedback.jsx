import { AlertTriangle, Inbox } from "lucide-react";

export function LoadingSkeleton({ count = 6 }) {
  return (
    <div className="grid-3" aria-busy="true" aria-label="Loading service records">
      {Array.from({ length: count }).map((_, idx) => (
        <div className="card" key={idx}>
          <div className="skeleton" style={{ height: 140, marginBottom: 14 }} />
          <div className="skeleton" style={{ height: 20, width: "70%", marginBottom: 10 }} />
          <div className="skeleton" style={{ height: 14, width: "90%", marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 14, width: "55%" }} />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="card state-box" role="status">
      <Inbox size={40} color="#475569" aria-hidden="true" style={{ margin: "0 auto 0.75rem" }} />
      <h2 style={{ margin: "0 0 0.4rem", fontSize: "1.18rem" }}>{title}</h2>
      <p style={{ margin: "0 auto 1rem", maxWidth: "46ch", color: "var(--text-muted)" }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner" role="alert">
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
        <AlertTriangle size={20} aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
