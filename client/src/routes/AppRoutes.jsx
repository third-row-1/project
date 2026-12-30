import { Routes, Route, Navigate } from "react-router-dom";
import AccessibilityStatement from "../pages/AccessibilityStatement/AccessibilityStatement";
import SavedLists from "../pages/SavedLists/SavedLists";
import Login from "../pages/Login/Login";
import Register from "../pages/Register/Register";
import ForgotPassword from "../pages/ForgotPassword/ForgotPassword";
import ResetPassword from "../pages/ResetPassword/ResetPassword";

import ProtectedLayout, { NotebookLayout } from "../layouts/ProtectedLayout";
import Settings from "../pages/Settings/Settings";
import UpdatePersonalDetails from "../pages/Settings/components/UpdatePersonalDetails/UpdatePersonalDetails.jsx";
import SettingsHousehold from "../pages/Settings/components/SettingsHousehold/SettingsHousehold.jsx";
import CurrentShoppingList from "../pages/CurrentShoppingList/CurrentShoppingList.jsx";
import SavedListDetails from "../pages/SavedLists/components/SavedListDetails";
import VerifyEmail from '../pages/Register/components/VerifyEmail/VerifyEmail.jsx';
function AppRoutes() {
  return (
    <Routes>
      {/* מסכים ציבוריים */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/forgotPassword" element={<Navigate to="/forgot-password" replace />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route element={<NotebookLayout />}>
        <Route path="/accessibility" element={<AccessibilityStatement />} />
        {/* מסכים פרטיים */}
        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<CurrentShoppingList />} />
          <Route
            path="/current-shopping-list"
            element={<CurrentShoppingList />}
          />
          <Route path="/households" element={<Navigate to="/settings-household" replace />} />
          <Route path="/saved-lists" element={<SavedLists />} />
          <Route path="/settings" element={<Settings />} />
          <Route
            path="/update-personal-details"
            element={<UpdatePersonalDetails />}
          />
          <Route path="/settings-household" element={<SettingsHousehold />} />
          <Route path="/special-shopping-list" element={<SavedListDetails />} />
          <Route path="/previous-shopping-list" element={<SavedListDetails />} />
        </Route>
      </Route>

      {/* כל כתובת לא מוכרת תחזיר להתחברות */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AppRoutes;
