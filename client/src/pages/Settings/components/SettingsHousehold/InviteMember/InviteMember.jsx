import NotebookField from "../../../../../components/Notebook/NotebookField";
import NotebookDialog from "../../../../../components/NotebookDialog/NotebookDialog";
import { useState } from "react";
import { useAuth } from "../../../../../context/AuthContext";
import { useHousehold } from "../../../../../context/HouseholdContext";
import { inviteToHousehold } from "../../../../../services/householdInvitationService";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function InviteMember({ onClose, onInvited }) {
    const { token } = useAuth();
    const { selectedHousehold } = useHousehold();

    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState("");
    const [formError, setFormError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    async function handleInvite() {

        if (isLoading) return;

        const trimmedEmail = email.trim();

        setEmailError("");
        setFormError("");

        if (!trimmedEmail) {
            setEmailError("יש להזין כתובת מייל");
            return;
        }

        if (!EMAIL_REGEX.test(trimmedEmail)) {
            setEmailError("כתובת המייל אינה תקינה");
            return;
        }

        const householdId = selectedHousehold?.householdId;

        if (!householdId || !token) {
            setFormError("לא ניתן לשלוח הזמנה כרגע");
            return;
        }

        setIsLoading(true);

        try {
            await inviteToHousehold(
                householdId,
                { email: trimmedEmail },
                token
            );

            onInvited();
            onClose();
        } catch (error) {
            console.error("Error inviting member:", error);

            switch (error.code) {
                case "INVITED_USER_NOT_FOUND":
                    setEmailError("לא נמצא משתמש במערכת עם כתובת מייל זו.");
                    break;

                case "USER_ALREADY_INVITED":
                case "DUPLICATE_KEY":
                    setEmailError("למשתמש זה כבר נשלחה הזמנה למשק הבית.");
                    break;

                case "USER_ALREADY_MEMBER":
                    setEmailError("משתמש זה כבר חבר במשק הבית.");
                    break;

                default:
                    setFormError("שליחת ההזמנה נכשלה. יש לנסות שוב.");
            }
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <NotebookDialog openOnMount noValidate title="הזמנת חבר חדש" illustration="mail"
            onClose={onClose} onSubmit={handleInvite} busy={isLoading} error={formError}
            confirmLabel="שליחת הזמנה" pendingLabel="שולח הזמנה…">
            <NotebookField label="כתובת מייל" type="email" dir="ltr"
                error={emailError} value={email} autoComplete="email"
                onChange={(event) => {
                    setEmail(event.target.value);
                    setEmailError("");
                    setFormError("");
                }} />
        </NotebookDialog>
    );
}

export default InviteMember;
