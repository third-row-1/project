import { Check, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { register } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import AuthNotebook from '../../components/AuthNotebook/AuthNotebook';
import NotebookField from '../../components/Notebook/NotebookField';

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
            if (error.status === 409) {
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
            <form onSubmit={handleRegistration} className="auth-form" noValidate>
                <NotebookField id="fullName" label="שם מלא" icon={UserRound}
                    autoComplete="name" value={fullName} error={fullNameError}
                    onChange={(event) => setFullName(event.target.value)} />
                <NotebookField id="email" label="כתובת מייל" type="email" dir="ltr"
                    autoComplete="email" value={email} error={emailError}
                    onChange={(event) => setEmail(event.target.value)} />
                <NotebookField id="password" label="סיסמה" type="password"
                    autoComplete="new-password" value={password} error={passwordError}
                    onChange={(event) => setPassword(event.target.value)} />
                <NotebookField id="passwordVerify" label="אימות סיסמה" type="password"
                    autoComplete="new-password" value={passwordVerify} error={passwordVerifyError}
                    onChange={(event) => setPasswordVerify(event.target.value)} />
                {formError && <p className="notebook-error" role="alert">{formError}</p>}
                <button type="submit" className="notebook-primary" disabled={isLoading}>
                    <Check size={20} aria-hidden="true" />
                    {isLoading ? 'יוצר חשבון…' : 'יצירת חשבון'}
                </button>
            </form>
            <p className="auth-footer">
                כבר יש לך חשבון? <NavLink to="/login">התחברות</NavLink>
            </p>
        </AuthNotebook>
    );
}

export default Registration;
