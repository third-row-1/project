
import { Navigate, Outlet } from 'react-router-dom';
import Header from '../components/Header/Header';
import { useAuth } from '../context/AuthContext';

function ProtectedLayout() {
    const { isAuthenticated } = useAuth();

    // אם המשתמש לא מחובר, נעביר אותו להתחברות
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    return (
        <div className="notebook-shell">
            <Header />

            <main>
                <Outlet />
            </main>
        </div>
    );
}

export default ProtectedLayout;
