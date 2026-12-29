import { useEffect, useRef, useState } from "react";
import { NavLink, useSearchParams } from "react-router-dom";
import { Check, XCircle } from "lucide-react";
import { verifyEmail } from "../../../../services/authService";
import AuthNotebook from "../../../../components/AuthNotebook/AuthNotebook";

function VerifyEmail() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [status, setStatus] = useState("loading");
    const [message, setMessage] = useState("");

    const verificationStarted = useRef(false);

    useEffect(() => {
        if (verificationStarted.current) return;

        verificationStarted.current = true;

        async function verify() {
            if (!token) {
                setStatus("error");
                setMessage("קישור האימות אינו תקין");
                return;
            }

            try {
                await verifyEmail(token);

                setStatus("success");
                setMessage("כתובת המייל אומתה והחשבון נוצר בהצלחה!");

            } catch (error) {
                if (error.status === 409) {
                    setStatus("alreadyRegistered");
                    setMessage("כבר קיים חשבון עם כתובת המייל הזאת");
                } else {
                    setStatus("error");

                    if (error.status === 400) {
                        setMessage("קישור האימות אינו תקין או שפג תוקפו");
                    } else {
                        setMessage(
                            "אירעה שגיאה באימות כתובת המייל. נסי שוב מאוחר יותר"
                        );
                    }
                }
            }
        }

        verify();
    }, [token]);

    return (
        <AuthNotebook title="אימות כתובת מייל">

            {status === "loading" && (
                <div className="verification-message">
                    <p>מאמתים את כתובת המייל שלך...</p>
                </div>
            )}

            {status === "success" && (
                <div className="verification-message">
                    <Check size={40} />

                    <h3>ההרשמה הושלמה!</h3>

                    <p>{message}</p>

                    <NavLink
                        to="/login"
                        className="notebook-primary"
                    >
                        מעבר להתחברות
                    </NavLink>
                </div>
            )}

            {status === "error" && (
                <div className="verification-message">
                    <XCircle size={40} />

                    <h3>האימות נכשל</h3>

                    <p>{message}</p>

                    <NavLink
                        to="/register?mode=resend"
                        className="notebook-primary"
                    >
                        בקשת קישור אימות חדש
                    </NavLink>

                    <NavLink to="/login">
                        כבר השלמת הרשמה? מעבר להתחברות
                    </NavLink>
                </div>
            )}

            {status === "alreadyRegistered" && (
                <div className="verification-message">
                    <XCircle size={40} />

                    <h3>החשבון כבר קיים</h3>

                    <p>{message}</p>

                    <NavLink
                        to="/login"
                        className="notebook-primary"
                    >
                        מעבר להתחברות
                    </NavLink>
                </div>
            )}

        </AuthNotebook>
    );
}

export default VerifyEmail;