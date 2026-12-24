import { useId } from "react";
import "./NotebookDialog.css";

export default function NotebookDialog({
  dialogRef,
  title,
  children,
  error,
  busy,
  confirmLabel,
  pendingLabel,
  onSubmit,
  onClose,
  focusCancel = false,
}) {
  const titleId = useId();

  function handleSubmit(event) {
    event.preventDefault();
    if (!busy) onSubmit(event);
  }

  return (
    <dialog
      ref={dialogRef}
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

        <div className="notebook-dialog__body">
          {children}
          {error && <p className="notebook-dialog__error" role="alert">{error}</p>}
        </div>

        <div className="notebook-dialog__actions">
          <button
            type="button"
            className="notebook-dialog__cancel"
            disabled={busy}
            autoFocus={focusCancel}
            onClick={() => dialogRef.current?.close()}
          >
            ביטול
          </button>

          <button type="submit" className="notebook-primary" disabled={busy}>
            {busy ? pendingLabel : confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}