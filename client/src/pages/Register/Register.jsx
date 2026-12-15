
import { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { register } from '../../services/authService';
import { AuthProvider } from '../../context/AuthContext';

function Registration() {
    const navigate = useNavigate();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordVerify, setPasswordVerify] = useState('');
    const [fullNameError, setFullNameError] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordVerifyError, setPasswordVerifyError] = useState('');
    const [isLoading, setIsLoading] = useState(false);


    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const MIN_PASSWORD_LENGTH = 6;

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
        } else {
            setEmailError('');
        }

        if (!EMAIL_REGEX.test(email.trim())) {
            setEmailError('יש להזין כתובת מייל תקינה');
            valid = false;
        } else {
            setEmailError('');
        }

        if (!password.trim()) {
            setPasswordError('יש להזין סיסמה');
            valid = false;
        } else {
            setPasswordError('');
        }

        if (password.length < 6) {
            setPasswordError('הסיסמה חייבת להיות לפחות 6 תווים');
            valid = false;
        } else {
            setPasswordError('');
        }

        if (password !== passwordVerify) {
            setPasswordVerifyError('הסיסמאות אינן תואמות');
            valid = false;
        } else {
            setPasswordVerifyError('');
        }

        return valid;

    };

    const handleRegistration = async (e) => {
        e.preventDefault();

        if (!validate()) {
            return;
        }

        try {

            const response = await register(

                {
                    name: fullName.trim(),
                    email: email.trim(),
                    password: password
                }
            );
            const data = response.data;

            AuthProvider.register(data.user, data.token);
            navigate('/shopping-list');

        }
        catch (error) {
            if (err.response?.status === 409) {
                setErrors((prev) => ({ ...prev, email: 'כתובת המייל כבר רשומה במערכת' }));
            } else {
                setFormError('ההרשמה נכשלה, נסי שוב מאוחר יותר');
            }
        }
        finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <form onSubmit={handleRegistration} className="login-register-form" noValidate>
                <label htmlFor="fullName">שם מלא</label>
                <input
                    id="fullName"
                    type="text"
                    placeholder="שם מלא"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                />
                {fullNameError && <label className="error-label">{fullNameError}</label>}
                <label htmlFor="email">אימייל</label>
                <input
                    id="email"
                    type="email"
                    placeholder="אימייל"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                {emailError && <label className="error-label">{emailError}</label>}
                <label htmlFor="password">סיסמא</label>
                <input
                    id="password"
                    type="password"
                    placeholder="סיסמה"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                {passwordError && <label className="error-label">{passwordError}</label>}

                <label htmlFor="passwordVerify">אימות סיסמה</label>
                <input
                    id="passwordVerify"
                    type="password"
                    placeholder="אימות סיסמה"
                    value={passwordVerify}
                    onChange={(e) => setPasswordVerify(e.target.value)}
                />
                {passwordVerifyError && <label className="error-label">{passwordVerifyError}</label>}

                <button type="submit" className="full-button" disabled={isLoading}>
                    {isLoading ? 'יוצר חשבון...' : 'יצירת חשבון'}
                </button>

            </form>

            <div>
                <p>כבר יש לך חשבון? <NavLink to="/login">התחבר עכשיו</NavLink></p>
            </div>
        </div>

    )
}

export default Registration;

