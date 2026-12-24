import { useState } from "react";
import './UpdatePersonalDetails.css'
import { useAuth } from "../../../../context/AuthContext";
import {  NavLink } from 'react-router-dom';
import { updateUser, changePassword } from "../../../../services/usersService";
import { UserRound, LockKeyhole, Save } from "lucide-react";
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

  // return (
  //   <div>
  //     <h1>עדכון פרטים אישיים</h1>
  //     <form onSubmit={handleUpdateName}>
  //       <div>
  //         <label>שם משתמש</label>
  //         <input
  //           type="text"
  //           value={userName}
  //           onChange={(e) => {
  //               setUserName(e.target.value);
  //               setNameError("");
  //             }}
  //         />
  //            {nameError && <p className="error-message">{nameError}</p>}
  //       </div>
  //       <button type="submit">עדכון שם</button>
  //     </form>

      
  //     <form onSubmit={handleUpdatePassword}>
  //       <div>
  //         <h3>שינוי סיסמה</h3>

  //         <div>
  //           <label>סיסמה נוכחית</label>
  //           <input
  //             type="password"
  //             value={oldPassword}
  //             onChange={(e) => {
  //               setoldPassword(e.target.value);
  //               setoldPasswordError("");
  //             }}
  //           />
  //           {oldPasswordError && (
  //             <p className="error-message">{oldPasswordError}</p>
  //           )}
  //         </div>

  //         <div>
  //           <label>סיסמה חדשה</label>
  //           <input
  //             type="password"
  //             value={newPassword}
  //             onChange={(e) => {
  //               setNewPassword(e.target.value);
  //               setNewPasswordError("");
  //             }}
  //           />
  //           {newPasswordError && (
  //             <p className="error-message">{newPasswordError}</p>
  //           )}
  //         </div>

  //         <div>
  //           <label>אימות סיסמה חדשה</label>
  //           <input
  //             type="password"
  //             value={confirmPassword}
  //             onChange={(e) => {
  //               setConfirmPassword(e.target.value);
  //               setConfirmPasswordError("");
  //             }}
  //           />
  //           {confirmPasswordError && (
  //             <p className="error-message">{confirmPasswordError}</p>
  //           )}
  //         </div>
  //       </div>

  //       {passwordError && (
  //         <p className="error-message">{passwordError}</p>
  //       )}

  //       <button type="submit">עדכון סיסמה</button>
  //     </form>
  //   </div>
  // );

return (
  <div className="personal-details-container">

    <h1 className="personal-details-title">
      עדכון פרטים אישיים
      <UserRound size={30} />
    </h1>

    {/* עדכון שם משתמש */}
    <form className="details-form" onSubmit={handleUpdateName}>

      <h2>
        <UserRound size={22} />
        עדכון שם משתמש
      </h2>

      <div className="form-field">
        <label>שם משתמש</label>
        <input
          type="text"
          value={userName}
          onChange={(e) => {
            setUserName(e.target.value);
            setNameError("");
          }}
          placeholder="הזנת שם משתמש..."
        />
        {nameError && <p className="error-message">{nameError}</p>}
      </div>

      <button className="save-button" type="submit">
        <Save size={17} />
        עדכון שם
      </button>

    </form>

    {/* שינוי סיסמה */}
    <form className="details-form" onSubmit={handleUpdatePassword}>

      <h2>
        <LockKeyhole size={22} />
        שינוי סיסמה
      </h2>

      <div className="form-field">
        <label>סיסמה נוכחית</label>
        <input
          type="password"
          value={oldPassword}
          onChange={(e) => {
            setoldPassword(e.target.value);
            setoldPasswordError("");
          }}
          placeholder="הזנת סיסמה נוכחית..."
        />
        {oldPasswordError && (
          <p className="error-message">{oldPasswordError}</p>
        )}
      </div>

      <div className="form-field">
        <label>סיסמה חדשה</label>
        <input
          type="password"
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
        <label>אימות סיסמה חדשה</label>
        <input
          type="password"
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

      {passwordError && (
        <p className="error-message">{passwordError}</p>
      )}

      <button className="save-button" type="submit">
        <Save size={17} />
        עדכון סיסמה
      </button>
      <NavLink to="/forgotPassword">שכחתי סיסמה</NavLink>
    </form>

  </div>
);

};

export default UpdatePersonalDetails;
