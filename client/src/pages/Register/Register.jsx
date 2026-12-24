import { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { register } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import AuthNotebook from '../../components/AuthNotebook/AuthNotebook';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;

function Registration() {
    const navigate = useNavigate();
    const { register: registerToContext } = useAuth();

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordVerify, setPasswordVerify] = useState('');
    const [fullNameError, setFullNameError] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordVerifyError, setPasswordVerifyError] = useState('');
    const [formError, setFormError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    function validate() {
        let valid = true;

        if (!fullName.trim()) {
            setFullNameError('יש להזין שם מלא');
            valid = false;
        } else {
            setFullNameError('');
        }

        if (!email.trim()) {
            setEmailError('יש להזין כתובת מייל');
            valid = false;
        } else if (!EMAIL_REGEX.test(email.trim())) {
            setEmailError('יש להזין כתובת מייל תקינה');
            valid = false;
        } else {
            setEmailError('');
        }

        if (!password.trim()) {
            setPasswordError('יש להזין סיסמה');
            valid = false;
        } else if (password.length < MIN_PASSWORD_LENGTH) {
            setPasswordError(
                `הסיסמה חייבת להיות לפחות ${MIN_PASSWORD_LENGTH} תווים`
            );
            valid = false;
        } else {
            setPasswordError('');
        }

        if (!passwordVerify.trim()) {
            setPasswordVerifyError('יש להזין אימות סיסמה');
            valid = false;
        } else if (password !== passwordVerify) {
            setPasswordVerifyError('הסיסמאות אינן תואמות');
            valid = false;
        } else {
            setPasswordVerifyError('');
        }

        return valid;
    }

    async function handleRegistration(event) {
        event.preventDefault();
        setFormError('');

        if (!validate()) {
            return;
        }

        setIsLoading(true);

        try {
            const { user, token } = await register({
                userName: fullName.trim(),
                email: email.trim(),
                password,
            });

            registerToContext(user, token);
            navigate('/current-shopping-list');
        } catch (error) {
            if (error.response?.status === 409) {
                setFormError('כתובת המייל כבר רשומה במערכת');
            } else {
                setFormError('ההרשמה נכשלה, נסי שוב מאוחר יותר');
            }
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <AuthNotebook title="יצירת חשבון">
            <form
                onSubmit={handleRegistration}
                className="login-register-form"
                noValidate
            >
                <p className="auth-subtitle">הרשמה לעוזר הקניות שלך</p>

                <label htmlFor="fullName">שם מלא</label>
                <input
                    id="fullName"
                    type="text"
                    placeholder="שם מלא"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                />
                {fullNameError && (
                    <p className="error-label">{fullNameError}</p>
                )}

                <label htmlFor="email">כתובת מייל</label>
                <input
                    id="email"
                    type="email"
                    dir="ltr"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                />
                {emailError && <p className="error-label">{emailError}</p>}

                <label htmlFor="password">סיסמה</label>
                <input
                    id="password"
                    type="password"
                    placeholder="סיסמה"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                />
                {passwordError && (
                    <p className="error-label">{passwordError}</p>
                )}

                <label htmlFor="passwordVerify">אימות סיסמה</label>
                <input
                    id="passwordVerify"
                    type="password"
                    placeholder="אימות סיסמה"
                    value={passwordVerify}
                    onChange={(event) => setPasswordVerify(event.target.value)}
                />
                {passwordVerifyError && (
                    <p className="error-label">{passwordVerifyError}</p>
                )}

                <button
                    type="submit"
                    className="notebook-primary full-button"
                    disabled={isLoading}
                >
                    {isLoading ? 'יוצר חשבון...' : 'יצירת חשבון'}
                </button>
            </form>

            {formError && (
                <p className="error-label" role="alert">{formError}</p>
            )}

            <p className="auth-footer">
                כבר יש לך חשבון? <NavLink to="/login">התחברות</NavLink>
            </p>
        </AuthNotebook>
    );
}

export default Registration;