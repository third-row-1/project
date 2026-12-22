import { useState } from "react";
import './UpdatePersonalDetails.css'
import { useAuth } from "../../../../context/AuthContext";

import { updateUser, changePassword } from "../../../../services/usersService";

const UpdatePersonalDetails = () => {
  const { user, token, updateUser: updateUserContext } = useAuth();

  const [userName, setUserName] = useState(user?.userName || "");

  const [oldPassword, setoldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [nameError, setNameError] = useState("");
  const [oldPasswordError, setoldPasswordError] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [passwordError, setPasswordError] = useState("");


  async function handleUpdateName(e) {
    e.preventDefault();

    setNameError("");

    if (!userName.trim()) {
        setNameError("יש להזין שם משתמש");
        return;
      }
    try {
      await updateUser({ userName: userName.trim() }, token);
      updateUserContext({ ...user, userName: userName.trim() });
      alert("הפרטים עודכנו בהצלחה");
    } catch (error) {
      setNameError("אירעה שגיאה בעדכון הפרטים");
    }
  }

  async function handleUpdatePassword(e) {
    e.preventDefault();

    setoldPasswordError("");
    setNewPasswordError("");
    setConfirmPasswordError("");
    setPasswordError("");

    let hasError = false;

    if (!oldPassword) {
        setoldPasswordError("שדה חובה");
        hasError = true;
      }
      if (!newPassword) {
        setNewPasswordError("שדה חובה");
        hasError = true;
      }
  
      if (!confirmPassword) {
        setConfirmPasswordError("שדה חובה");
        hasError = true;
      }
      if (hasError) return;


      if (newPassword !== confirmPassword) {
        setConfirmPasswordError("הסיסמאות אינן תואמות");
        return;
      }
    
    try {
        console.log("Token from context exists:", !!token);
      await changePassword(
        {
            oldPassword,
            newPassword,
        },
        token
      );

      setoldPassword("");
      setNewPassword("");
      setConfirmPassword("");

      alert("הסיסמא עודכנה בהצלחה");
    } catch (error) {
      alert("אירעה שגיאה בעדכון הסיסמא");
      console.error(error);
      if (
        error.message?.toLowerCase().includes("incorrect") ||
        error.message?.toLowerCase().includes("wrong")
      ) {
        setoldPasswordError("הסיסמה הנוכחית אינה נכונה");
      } else {
        setPasswordError("אירעה שגיאה בעדכון הסיסמה");
      }
    }
  }

  return (
    <div>
      <h1>עדכון פרטים אישיים</h1>
      <form onSubmit={handleUpdateName}>
        <div>
          <label>שם משתמש</label>
          <input
            type="text"
            value={userName}
            onChange={(e) => {
                setUserName(e.target.value);
                setNameError("");
              }}
          />
             {nameError && <p className="error-message">{nameError}</p>}
        </div>
        <button type="submit">עדכון שם</button>
      </form>

      
      <form onSubmit={handleUpdatePassword}>
        <div>
          <h3>שינוי סיסמה</h3>

          <div>
            <label>סיסמה נוכחית</label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => {
                setoldPassword(e.target.value);
                setoldPasswordError("");
              }}
            />
            {oldPasswordError && (
              <p className="error-message">{oldPasswordError}</p>
            )}
          </div>

          <div>
            <label>סיסמה חדשה</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setNewPasswordError("");
              }}
            />
            {newPasswordError && (
              <p className="error-message">{newPasswordError}</p>
            )}
          </div>

          <div>
            <label>אימות סיסמה חדשה</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setConfirmPasswordError("");
              }}
            />
            {confirmPasswordError && (
              <p className="error-message">{confirmPasswordError}</p>
            )}
          </div>
        </div>

        {passwordError && (
          <p className="error-message">{passwordError}</p>
        )}

        <button type="submit">עדכון סיסמה</button>
      </form>
    </div>
  );
};

export default UpdatePersonalDetails;
