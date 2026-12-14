import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../../services/authService.';

function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [formError, setFormError] = useState('');

    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const validate = () => {
        let valid = true;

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
        } else {
            setPasswordError('');
        }

        return valid;
    };

    const handleLogin = (e) => {
        e.preventDefault();

        if (!validate()) {
            return;
        }

        try {
            const response = login(

                { email: email.trim(), password: password }
            );
            const data = response.data;

            // כאן מטפלים בתשובה: שמירת טוקן/משתמש והמשך ניווט

        }
        catch (err) {
            if (err.response?.status === 401) {
                setFormError('אימייל או סיסמה שגויים');
            } else {
                setFormError('ההתחברות נכשלה, נסי שוב מאוחר יותר');
            }
        }
    };

    return (
        <div className="login-registration-form-container">
            <form onSubmit={handleLogin} className="login-form" noValidate>
                <h2>התחברות</h2>
                <label htmlFor="email">אימייל</label>
                <input
                    id="email"
                    type="email"
                    placeholder="אימייל"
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

                <button type="submit" className="full-button">
                    התחברות
                </button>


            </form>
            {formError && <label className="error-label">{formError}</label>}
            <div>
                <p>
                    {/* לבדוק שזה הנתיב הנכון */}
                    אין לך חשבון? <Link to="/register">הירשם עכשיו</Link>
                </p>
            </div>
        </div>

    )
}

export default Login;
