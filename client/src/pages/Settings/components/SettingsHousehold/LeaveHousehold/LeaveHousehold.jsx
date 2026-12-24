import NotebookDialog from "../../../../../components/NotebookDialog/NotebookDialog";
import { useState } from "react";
import { useAuth } from "../../../../../context/AuthContext";
import { useHousehold } from "../../../../../context/HouseholdContext";

import {
    leaveHousehold,
    deleteHousehold
} from "../../../../../services/householdService";

function LeaveHousehold({ onClose }) {
    const { user, token, updateUser } = useAuth();
    const { selectedHousehold, setSelectedHousehold } = useHousehold();

    const [isLoading, setIsLoading] = useState(false);
    const [formError, setFormError] = useState("");
    const [deleteReason, setDeleteReason] = useState(null);

    const requiresDeletion = deleteReason !== null;

    async function handleConfirm() {
        if (isLoading) return;

        setFormError("");

        const householdId = selectedHousehold?.householdId;

        if (!householdId || !token) {
            setFormError("לא ניתן לבצע את הפעולה כרגע");
            return;
        }

        setIsLoading(true);

        try {
            if (requiresDeletion) {
                await deleteHousehold(householdId, token);
            } else {
                await leaveHousehold(householdId, token);
            }

            // עדכון רשימת משקי הבית של המשתמש
            if (Array.isArray(user?.householdList)) {
                updateUser({
                    householdList: user.householdList.filter(
                        household =>
                            String(household.householdId) !==
                            String(householdId)
                    )
                });
            }

            onClose();
            setSelectedHousehold(null);

        } catch (error) {
            if (
                !requiresDeletion &&
                error.status === 403 &&
                (
                    error.code === "LAST_ADMIN" ||
                    error.code === "LAST_HOUSEHOLD_MEMBER"
                )
            ) {
                setDeleteReason(error.code);
                return;
            }

            console.error("Error leaving or deleting household:", error);

            setFormError(
                requiresDeletion
                    ? "מחיקת משק הבית נכשלה. יש לנסות שוב."
                    : "עזיבת משק הבית נכשלה. יש לנסות שוב."
            );

        } finally {
            setIsLoading(false);
        }
    }

    return (
        <NotebookDialog openOnMount
            title={requiresDeletion ? "מחיקת משק הבית" : "עזיבת משק הבית"}
            onClose={onClose} onSubmit={handleConfirm} busy={isLoading} error={formError}
            confirmLabel={requiresDeletion ? "עזיבה ומחיקת משק הבית" : "עזיבת משק הבית"}
            pendingLabel={requiresDeletion ? "מוחק…" : "עוזב…"}>
            {requiresDeletion ? (
                <>
                    <p>{deleteReason === "LAST_ADMIN"
                        ? "אין במשק הבית משתמש מורשה נוסף."
                        : "אין במשק הבית חברים נוספים."}</p>
                    <p>אם תבוצע הפעולה, משק הבית {selectedHousehold?.name} יימחק עבור כל חבריו.
                        לא ניתן לבטל פעולה זו.</p>
                    <p>האם לאשר את מחיקת משק הבית?</p>
                </>
            ) : (
                <p>האם לעזוב את משק הבית {selectedHousehold?.name}?</p>
            )}
        </NotebookDialog>
    );
}

export default LeaveHousehold;
