import { CircleCheck, MailMinus } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import NotebookDialog from "../../../../NotebookDialog/NotebookDialog";
import { useAuth } from "../../../../../context/AuthContext";
import { acceptInvitation, declineInvitation } from "../../../../../services/householdInvitationService";
import "./ApproveInvitation.css";

const ApproveInvitation = ({ invitation, onClose, onResponded, returnFocusRef }) => {
    const { token } = useAuth();
    const [status, setStatus] = useState("pending");
    const [pendingAction, setPendingAction] = useState(null);
    const [error, setError] = useState("");
    const busy = pendingAction !== null;
    const resultRef = useRef(null);

    useLayoutEffect(() => {
        if (status !== "pending") resultRef.current?.focus({ preventScroll: true });
    }, [status]);

    async function handleResponse(action) {
        if (busy) return;

        setPendingAction(action);
        setError("");

        try {
            const respond = action === "accept" ? acceptInvitation : declineInvitation;
            await respond(invitation.householdId, token);
            setStatus(action === "accept" ? "accepted" : "declined");
            onResponded();
        } catch (error) {
            console.error("Error responding to invitation:", error);
            setError("הפעולה נכשלה, יש לנסות שוב");
        } finally {
            setPendingAction(null);
        }
    }

    const pending = status === "pending";
    const accepted = status === "accepted";
    const title = pending ? "הזמנה למשק בית" : accepted ? "הצטרפת בהצלחה" : "ההזמנה נדחתה";
    const ResultIcon = accepted ? CircleCheck : MailMinus;

    return (
        <NotebookDialog openOnMount title={title} illustration={pending ? "mail" : undefined}
            onClose={onClose} returnFocusRef={returnFocusRef}
            onSubmit={pending ? () => handleResponse("accept") : undefined}
            busy={busy} error={error} confirmLabel="אישור הצטרפות"
            pendingLabel={pendingAction === "accept" ? "מצטרפים…" : "אישור הצטרפות"} cancelLabel="סגירה"
            secondaryAction={pending && (
                <button type="button" className="notebook-secondary invitation-decline" disabled={busy}
                    onClick={() => handleResponse("decline")}>
                    {pendingAction === "decline" ? "דוחים…" : "דחיית הזמנה"}
                </button>
            )}>
            {pending ? (
                <p className="invitation-household">
                    <span>הוזמנת להצטרף למשק הבית</span>
                    <strong><bdi>{invitation.name}</bdi></strong>
                </p>
            ) : (
                <p className="invitation-response" data-status={status} role="status" ref={resultRef} tabIndex={-1}>
                    <ResultIcon size={23} aria-hidden="true" />
                    <span>{accepted ? "הצטרפת למשק הבית" : "דחית את ההזמנה למשק הבית"} <strong><bdi>{invitation.name}</bdi></strong>.</span>
                </p>
            )}
        </NotebookDialog>
    );
};

export default ApproveInvitation;
