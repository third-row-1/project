import { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { login } from '../../services/authService.js';
import { useAuth } from '../../context/AuthContext';
import '../../styles/AuthForm.css';
import logo from '../../assets/nerd-cart-logo.png';


function Login() {
    const navigate = useNavigate();
    const { login: loginToContext } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [formError, setFormError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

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

    const handleLogin = async (e) => {
        e.preventDefault();

        setFormError('');

        if (!validate()) {
            return;
        }

        setIsLoading(true);


        try {
            const data = await login({
                email: email.trim(),
                password
            });

            const { user, token } = data;

            loginToContext(user, token);
            navigate('/shopping-list');
        }
        catch (err) {
            console.error('Login error:', err);

            if (err.status === 401) {
                setFormError('אימייל או סיסמה שגויים');
            } else {
                setFormError('ההתחברות נכשלה, נסי שוב מאוחר יותר');
            }
        }
        finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="auth-page">
            <div className="login-registration-form-container">
                <form onSubmit={handleLogin} className="login-register-form" noValidate>
                    <h2>התחברות</h2>
                    <label htmlFor="email">אימייל</label>
                    <input
                        id="email"
                        type="email"
                        placeholder="אימייל"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    {emailError && (<label className="error-label">{emailError}</label>)}
                    <label htmlFor="password">סיסמה</label>
                    <input
                        id="password"
                        type="password"
                        placeholder="סיסמה"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    {passwordError && (<label className="error-label">{passwordError}</label>)}

                    <NavLink to="/forgot-password">שכחתי סיסמה</NavLink>

                    <button type="submit" className="full-button" disabled={isLoading}>
                        {isLoading ? 'מתחבר...' : 'התחברות'}
                    </button>


                </form>

                {formError && (
                    <label className="error-label">{formError}</label>
                )}

                <div>
                    <p>
                        אין לך חשבון? <NavLink to="/register">הירשם עכשיו</NavLink>
                    </p>
                </div>

            </div>
        </main>
    );
}

export default Login;
