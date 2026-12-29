import { KeyRound, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPassword, verifyResetCode } from '../../services/authService.js';
import AuthNotebook from '../../components/AuthNotebook/AuthNotebook';
import NotebookField from '../../components/Notebook/NotebookField';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 60;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function describeError(err, byStatus = {}) {
  if (err instanceof TypeError) {
    return 'לא ניתן להתחבר לשרת. בדקו את החיבור ונסו שוב.';
  }
  return byStatus[err.status] || 'אירעה שגיאה. נסו שוב.';
}

export default function ForgotPassword() {
  const navigate = useNavigate();
  const codeRef = useRef(null);

  const [step, setStep] = useState('email'); // 'email' | 'code'
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [message, setMessage] = useState(null); // { type: 'error' | 'success', text }

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (step === 'code') codeRef.current?.focus();
  }, [step]);

  const showError = (text) => setMessage({ type: 'error', text });
  const showSuccess = (text) => setMessage({ type: 'success', text });

  async function handleEmailSubmit(e) {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) return showError('יש להזין כתובת דוא"ל.');
    if (!EMAIL_RE.test(trimmed)) return showError('כתובת הדוא"ל אינה תקינה.');

    setLoading(true);
    setMessage(null);
    try {
      await forgotPassword(trimmed);
      setEmail(trimmed);
      setCode('');
      setStep('code');
      setCooldown(RESEND_SECONDS);
      showSuccess('אם הכתובת רשומה במערכת, נשלח אליה קוד אימות.');
    } catch (err) {
      showError(describeError(err, { 400: 'כתובת הדוא"ל אינה תקינה.' }));
    } finally {
      setLoading(false);
    }
  }

  async function handleCodeSubmit(e) {
    e.preventDefault();

    if (code.length !== CODE_LENGTH) {
      return showError(`יש להזין קוד בן ${CODE_LENGTH} ספרות.`);
    }

    setLoading(true);
    setMessage(null);
    try {
      const data = await verifyResetCode(email, code);
      navigate('/reset-password', {
        replace: true,
        state: { email, code, resetToken: data.resetToken },
      });
    } catch (err) {
      showError(
        describeError(err, {
          400: 'הקוד שגוי או שפג תוקפו.',
          429: 'בוצעו יותר מדי ניסיונות. בקשו קוד חדש ונסו שוב.',
        })
      );
      setLoading(false);
    }
  }

  async function handleResend() {
    if (cooldown > 0 || loading) return;

    setLoading(true);
    setMessage(null);
    try {
      await forgotPassword(email);
      setCode('');
      setCooldown(RESEND_SECONDS);
      showSuccess('נשלח קוד חדש. הקוד הקודם אינו תקף יותר.');
      codeRef.current?.focus();
    } catch (err) {
      showError(describeError(err));
    } finally {
      setLoading(false);
    }
  }

  function handleChangeEmail() {
    setStep('email');
    setCode('');
    setMessage(null);
  }


  const isEmailStep = step === 'email';

  return (
    <AuthNotebook title={isEmailStep ? 'שכחתי סיסמה' : 'הזנת קוד אימות'} illustration="mail">
      <p className="auth-step">שלב {isEmailStep ? 1 : 2} מתוך 3</p>
      <p className="auth-lead">
        {isEmailStep
          ? 'הזינו את כתובת הדוא״ל שאיתה נרשמתם כדי לקבל קוד אימות.'
          : <>אם הכתובת רשומה, קוד נשלח אל <bdi>{email}</bdi>. אפשר לבדוק גם בתיקיית הספאם.</>}
      </p>
      {message && (
        <p className={message.type === 'error' ? 'notebook-error' : 'auth-success'}
          role={message.type === 'error' ? 'alert' : 'status'}>
          {message.text}
        </p>
      )}
      <form className="auth-form" onSubmit={isEmailStep ? handleEmailSubmit : handleCodeSubmit} noValidate>
        {isEmailStep ? (
          <NotebookField key="email" label="דוא״ל" type="email" dir="ltr"
            value={email} onChange={(event) => setEmail(event.target.value)}
            autoComplete="email" autoFocus required />
        ) : (
          <NotebookField key="code" label="קוד אימות" icon={KeyRound} inputRef={codeRef}
            value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH))}
            inputMode="numeric" autoComplete="one-time-code" dir="ltr" maxLength={CODE_LENGTH}
            placeholder={'•'.repeat(CODE_LENGTH)} required />
        )}
        <button className="notebook-primary" type="submit"
          disabled={loading || (!isEmailStep && code.length !== CODE_LENGTH)}>
          <Send size={18} aria-hidden="true" />
          {isEmailStep ? (loading ? 'שולח…' : 'שלחו לי קוד') : (loading ? 'מאמת…' : 'אימות הקוד')}
        </button>
      </form>
      {!isEmailStep && (
        <div className="auth-actions">
          <button type="button" className="notebook-secondary" onClick={handleResend} disabled={cooldown > 0 || loading}>
            {cooldown > 0 ? `שליחת קוד חדש בעוד ${cooldown} שניות` : 'שליחת קוד חדש'}
          </button>
          <button type="button" className="notebook-secondary" onClick={handleChangeEmail} disabled={loading}>
            שינוי כתובת דוא״ל
          </button>
        </div>
      )}
      <p className="auth-footer"><Link to="/login" state={{ pageTurn: 'back' }}>חזרה להתחברות</Link></p>
    </AuthNotebook>
  );
}
