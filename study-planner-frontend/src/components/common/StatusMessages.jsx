// Reusable loading, error and empty states.

export const Loading = ({ text = "Loading..." }) => (
  <div className="d-flex align-items-center gap-2 text-muted py-5 justify-content-center" role="status">
    <span className="spinner-border spinner-border-sm" aria-hidden="true" />
    <span>{text}</span>
  </div>
);

export const ErrorMessage = ({ message, onRetry }) => (
  <div className="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-2" role="alert">
    <span>{message}</span>
    {onRetry && (
      <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);

export const EmptyState = ({ title, children }) => (
  <div className="empty-state text-center py-5 px-3">
    <h2 className="h5">{title}</h2>
    <div className="text-muted">{children}</div>
  </div>
);
