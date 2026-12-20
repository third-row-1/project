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

        if (!householdId || !member.idUser || !token) {
            setFormError("לא ניתן לשנות את ההרשאה כרגע");
            return;
        }

        setIsLoading(true);

        try {
            await setPermission(
                householdId,
                member.idUser,
                newRole,
                token
            );

            onPermissionChanged(member.idUser, newRole);
            setIsSuccess(true);

        } catch (error) {
            console.error("Error changing permission:", error);
            setFormError("שינוי ההרשאה נכשל. יש לנסות שוב.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="set-permission">
            <h3>שינוי הרשאת משתמש</h3>

            {isSuccess ? (
                <>
                    <p role="status">
                        ההרשאה של {member.userName} שונתה בהצלחה: {newRoleLabel}.
                    </p>

                    <div className="household-modal-actions">
                        <button type="button" onClick={onClose}>
                            סגור
                        </button>
                    </div>
                </>
            ) : (
                <>
                    <p>
                        ההרשאה הנוכחית של {member.userName}: {currentRoleLabel}.
                        האם לשנות את ההרשאה ל"{newRoleLabel}"?
                    </p>

                    {formError && (
                        <p className="error" role="alert">
                            {formError}
                        </p>
                    )}

                    <div className="household-modal-actions">
                        <button
                            type="button"
                            onClick={handleSetPermission}
                            disabled={isLoading}
                        >
                            {isLoading ? "מעדכן הרשאה..." : "אישור שינוי"}
                        </button>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                        >
                            ביטול
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

export default SetPermission;