import { Routes, Route, Navigate } from 'react-router-dom';

import Login from '../pages/Login/Login';
import Register from '../pages/Register/Register';
import ForgotPassword from '../pages/ForgotPassword/ForgotPassword';
import ResetPassword from '../pages/ResetPassword/ResetPassword';
import ShoppingList from '../pages/ShoppingList/ShoppingList';

import ProtectedLayout from '../layouts/ProtectedLayout';

function AppRoutes() {

    return (
        <Routes>
            {/* מסכים ציבוריים */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgotPassword" element={<ForgotPassword />} />
            <Route path="/resetPassword" element={<ResetPassword />} />

            {/* מסכים פרטיים */}
            <Route element={<ProtectedLayout />}>
                <Route path="/" element={<ShoppingList />} />
                <Route path="/shopping-list" element={<ShoppingList />} />
                <Route path="/households" element={<h1>משקי בית</h1>} />
                <Route path="/saved-lists" element={<h1>רשימות שמורות</h1>} />
                <Route path="/settings" element={<h1>הגדרות</h1>} />
            </Route>

            {/* כל כתובת לא מוכרת תחזיר להתחברות */}
            <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
    );

}

export default AppRoutes;