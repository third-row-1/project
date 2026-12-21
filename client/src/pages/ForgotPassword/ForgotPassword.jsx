import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPassword, verifyResetCode } from '../../services/authService.js';
import styles from './ForgotPassword.module.css';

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

  return (
    <main className={styles.page} dir="rtl">
      <section className={styles.card} aria-labelledby="fp-title">
        <p className={styles.progress}>
          {step === 'email' ? 'שלב 1 מתוך 3' : 'שלב 2 מתוך 3'}
        </p>

        {step === 'email' ? (
          <>
            <h1 id="fp-title" className={styles.title}>
              שכחתם סיסמה?
            </h1>
            <p className={styles.lead}>
              הזינו את כתובת הדוא"ל שאיתה נרשמתם, ונשלח אליה קוד אימות.
            </p>
          </>
        ) : (
          <>
            <h1 id="fp-title" className={styles.title}>
              הזנת קוד אימות
            </h1>
            <p className={styles.lead}>
              שלחנו קוד בן {CODE_LENGTH} ספרות אל <strong>{email}</strong>. הקוד
              יכול להגיע תוך דקה, ושווה לבדוק גם בתיקיית הספאם.
            </p>
          </>
        )}

        {message && (
          <p
            className={`${styles.message} ${styles[message.type]}`}
            role={message.type === 'error' ? 'alert' : 'status'}
          >
            {message.text}
          </p>
        )}

        {step === 'email' ? (
          <form className={styles.form} onSubmit={handleEmailSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="fp-email" className={styles.label}>
                דוא"ל
              </label>
              <input
                id="fp-email"
                type="email"
                className={`${styles.input} ${styles.ltr}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                autoFocus
                required
              />
            </div>
            <button className={styles.button} type="submit" disabled={loading}>
              {loading ? 'שולח…' : 'שלחו לי קוד'}
            </button>
          </form>
        ) : (
          <>
            <form className={styles.form} onSubmit={handleCodeSubmit} noValidate>
              <div className={styles.field}>
                <label htmlFor="fp-code" className={styles.label}>
                  קוד אימות
                </label>
                <input
                  id="fp-code"
                  ref={codeRef}
                  className={`${styles.input} ${styles.codeInput}`}
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH))
                  }
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={CODE_LENGTH}
                  placeholder={'•'.repeat(CODE_LENGTH)}
                  required
                />
              </div>
              <button
                className={styles.button}
                type="submit"
                disabled={loading || code.length !== CODE_LENGTH}
              >
                {loading ? 'מאמת…' : 'אימות הקוד'}
              </button>
            </form>

            <div className={styles.secondaryRow}>
              <button
                type="button"
                className={styles.linkButton}
                onClick={handleResend}
                disabled={cooldown > 0 || loading}
              >
                {cooldown > 0 ? `שליחת קוד חדש בעוד ${cooldown} שניות` : 'שליחת קוד חדש'}
              </button>
              <button
                type="button"
                className={styles.linkButton}
                onClick={handleChangeEmail}
              >
                שינוי כתובת דוא"ל
              </button>
            </div>
          </>
        )}

        <p className={styles.footer}>
          נזכרתם? <Link to="/login">חזרה להתחברות</Link>
        </p>
      </section>
    </main>
  );
}