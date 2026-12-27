import { Check } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { login, loginWithGoogle } from '../../services/authService.js';
import { useAuth } from '../../context/AuthContext';
import AuthNotebook from '../../components/AuthNotebook/AuthNotebook';
import NotebookField from '../../components/Notebook/NotebookField';




function Login() {
    const navigate = useNavigate();
    const { login: loginToContext } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [formError, setFormError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
        // מתמלא רק כשהמייל של גוגל כבר שייך לחשבון עם סיסמה
    const [googleCredential, setGoogleCredential] = useState(null);


    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;


    const validate = () => {
        let valid = true;


        if (googleCredential) {
            setEmailError('');
        } else if (!email.trim()) {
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
            const data = googleCredential
                ? await loginWithGoogle({ credential: googleCredential, password })
                : await login({
                    email: email.trim(),
                    password
                });


            const { user, token } = data;


            loginToContext(user, token);
            navigate('/current-shopping-list');
        }
        catch (err) {
            console.error('Login error:', err);


            if (err.code === 'INVALID_GOOGLE_CREDENTIAL') {
                setGoogleCredential(null);
                setFormError('פג תוקף החיבור לגוגל, יש ללחוץ שוב על הכפתור של גוגל');
            } else if (err.status === 401) {
                setFormError(googleCredential ? 'סיסמה שגויה' : 'אימייל או סיסמה שגויים');
            } else {
                setFormError('ההתחברות נכשלה, נסי שוב מאוחר יותר');
            }
        }
        finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSuccess = async ({ credential }) => {
        setFormError('');
        setEmailError('');
        setPasswordError('');
        setIsLoading(true);

        try {
            const { user, token } = await loginWithGoogle({ credential });

            loginToContext(user, token);
            navigate('/current-shopping-list');
        }
        catch (err) {
            if (err.code === 'GOOGLE_LINK_REQUIRED') {
                setPassword('');
                setGoogleCredential(credential);
            } else {
                console.error('Google login error:', err);
                setFormError('ההתחברות עם גוגל נכשלה, נסי שוב מאוחר יותר');
            }
        }
        finally {
            setIsLoading(false);
        }
    };

    const cancelGoogleLink = () => {
        setGoogleCredential(null);
        setPassword('');
        setPasswordError('');
        setFormError('');
    };

    return (
        <AuthNotebook title="התחברות">
            <form onSubmit={handleLogin} className="auth-form" noValidate>
                {googleCredential ? (
                    <p className="auth-lead">
                        כבר קיים חשבון עם המייל הזה. יש להזין את הסיסמה שלו פעם אחת כדי לחבר אליו את גוגל.
                    </p>
                ) : (
                    <NotebookField id="email" label="כתובת מייל" type="email" dir="ltr"
                        autoComplete="email" value={email} error={emailError}
                        onChange={(event) => setEmail(event.target.value)} />
                )}
                <NotebookField id="password" label="סיסמה" type="password"
                    autoComplete="current-password" value={password} error={passwordError}
                    onChange={(event) => setPassword(event.target.value)} />
                <NavLink className="auth-link" to="/forgot-password">שכחתי סיסמה</NavLink>
                {formError && <p className="notebook-error" role="alert">{formError}</p>}
                <button type="submit" className="notebook-primary" disabled={isLoading}>
                    <Check size={20} aria-hidden="true" />
                    {isLoading ? 'מתחבר…' : 'התחברות'}
                </button>
            </form>
            <div className="auth-actions">
                {googleCredential ? (
                    <button type="button" className="notebook-secondary" onClick={cancelGoogleLink}>
                        חזרה להתחברות רגילה
                    </button>
                ) : (
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => setFormError('ההתחברות עם גוגל נכשלה, נסי שוב מאוחר יותר')}
                    />
                )}
            </div>
            <p className="auth-footer">
                אין לך חשבון? <NavLink to="/register">יצירת חשבון</NavLink>
            </p>
        </AuthNotebook>
    );
}

export default Login;
