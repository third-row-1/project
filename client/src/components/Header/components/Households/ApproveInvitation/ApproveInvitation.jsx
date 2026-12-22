import { useState } from "react";
import "./ApproveInvitation.css";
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

    return (
        <div className="approve-invitation-overlay">
            <div className="approve-invitation-modal">

                {status === "pending" && (
                    <>
                        <h2>
                            הוזמנת למשק הבית של "{invitation.name}"
                        </h2>

                        <button
                            type="button"
                            onClick={() => handleResponse(true)}
                            disabled={isLoading}
                        >
                            לאישור הצטרפות
                        </button>

                        <button
                            type="button"
                            onClick={() => handleResponse(false)}
                            disabled={isLoading}
                        >
                            דחיית הזמנה
                        </button>
                    </>
                )}

                {status === "accepted" && (
                    <>
                        <h2>הצטרפת בהצלחה</h2>

                        <p>
                            ברוכים הבאים למשק הבית של "{invitation.name}"
                        </p>

                        <p>שימוש מוצלח!</p>
                    </>
                )}

                {status === "declined" && (
                    <h2>
                        דחית את ההזמנה למשק הבית "{invitation.name}"
                    </h2>
                )}

                {isLoading && (
                    <p>מתבצע עדכון...</p>
                )}

                {error && (
                    <p className="error">{error}</p>
                )}

                <button
                    type="button"
                    onClick={onClose}
                    disabled={isLoading}
                >
                    סגירה
                </button>

            </div>
        </div>
    );
};

export default ApproveInvitation;