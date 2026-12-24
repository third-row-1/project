import { Routes, Route, Navigate } from "react-router-dom";
import SavedLists from "../pages/SavedLists/SavedLists";
import Login from "../pages/Login/Login";
import Register from "../pages/Register/Register";
import ForgotPassword from "../pages/ForgotPassword/ForgotPassword";
import ResetPassword from "../pages/ResetPassword/ResetPassword";

import ProtectedLayout from "../layouts/ProtectedLayout";
import Settings from "../pages/Settings/Settings";
import UpdatePersonalDetails from "../pages/Settings/components/UpdatePersonalDetails/UpdatePersonalDetails.jsx";
import SettingsHousehold from "../pages/Settings/components/SettingsHousehold/SettingsHousehold.jsx";
import CurrentShoppingList from "../pages/CurrentShoppingList/CurrentShoppingList.jsx";
import SpecialShoppingList from "../pages/SavedLists/components/SpecialShoppingList/SpecialShoppingList.jsx"
import PreviousShoppingList from "../pages/SavedLists/components/PreviousShoppingList/PreviousShoppingList.jsx"
function AppRoutes() {
  return (
    <Routes>
      {/* מסכים ציבוריים */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgotPassword" element={<ForgotPassword />} />
      {/* <Route path="/resetPassword" element={<ResetPassword />} /> */}
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* מסכים פרטיים */}
      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<CurrentShoppingList />} />
        <Route
          path="/current-shopping-list"
          element={<CurrentShoppingList />}
        />
        <Route path="/households" element={<h1>משקי בית</h1>} />
        <Route path="/saved-lists" element={<SavedLists />} />
        <Route path="/settings" element={<Settings />} />
        <Route
          path="/update-personal-details"
          element={<UpdatePersonalDetails />}
        />
        <Route path="/settings-household" element={<SettingsHousehold />} />
        <Route
          path="/special-shopping-list"
          element={<SpecialShoppingList />}
        />
      </Route>
      <Route
  path="/previous-shopping-list"
  element={<PreviousShoppingList />}
/>

      {/* כל כתובת לא מוכרת תחזיר להתחברות */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AppRoutes;
