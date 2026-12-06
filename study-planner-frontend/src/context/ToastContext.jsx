import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";

// Small pop-up messages ("Task saved") shown in the bottom-right corner.

const ToastContext = createContext(null);
let nextId = 1;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const { token } = useAuth();
  const [lastToken, setLastToken] = useState(token);

  // Messages belong to one session: remove them when the user logs out
  // (e.g. an "Undo" message must not stay on screen for the next user).
  // This is React's "adjust state during render" pattern, no effect needed.
  if (token !== lastToken) {
    setLastToken(token);
    if (!token) setToasts([]);
  }

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  // options: { actionLabel, onAction, duration }
  // e.g. showToast("Task deleted.", "dark", { actionLabel: "Undo", onAction: restore })
  const showToast = useCallback(
    (message, type = "success", options = {}) => {
      const id = nextId++;
      const { actionLabel, onAction, duration = 4000 } = options;
      setToasts((current) => [...current, { id, message, type, actionLabel, onAction }]);
      setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss]
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-container position-fixed bottom-0 end-0 p-3" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast show align-items-center text-bg-${toast.type} border-0`}
            role={toast.type === "danger" ? "alert" : "status"}
          >
            <div className="d-flex">
              <div className="toast-body">{toast.message}</div>
              {toast.actionLabel && (
                <button
                  type="button"
                  className="btn btn-sm btn-light my-auto"
                  onClick={() => {
                    toast.onAction?.();
                    dismiss(toast.id);
                  }}
                >
                  {toast.actionLabel}
                </button>
              )}
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                aria-label="Close"
                onClick={() => dismiss(toast.id)}
              />
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
