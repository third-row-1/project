import { useId, useLayoutEffect, useRef } from "react";
import "./NotebookDialog.css";

export default function NotebookDialog({
  dialogRef,
  openOnMount = false,
  title,
  children,
  error,
  busy,
  confirmLabel,
  pendingLabel,
  onSubmit,
  confirmDisabled = false,
  onClose,
  focusCancel = false,
}) {
  const titleId = useId();
  const internalRef = useRef(null);
  const ref = dialogRef ?? internalRef;

  useLayoutEffect(() => {
    if (openOnMount && ref.current && !ref.current.open) {
      ref.current.showModal();
    }
  }, [openOnMount, ref]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!busy && !confirmDisabled) onSubmit(event);
  }

  return (
    <dialog
      ref={ref}
      className="notebook-dialog"
      dir="rtl"
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(event) => {
        if (busy) event.preventDefault();
      }}
    >
      <form onSubmit={handleSubmit} aria-busy={busy}>
        <h2 id={titleId} className="notebook-title notebook-dialog__title">
          {title}
        </h2>

        <fieldset className="notebook-dialog__body" disabled={busy}>
          {children}
          {error && <p className="notebook-dialog__error" role="alert">{error}</p>}
        </fieldset>

        <div className="notebook-dialog__actions">
          <button
            type="button"
            className="notebook-dialog__cancel"
            disabled={busy}
            autoFocus={focusCancel}
            onClick={() => ref.current?.close()}
          >
            ביטול
          </button>

          <button type="submit" className="notebook-primary" disabled={busy || confirmDisabled}>
            {busy ? pendingLabel : confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
