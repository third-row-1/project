import { useState } from "react";
import { resendEmailVerification } from "../../../../services/authService";
import NotebookField from "../../../../components/Notebook/NotebookField";
import NotebookFeedback from "../../../../components/Notebook/NotebookFeedback";

function ResendVerification({ initialEmail = "" }) {
    const [email, setEmail] = useState(initialEmail);
    const [password, setPassword] = useState("");
    const [formError, setFormError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    async function handleResend(event) {
        event.preventDefault();

        setFormError("");
        setSuccessMessage("");

        if (!email.trim() || !password) {
            setFormError("יש להזין כתובת מייל וסיסמה");
            return;
        }

        setIsLoading(true);

        try {
            await resendEmailVerification(email.trim(), password);

            setSuccessMessage("מייל אימות חדש נשלח בהצלחה");
            setPassword("");
        } catch (error) {
            if (error.code === "VERIFICATION_RESEND_COOLDOWN") {
                setFormError("יש להמתין דקה לפני שליחה חוזרת");
            } else if (error.code === "INVALID_PENDING_REGISTRATION") {
                setFormError(
                    "פרטי ההרשמה שגויים או שבקשת ההרשמה פגה"
                );
            } else if (error.status === 409) {
                setFormError("כתובת המייל כבר רשומה במערכת");
            } else {
                setFormError("שליחת המייל נכשלה, נסי שוב מאוחר יותר");
            }
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <form onSubmit={handleResend} className="auth-form">
            <NotebookField
                id="resendEmail"
                label="כתובת מייל"
                type="email"
                dir="ltr"
                required
                value={email}
                disabled={isLoading}
                onChange={(event) => setEmail(event.target.value)}
            />

            <NotebookField
                id="resendPassword"
                label="הסיסמה שהוזנה בהרשמה"
                type="password"
                required
                value={password}
                disabled={isLoading}
                onChange={(event) => setPassword(event.target.value)}
            />

            <NotebookFeedback className="notebook-error" error>
                {formError}
            </NotebookFeedback>

            <NotebookFeedback>
                {successMessage}
            </NotebookFeedback>

            <button
                type="submit"
                className="notebook-primary"
                disabled={isLoading}
            >
                {isLoading ? "שולח..." : "שליחת קישור אימות חדש"}
            </button>
        </form>
    );
}

export default ResendVerification;