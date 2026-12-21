import { useState } from "react";
import { useAuth } from "../../../../../context/AuthContext";
import { useHousehold } from "../../../../../context/HouseholdContext";
import { removeMember } from "../../../../../services/householdService";

function RemoveMember({ member, onClose, onMemberRemoved }) {
    const { token } = useAuth();
    const { selectedHousehold } = useHousehold();

    const [isLoading, setIsLoading] = useState(false);
    const [formError, setFormError] = useState("");

    async function handleRemoveMember() {
        if (isLoading) return;

        setFormError("");

        const householdId = selectedHousehold?.householdId;

        if (!householdId || !member.userId || !token) {
            setFormError("לא ניתן להסיר את המשתמש כרגע");
            return;
        }

        setIsLoading(true);

        try {
            await removeMember(
                householdId,
                member.userId,
                token
            );

            onMemberRemoved(member.userId);
            onClose();

        } catch (error) {
            console.error("Error removing member:", error);
            setFormError("הסרת המשתמש נכשלה. יש לנסות שוב.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="remove-member">
            <h3>הסרת משתמש ממשק הבית</h3>

            <p>
                האם להסיר את {member.userName} ממשק הבית?
            </p>

            {formError && (
                <p className="error" role="alert">
                    {formError}
                </p>
            )}

            <div className="household-modal-actions">
                <button
                    type="button"
                    className="household-remove-button"
                    onClick={handleRemoveMember}
                    disabled={isLoading}
                >
                    {isLoading ? "מסיר משתמש..." : "הסר משתמש"}
                </button>

                <button
                    type="button"
                    onClick={onClose}
                    disabled={isLoading}
                >
                    ביטול
                </button>
            </div>
        </div>
    );
}

export default RemoveMember;