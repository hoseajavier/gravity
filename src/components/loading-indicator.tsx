export function LoadingIndicator({ message = "Memuat...", detail, className = "" }: { message?: string; detail?: string; className?: string }) {
  return <span className={`loading-indicator ${className}`} role="status" aria-live="polite"><span className="loading-spinner" aria-hidden="true"/><span><strong>{message}</strong>{detail && <small>{detail}</small>}</span></span>;
}
