import NotebookDialog from "../../../../../components/NotebookDialog/NotebookDialog";
import { useState } from "react";
import { useAuth } from "../../../../../context/AuthContext";
import { useHousehold } from "../../../../../context/HouseholdContext";
import { setPermission } from "../../../../../services/householdService";

function SetPermission({ member, onClose, onPermissionChanged }) {
    const { token } = useAuth();
    const { selectedHousehold } = useHousehold();

    const [isLoading, setIsLoading] = useState(false);
    const [formError, setFormError] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);

    const newRole = member.role === "admin" ? "member" : "admin";
    const currentRoleLabel = member.role === "admin" ? "מורשה" : "לא מורשה";
    const newRoleLabel = newRole === "admin" ? "מורשה" : "לא מורשה";

    async function handleSetPermission() {
        if (isLoading) return;

        setFormError("");

        const householdId = selectedHousehold?.householdId;

        if (!householdId || !member.userId || !token) {
            setFormError("לא ניתן לשנות את ההרשאה כרגע");
            return;
        }

        setIsLoading(true);

        try {
            await setPermission(
                householdId,
                member.userId,
                newRole,
                token
            );

            onPermissionChanged(member.userId, newRole);
            setIsSuccess(true);

        } catch (error) {
            console.error("Error changing permission:", error);
            setFormError("שינוי ההרשאה נכשל. יש לנסות שוב.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <NotebookDialog openOnMount title="שינוי הרשאת משתמש"
            onClose={onClose} onSubmit={isSuccess ? undefined : handleSetPermission}
            busy={isLoading} error={formError} cancelLabel={isSuccess ? "סגירה" : "ביטול"}
            confirmLabel="אישור שינוי" pendingLabel="מעדכן הרשאה…">
            {isSuccess ? (
                <p role="status">ההרשאה של {member.userName} שונתה בהצלחה: {currentRoleLabel}.</p>
            ) : (
                <p>ההרשאה הנוכחית של {member.userName}: {currentRoleLabel}.
                    האם לשנות את ההרשאה ל״{newRoleLabel}״?</p>
            )}
        </NotebookDialog>
    );
}

export default SetPermission;
