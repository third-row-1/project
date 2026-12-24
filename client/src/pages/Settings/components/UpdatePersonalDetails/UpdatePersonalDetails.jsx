import { useState } from "react";
import { NavLink } from "react-router-dom";
import { UserRound, LockKeyhole, Save } from "lucide-react";
import { useAuth } from "../../../../context/AuthContext";
import { updateUser, changePassword } from "../../../../services/usersService";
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

  async function handleUpdateName(e) {
    e.preventDefault();
    setNameError("");

    const trimmedName = userName.trim();
    if (!trimmedName) {
      setNameError("יש להזין שם משתמש");
      return;
    }

    try {
      await updateUser({ userName: trimmedName }, token);
      updateUserContext({ ...user, userName: trimmedName });
      alert("הפרטים עודכנו בהצלחה");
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
      alert("הסיסמה עודכנה בהצלחה");
    } catch (error) {
      alert("אירעה שגיאה בעדכון הסיסמה");
      console.error(error);

      const message = error.message?.toLowerCase() ?? "";
      if (message.includes("incorrect") || message.includes("wrong")) {
        setOldPasswordError("הסיסמה הנוכחית אינה נכונה");
      } else {
        setPasswordError("אירעה שגיאה בעדכון הסיסמה");
      }
    }
  }

  return (
    <div className="notebook-page personal-details-container">
      <h1 className="notebook-title personal-details-title">
        עדכון פרטים אישיים
        <UserRound size={30} aria-hidden="true" />
      </h1>

      <form className="details-form" onSubmit={handleUpdateName}>
        <h2>
          <UserRound size={22} aria-hidden="true" />
          עדכון שם משתמש
        </h2>

        <div className="form-field">
          <label htmlFor="profile-user-name">שם משתמש</label>
          <input
            id="profile-user-name"
            type="text"
            autoComplete="username"
            value={userName}
            onChange={(e) => {
              setUserName(e.target.value);
              setNameError("");
            }}
            placeholder="הזנת שם משתמש..."
          />
          {nameError && <p className="error-message">{nameError}</p>}
        </div>

        <button className="notebook-primary save-button" type="submit">
          <Save size={17} aria-hidden="true" />
          עדכון שם
        </button>
      </form>

      <form className="details-form" onSubmit={handleUpdatePassword}>
        <h2>
          <LockKeyhole size={22} aria-hidden="true" />
          שינוי סיסמה
        </h2>

        <div className="form-field">
          <label htmlFor="profile-current-password">סיסמה נוכחית</label>
          <input
            id="profile-current-password"
            type="password"
            autoComplete="current-password"
            value={oldPassword}
            onChange={(e) => {
              setOldPassword(e.target.value);
              setOldPasswordError("");
            }}
            placeholder="הזנת סיסמה נוכחית..."
          />
          {oldPasswordError && (
            <p className="error-message">{oldPasswordError}</p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="profile-new-password">סיסמה חדשה</label>
          <input
            id="profile-new-password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setNewPasswordError("");
            }}
            placeholder="הזנת סיסמה חדשה..."
          />
          {newPasswordError && (
            <p className="error-message">{newPasswordError}</p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="profile-confirm-password">אימות סיסמה חדשה</label>
          <input
            id="profile-confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setConfirmPasswordError("");
            }}
            placeholder="הזנת סיסמה נוספת..."
          />
          {confirmPasswordError && (
            <p className="error-message">{confirmPasswordError}</p>
          )}
        </div>

        {passwordError && <p className="error-message">{passwordError}</p>}

        <button className="notebook-primary save-button" type="submit">
          <Save size={17} aria-hidden="true" />
          עדכון סיסמה
        </button>

        <NavLink to="/forgotPassword">שכחתי סיסמה</NavLink>
      </form>
    </div>
  );
};

export default UpdatePersonalDetails;