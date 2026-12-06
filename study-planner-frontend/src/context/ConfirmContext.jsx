import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

// "Are you sure?" window used before actions that delete data.
// confirm() returns a Promise, so callers can simply write:
//   if (await confirm({ title, message })) { ...delete... }

const ConfirmContext = createContext(null);

export const ConfirmProvider = ({ children }) => {
  // dialog = { title, message, confirmLabel, resolve } while the window is open
  const [dialog, setDialog] = useState(null);
  const cancelRef = useRef(null);
  const dialogRef = useRef(null);
  const returnFocusRef = useRef(null);

  const confirm = useCallback(
    ({ title, message, confirmLabel = "Delete" }) =>
      new Promise((resolve) => {
        returnFocusRef.current = document.activeElement; // give focus back afterwards
        setDialog({ title, message, confirmLabel, resolve });
      }),
    []
  );

  const close = useCallback(
    (answer) => {
      dialog?.resolve(answer);
      setDialog(null);
      returnFocusRef.current?.focus?.();
    },
    [dialog]
  );

  // Focus "Cancel" first (the safe choice), let Escape close the window, and
  // keep Tab inside the window (focus trap) so the page behind is not reached.
  useEffect(() => {
    if (!dialog) return undefined;
    cancelRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") close(false);
      if (event.key === "Tab" && dialogRef.current) {
        const buttons = [...dialogRef.current.querySelectorAll("button")];
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        } else if (!dialogRef.current.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dialog, close]);

  const value = useMemo(() => ({ confirm }), [confirm]);

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      {dialog && (
        <>
          <div
            className="modal d-block"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-message"
            onClick={(event) => {
              if (event.target === event.currentTarget) close(false); // click outside = cancel
            }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content" ref={dialogRef}>
                <div className="modal-header">
                  <h2 id="confirm-title" className="modal-title h5">
                    {dialog.title}
                  </h2>
                  <button type="button" className="btn-close" aria-label="Close" onClick={() => close(false)} />
                </div>
                <div id="confirm-message" className="modal-body">
                  {dialog.message}
                </div>
                <div className="modal-footer">
                  <button ref={cancelRef} type="button" className="btn btn-outline-secondary" onClick={() => close(false)}>
                    Cancel
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => close(true)}>
                    {dialog.confirmLabel}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop show" />
        </>
      )}
    </ConfirmContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useConfirm = () => useContext(ConfirmContext);
