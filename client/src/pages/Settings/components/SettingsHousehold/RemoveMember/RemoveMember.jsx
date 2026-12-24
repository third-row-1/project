import NotebookDialog from "../../../../../components/NotebookDialog/NotebookDialog";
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
        <NotebookDialog openOnMount title="הסרת משתמש ממשק הבית"
            onClose={onClose} onSubmit={handleRemoveMember} busy={isLoading} error={formError}
            confirmLabel="הסר משתמש" pendingLabel="מסיר משתמש…">
            <p>האם להסיר את {member.userName} ממשק הבית?</p>
        </NotebookDialog>
    );
}

export default RemoveMember;
