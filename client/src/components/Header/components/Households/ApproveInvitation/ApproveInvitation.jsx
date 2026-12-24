import { useState } from "react";
import NotebookDialog from "../../../../NotebookDialog/NotebookDialog";
import { useAuth } from "../../../../../context/AuthContext";
import { acceptInvitation, declineInvitation } from "../../../../../services/householdInvitationService";

const ApproveInvitation = ({ invitation, onClose, onResponded }) => {

    const { token } = useAuth();
    const [status, setStatus] = useState("pending");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleResponse = async (isAccepted) => {
        if (isLoading) return;

        setIsLoading(true);
        setError("");

        try {
            if (isAccepted) {
                await acceptInvitation(invitation.householdId, token);
                setStatus("accepted");
            } else {
                await declineInvitation(invitation.householdId, token);
                setStatus("declined");
            }

            onResponded();

        } catch (err) {
            console.error("Error responding to invitation:", err);
            setError("הפעולה נכשלה, יש לנסות שוב");

        } finally {
            setIsLoading(false);
        }
    };

    const pending = status === "pending";
    const title = pending ? "הזמנה למשק בית"
        : status === "accepted" ? "הצטרפת בהצלחה" : "ההזמנה נדחתה";

    return (
        <NotebookDialog openOnMount title={title} illustration="mail"
            onClose={onClose} onSubmit={pending ? () => handleResponse(true) : undefined}
            busy={isLoading} error={error} confirmLabel="אישור הצטרפות"
            pendingLabel="מעדכן…" cancelLabel="סגירה">
            <p role={pending ? undefined : "status"}>
                {pending ? `הוזמנת למשק הבית ״${invitation.name}״.`
                    : status === "accepted" ? `ברוכים הבאים למשק הבית ״${invitation.name}״.`
                    : `דחית את ההזמנה למשק הבית ״${invitation.name}״.`}
            </p>
            {pending && (
                <button type="button" className="notebook-secondary" onClick={() => handleResponse(false)}>
                    דחיית הזמנה
                </button>
            )}
        </NotebookDialog>
    );
};

export default ApproveInvitation;
