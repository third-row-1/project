import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { resetPassword } from '../../services/authService.js';
import styles from '../ForgotPassword/ForgotPassword.module.css';

const MIN_LENGTH = 8;

export default function ResetPassword() {
  const { state } = useLocation();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [expired, setExpired] = useState(false);
  const [message, setMessage] = useState(null);

  if (!state?.email || !state?.resetToken) {
    return <Navigate to="/forgot-password" replace />;
  }

  const showError = (text) => setMessage({ type: 'error', text });

  async function handleSubmit(e) {
    e.preventDefault();

    if (password.length < MIN_LENGTH) {
      return showError(`הסיסמה צריכה להכיל לפחות ${MIN_LENGTH} תווים.`);
    }
    if (password !== confirm) {
      return showError('הסיסמאות אינן זהות.');
    }

    setLoading(true);
    setMessage(null);
    try {
      await resetPassword({
        resetToken: state.resetToken,
        newPassword: password,
      });
      setDone(true);
    } catch (err) {
      if (err instanceof TypeError) {
        showError('לא ניתן להתחבר לשרת. בדקו את החיבור ונסו שוב.');
      } else if (err.status === 401) {
        setExpired(true);
        showError('תוקף האישור פג. יש לבקש קוד חדש.');
      } else if (err.status === 400) {
        showError(`הסיסמה צריכה להכיל לפחות ${MIN_LENGTH} תווים.`);
      } else {
        showError('אירעה שגיאה. נסו שוב.');
      }
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <main className={styles.page} dir="rtl">
        <section className={styles.card} aria-labelledby="rp-title">
          <h1 id="rp-title" className={styles.title}>
            הסיסמה עודכנה
          </h1>
          <p className={styles.lead}>
            אפשר להתחבר עכשיו עם הסיסמה החדשה.
          </p>
          <p className={`${styles.message} ${styles.success}`} role="status">
            הסיסמה שלכם שונתה בהצלחה.
          </p>
          <Link to="/login" className={styles.button} style={{ textAlign: 'center', textDecoration: 'none' }}>
            להתחברות
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page} dir="rtl">
      <section className={styles.card} aria-labelledby="rp-title">
        <p className={styles.progress}>שלב 3 מתוך 3</p>
        <h1 id="rp-title" className={styles.title}>
          הגדרת סיסמה חדשה
        </h1>
        <p className={styles.lead}>
          בחרו סיסמה חדשה לחשבון <strong>{state.email}</strong>.
        </p>

        {message && (
          <p className={`${styles.message} ${styles[message.type]}`} role="alert">
            {message.text}
          </p>
        )}

        {expired ? (
          <Link
            to="/forgot-password"
            replace
            className={styles.button}
            style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}
          >
            קבלת קוד חדש
          </Link>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="rp-password" className={styles.label}>
                סיסמה חדשה
              </label>
              <div className={styles.passwordWrap}>
                <input
                  id="rp-password"
                  type={show ? 'text' : 'password'}
                  className={`${styles.input} ${styles.ltr}`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  autoFocus
                  required
                  aria-describedby="rp-hint"
                />
                <button
                  type="button"
                  className={styles.toggle}
                  onClick={() => setShow((s) => !s)}
                  aria-pressed={show}
                >
                  {show ? 'הסתרה' : 'הצגה'}
                </button>
              </div>
              <p id="rp-hint" className={styles.hint}>
                לפחות {MIN_LENGTH} תווים.
              </p>
            </div>

            <div className={styles.field}>
              <label htmlFor="rp-confirm" className={styles.label}>
                אימות סיסמה
              </label>
              <input
                id="rp-confirm"
                type={show ? 'text' : 'password'}
                className={`${styles.input} ${styles.ltr}`}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            <button className={styles.button} type="submit" disabled={loading}>
              {loading ? 'שומר…' : 'שמירת הסיסמה'}
            </button>
          </form>
        )}

        <p className={styles.footer}>
          <Link to="/login">חזרה להתחברות</Link>
        </p>
      </section>
    </main>
  );
}