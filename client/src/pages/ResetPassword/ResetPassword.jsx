import { Check } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { resetPassword } from '../../services/authService.js';
import AuthNotebook from '../../components/AuthNotebook/AuthNotebook';
import NotebookField from '../../components/Notebook/NotebookField';

const MIN_LENGTH = 8;

export default function ResetPassword() {
  const { state } = useLocation();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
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
      <AuthNotebook title="הסיסמה עודכנה" illustration="key">
        <p className="auth-success" role="status">אפשר להתחבר עכשיו עם הסיסמה החדשה.</p>
        <Link to="/login" className="notebook-primary">להתחברות</Link>
      </AuthNotebook>
    );
  }

  return (
    <AuthNotebook title="סיסמה חדשה" illustration="key">
      <p className="auth-step">שלב 3 מתוך 3</p>
      <p className="auth-lead">בחרו סיסמה חדשה לחשבון <bdi>{state.email}</bdi>.</p>
      {message && <p className="notebook-error" role="alert">{message.text}</p>}
      {expired ? (
        <Link to="/forgot-password" replace className="notebook-primary">קבלת קוד חדש</Link>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <NotebookField label="סיסמה חדשה" type="password" dir="ltr"
            value={password} onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password" autoFocus required hint={`לפחות ${MIN_LENGTH} תווים.`} />
          <NotebookField label="אימות סיסמה" type="password" dir="ltr"
            value={confirm} onChange={(event) => setConfirm(event.target.value)}
            autoComplete="new-password" required />
          <button type="submit" className="notebook-primary" disabled={loading}>
            <Check size={20} aria-hidden="true" />
            {loading ? 'שומר…' : 'שמירת הסיסמה'}
          </button>
        </form>
      )}
      <p className="auth-footer"><Link to="/login" state={{ pageTurn: 'back' }}>חזרה להתחברות</Link></p>
    </AuthNotebook>
  );
}
