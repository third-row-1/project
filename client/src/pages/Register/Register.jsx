import { Check, UserRound } from "lucide-react";
import { useState } from "react";
import { NavLink, useSearchParams } from "react-router-dom";
import { register } from "../../services/authService";
import AuthNotebook from "../../components/AuthNotebook/AuthNotebook";
import NotebookField from "../../components/Notebook/NotebookField";
import ResendVerification from "./components/ResendVerification/ResendVerification";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;

function Registration() {
  const [searchParams] = useSearchParams();
  const isResendMode = searchParams.get("mode") === "resend";

  const [verificationSent, setVerificationSent] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVerify, setPasswordVerify] = useState("");

  const [fullNameError, setFullNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordVerifyError, setPasswordVerifyError] = useState("");
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function validate() {
    let valid = true;

    if (!fullName.trim()) {
      setFullNameError("יש להזין שם מלא");
      valid = false;
    } else {
      setFullNameError("");
    }

    if (!email.trim()) {
      setEmailError("יש להזין כתובת מייל");
      valid = false;
    } else if (!EMAIL_REGEX.test(email.trim())) {
      setEmailError("יש להזין כתובת מייל תקינה");
      valid = false;
    } else {
      setEmailError("");
    }

    if (!password.trim()) {
      setPasswordError("יש להזין סיסמה");
      valid = false;
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(
        `הסיסמה חייבת להיות לפחות ${MIN_PASSWORD_LENGTH} תווים`
      );
      valid = false;
    } else {
      setPasswordError("");
    }

    if (!passwordVerify.trim()) {
      setPasswordVerifyError("יש להזין אימות סיסמה");
      valid = false;
    } else if (password !== passwordVerify) {
      setPasswordVerifyError("הסיסמאות אינן תואמות");
      valid = false;
    } else {
      setPasswordVerifyError("");
    }

    return valid;
  }

  async function handleRegistration(event) {
    event.preventDefault();
    setFormError("");

    if (!validate()) {
      return;
    }

    setIsLoading(true);

    try {
      await register({
        userName: fullName.trim(),
        email: email.trim(),
        password,
      });

      setVerificationSent(true);
      setPassword("");
      setPasswordVerify("");

    } catch (error) {
      if (error.code === "REGISTRATION_PENDING") {
        setFormError(
          "כבר קיימת בקשת הרשמה לכתובת זו. ניתן לבקש שליחה חוזרת של מייל האימות."
        );
      } else if (error.status === 409) {
        setFormError("כתובת המייל כבר רשומה במערכת");
      } else {
        setFormError(
          "שליחת מייל האימות נכשלה, נסי שוב מאוחר יותר"
        );
      }
    } finally {
      setIsLoading(false);
    }
  }

  // מצב שליחה חוזרת
  if (isResendMode) {
    return (
      <AuthNotebook title="שליחה חוזרת של מייל האימות">

        <ResendVerification initialEmail={email} />

        <p className="auth-footer">
          <NavLink
            to="/register"
            onClick={() => {
              setVerificationSent(false);
              setFormError("");
            }}
          >
            חזרה להרשמה
          </NavLink>
        </p>

      </AuthNotebook>
    );
  }

  return (
    <AuthNotebook title="יצירת חשבון">

      {verificationSent ? (

        // מצב המתנה לאימות המייל
        <div className="verification-message">

          <Check size={40} />

          <h3>כמעט סיימנו!</h3>

          <p>שלחנו לך מייל עם קישור לאישור ההרשמה.</p>

          <p>יש להיכנס לתיבת המייל של:</p>

          <strong dir="ltr">{email}</strong>

          <p>לחצי על הקישור במייל כדי להשלים את ההרשמה.</p>

          <p>לא קיבלת את המייל?</p>

          <NavLink
            to="/register?mode=resend"
            className="notebook-primary"
          >
            שליחה חוזרת של מייל האימות
          </NavLink>

          <button
            type="button"
            className="notebook-secondary"
            onClick={() => setVerificationSent(false)}
          >
            חזרה לטופס ההרשמה
          </button>

        </div>

      ) : (

        // מצב הרשמה רגילה
        <>
          <form
            onSubmit={handleRegistration}
            className="auth-form"
            noValidate
          >
            <NotebookField
              id="fullName"
              label="שם מלא"
              icon={UserRound}
              autoComplete="name"
              value={fullName}
              error={fullNameError}
              disabled={isLoading}
              onChange={(event) =>
                setFullName(event.target.value)
              }
            />

            <NotebookField
              id="email"
              label="כתובת מייל"
              type="email"
              dir="ltr"
              autoComplete="email"
              value={email}
              error={emailError}
              disabled={isLoading}
              onChange={(event) =>
                setEmail(event.target.value)
              }
            />

            <NotebookField
              id="password"
              label="סיסמה"
              type="password"
              autoComplete="new-password"
              value={password}
              error={passwordError}
              disabled={isLoading}
              onChange={(event) =>
                setPassword(event.target.value)
              }
            />

            <NotebookField
              id="passwordVerify"
              label="אימות סיסמה"
              type="password"
              autoComplete="new-password"
              value={passwordVerify}
              error={passwordVerifyError}
              disabled={isLoading}
              onChange={(event) =>
                setPasswordVerify(event.target.value)
              }
            />

            {formError && (
              <p className="notebook-error" role="alert">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="notebook-primary"
              disabled={isLoading}
            >
              <Check size={20} aria-hidden="true" />

              {isLoading
                ? "מכין את ההרשמה..."
                : "יצירת חשבון"}
            </button>

          </form>

          <p className="auth-footer">
            כבר התחלת הרשמה?{" "}
            <NavLink to="/register?mode=resend">
              שליחה חוזרת של מייל האימות
            </NavLink>
          </p>

          <p className="auth-footer">
            כבר יש לך חשבון?{" "}
            <NavLink to="/login">התחברות</NavLink>
          </p>
        </>
      )}

    </AuthNotebook>
  );
}

export default Registration;