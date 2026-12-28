import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { login } from '../../services/authService.js';
import { useAuth } from '../../context/AuthContext';
import AuthNotebook from '../../components/AuthNotebook/AuthNotebook';
import NotebookFeedback from '../../components/Notebook/NotebookFeedback';
import NotebookField from '../../components/Notebook/NotebookField';




function Login() {
    const navigate = useNavigate();
    const { login: loginToContext } = useAuth();
    const emailRef = useRef(null);
    const passwordRef = useRef(null);
    const invalidField = useRef(null);
    const [validationAttempt, setValidationAttempt] = useState(0);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [formError, setFormError] = useState('');
    const [isLoading, setIsLoading] = useState(false);


    useEffect(() => {
        if (validationAttempt) invalidField.current?.focus();
    }, [validationAttempt]);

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


        if (!valid) {
            invalidField.current = !EMAIL_REGEX.test(email.trim()) ? emailRef.current : passwordRef.current;
            setValidationAttempt((attempt) => attempt + 1);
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
            navigate('/current-shopping-list');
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
        <AuthNotebook title="התחברות">
            <form onSubmit={handleLogin} className="auth-form" noValidate>
                <NotebookField id="email" label="כתובת מייל" type="email" dir="ltr"
                    autoComplete="email" required inputRef={emailRef} value={email} error={emailError}
                    onChange={(event) => {
                        setEmail(event.target.value);
                        setEmailError('');
                        setFormError('');
                    }} />
                <NotebookField id="password" label="סיסמה" type="password"
                    autoComplete="current-password" required inputRef={passwordRef} value={password} error={passwordError}
                    onChange={(event) => {
                        setPassword(event.target.value);
                        setPasswordError('');
                        setFormError('');
                    }} />
                <NavLink className="auth-link" to="/forgot-password">שכחתי סיסמה</NavLink>
                <NotebookFeedback className="notebook-error" error>{formError}</NotebookFeedback>
                <button type="submit" className="notebook-primary" disabled={isLoading}>
                    <Check size={20} aria-hidden="true" />
                    {isLoading ? 'מתחבר…' : 'התחברות'}
                </button>
            </form>
            <p className="auth-footer">
                אין לך חשבון? <NavLink to="/register">יצירת חשבון</NavLink>
            </p>
        </AuthNotebook>
    );
}

export default Login;
