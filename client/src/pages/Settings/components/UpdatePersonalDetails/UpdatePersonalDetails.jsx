import { useState } from "react";
import { NavLink } from "react-router-dom";
import { UserRound, Save } from "lucide-react";
import { useAuth } from "../../../../context/AuthContext";
import { updateUser, changePassword } from "../../../../services/usersService";
import NotebookArt from "../../../../components/Notebook/NotebookArt";
import NotebookFeedback from "../../../../components/Notebook/NotebookFeedback";
import NotebookField from "../../../../components/Notebook/NotebookField";
import "./UpdatePersonalDetails.css";

const UpdatePersonalDetails = () => {
  const { user, token, updateUser: updateUserContext } = useAuth();

  const [userName, setUserName] = useState(user?.userName || "");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [nameError, setNameError] = useState("");
  const [oldPasswordError, setOldPasswordError] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [nameStatus, setNameStatus] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("");

  async function handleUpdateName(e) {
    e.preventDefault();
    setNameError("");
    setNameStatus("");

    const trimmedName = userName.trim();
    if (!trimmedName) {
      setNameError("יש להזין שם משתמש");
      return;
    }

    try {
      await updateUser({ userName: trimmedName }, token);
      updateUserContext({ ...user, userName: trimmedName });
      setNameStatus("הפרטים עודכנו בהצלחה");
    } catch {
      setNameError("אירעה שגיאה בעדכון הפרטים");
    }
  }

  async function handleUpdatePassword(e) {
    e.preventDefault();

    setOldPasswordError("");
    setNewPasswordError("");
    setConfirmPasswordError("");
    setPasswordError("");
    setPasswordStatus("");

    if (!oldPassword) setOldPasswordError("שדה חובה");
    if (!newPassword) setNewPasswordError("שדה חובה");
    if (!confirmPassword) setConfirmPasswordError("שדה חובה");

    if (!oldPassword || !newPassword || !confirmPassword) return;

    if (newPassword !== confirmPassword) {
      setConfirmPasswordError("הסיסמאות אינן תואמות");
      return;
    }

    try {
      await changePassword({ oldPassword, newPassword }, token);

      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordStatus("הסיסמה עודכנה בהצלחה");
    } catch (error) {
      console.error(error);

      const message = error.message?.toLowerCase() ?? "";
      if (message.includes("incorrect") || message.includes("wrong")) {
        setOldPasswordError("הסיסמה הנוכחית אינה נכונה");
              } else if (error.code === "PASSWORD_NOT_SET") {
        setPasswordError('לחשבון הזה אין עדיין סיסמה. אפשר להגדיר אחת דרך "שכחתי סיסמה"');
      } else {
        setPasswordError("אירעה שגיאה בעדכון הסיסמה");
      }
    }
  }

  return (
    <section className="notebook-page personal-details-container">
      <h1 className="notebook-title">עדכון פרטים אישיים</h1>
      <form className="details-form details-name" onSubmit={handleUpdateName}>
        <NotebookField label="שם משתמש" icon={UserRound} autoComplete="username"
          value={userName} error={nameError} onChange={(event) => {
            setUserName(event.target.value);
            setNameError("");
            setNameStatus("");
          }} />
        <button className="notebook-primary" type="submit">
          <Save size={17} aria-hidden="true" /> עדכון שם
        </button>
        <NotebookFeedback className="details-status">{nameStatus}</NotebookFeedback>
      </form>

      <form className="details-form details-password" onSubmit={handleUpdatePassword}>
        <h2><NotebookArt name="key" width={33} height={33} /> שינוי סיסמה</h2>
        <NotebookField label="סיסמה נוכחית" type="password" autoComplete="current-password"
          value={oldPassword} error={oldPasswordError} onChange={(event) => {
            setOldPassword(event.target.value);
            setOldPasswordError("");
          }} />
        <NotebookField label="סיסמה חדשה" type="password" autoComplete="new-password"
          value={newPassword} error={newPasswordError} onChange={(event) => {
            setNewPassword(event.target.value);
            setNewPasswordError("");
          }} />
        <NotebookField label="אימות סיסמה חדשה" type="password" autoComplete="new-password"
          value={confirmPassword} error={confirmPasswordError} onChange={(event) => {
            setConfirmPassword(event.target.value);
            setConfirmPasswordError("");
          }} />
        <NotebookFeedback className="notebook-error" error>{passwordError}</NotebookFeedback>
        <NotebookFeedback className="details-status">{passwordStatus}</NotebookFeedback>
        <button className="notebook-primary" type="submit">
          <Save size={17} aria-hidden="true" /> עדכון סיסמה
        </button>
        <NavLink className="details-recovery-link" to="/forgot-password">שכחתי סיסמה</NavLink>
      </form>
    </section>
  );
};

export default UpdatePersonalDetails;
