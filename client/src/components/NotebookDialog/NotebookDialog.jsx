import { X } from "lucide-react";
import NotebookFeedback from "../Notebook/NotebookFeedback";
import NotebookArt from "../Notebook/NotebookArt";
import { useId, useLayoutEffect, useRef } from "react";
import closeNotebookDialog from "./closeNotebookDialog";
import "./NotebookDialog.css";

export default function NotebookDialog({
  dialogRef,
  openOnMount = false,
  title,
  illustration,
  description,
  returnFocusRef,
  noValidate = false,
  cancelLabel = "ביטול",
  children,
  error,
  busy,
  confirmLabel,
  secondaryAction,
  pendingLabel,
  onSubmit,
  confirmDisabled = false,
  onClose,
  focusCancel = false,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const internalRef = useRef(null);
  const ref = dialogRef ?? internalRef;

  useLayoutEffect(() => {
    if (openOnMount && ref.current && !ref.current.open) {
      ref.current.showModal();
    }
  }, [openOnMount, ref]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!busy && !confirmDisabled && !ref.current?.hasAttribute("data-closing")) onSubmit?.(event);
  }

  return (
    <dialog
      ref={ref}
      className="notebook-dialog"
      dir="rtl"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={(event) => {
        returnFocusRef?.current?.focus({ preventScroll: true });
        onClose?.(event);
      }}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) closeNotebookDialog(ref.current);
      }}
    >
      <form onSubmit={handleSubmit} aria-busy={busy} noValidate={noValidate}>
        <h2 id={titleId} className="notebook-title notebook-dialog__title">
          {illustration && <NotebookArt name={illustration} width={54} height={54} />}
          {title}
        </h2>

        <fieldset className="notebook-dialog__body" disabled={busy}>
          {description && <p id={descriptionId}>{description}</p>}
          {children}
        </fieldset>
        <NotebookFeedback className="notebook-dialog__error" error>{error}</NotebookFeedback>

        <div className="notebook-dialog__actions">
          <button
            type="button"
            className="notebook-secondary"
            disabled={busy}
            ref={(button) => {
              if (button) button.autofocus = focusCancel;
            }}
            onClick={() => closeNotebookDialog(ref.current)}
          >
            {cancelLabel}
          </button>

          {secondaryAction}
          {onSubmit && (
            <button type="submit" className="notebook-primary" disabled={busy || confirmDisabled}>
              {busy ? pendingLabel : confirmLabel}
            </button>
          )}
        </div>
        <button type="button" className="notebook-dialog__close" aria-label="סגירת חלון"
          disabled={busy} onClick={() => closeNotebookDialog(ref.current)}>
          <X size={21} aria-hidden="true" />
        </button>
      </form>
    </dialog>
  );
}
