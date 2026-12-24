
import { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { register } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import AuthNotebook from '../../components/AuthNotebook/AuthNotebook';
import logo from '../../assets/nerd-cart-notebook-logo.webp';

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


    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const MIN_PASSWORD_LENGTH = 8;

    const validate = () => {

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

    };

    const handleRegistration = async (e) => {
        e.preventDefault();

        setFormError('');

        if (!validate()) {
            return;
        }

        setIsLoading(true);


        try {

            const data = await register(

                {
                    userName: fullName.trim(),
                    email: email.trim(),
                    password: password
                }
            );
            const { user, token } = data;

            registerToContext(user, token);
            navigate('/current-shopping-list');

        }
        catch (error) {
            if (error.response?.status === 409) {
                setFormError('כתובת המייל כבר רשומה במערכת');
            } else {
                setFormError('ההרשמה נכשלה, נסי שוב מאוחר יותר');
            }
        }
        finally {
            setIsLoading(false);
        }
    };

        return (
        <AuthNotebook title="התחברות">
            <form onSubmit={handleLogin} className="login-register-form" noValidate>
                <p className="auth-subtitle">התחברות לרשימת הקניות שלך</p>

                <label htmlFor="email">כתובת מייל</label>
                <input
                    id="email"
                    type="email"
                    dir="ltr"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                {emailError && <label className="error-label">{emailError}</label>}

                <label htmlFor="password">סיסמה</label>
                <input
                    id="password"
                    type="password"
                    placeholder="סיסמה"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                {passwordError && <label className="error-label">{passwordError}</label>}

                <NavLink to="/forgotPassword">שכחתי סיסמה</NavLink>

                <button
                    type="submit"
                    className="notebook-primary full-button"
                    disabled={isLoading}
                >
                    {isLoading ? 'מתחבר...' : 'התחברות'}
                </button>
            </form>

            {formError && <label className="error-label">{formError}</label>}

            <p className="auth-footer">
                עוד לא נרשמת? <NavLink to="/register">הרשמה כאן</NavLink>
            </p>
        </AuthNotebook>
    );
}

export default Registration;

