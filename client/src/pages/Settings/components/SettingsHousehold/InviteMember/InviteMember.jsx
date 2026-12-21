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

    async function handleInvite(e) {
        e.preventDefault();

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
        <div className="invite-member">
            <h3>הזמנת חבר חדש למשק הבית</h3>

            <form onSubmit={handleInvite} noValidate>
                <label htmlFor="inviteEmail">כתובת מייל</label>

                <input
                    id="inviteEmail"
                    type="email"
                    placeholder="הכנס מייל להזמנה"
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailError("");
                        setFormError("");
                    }}
                    disabled={isLoading}
                    required
                    aria-invalid={!!emailError}
                    aria-describedby={
                        emailError ? "inviteEmailError" : undefined
                    }
                />

                {emailError && (
                    <p id="inviteEmailError" className="error" role="alert">
                        {emailError}
                    </p>
                )}

                {formError && (
                    <p className="error" role="alert">
                        {formError}
                    </p>
                )}

                <div className="household-modal-actions">
                    <button type="submit" disabled={isLoading}>
                        {isLoading ? "שולח הזמנה..." : "שלח הזמנה"}
                    </button>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isLoading}
                    >
                        ביטול
                    </button>
                </div>
            </form>
        </div>
    );
}

export default InviteMember;