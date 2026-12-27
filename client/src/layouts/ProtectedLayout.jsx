
import { useLayoutEffect, useRef } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import Header from '../components/Header/Header';
import { useAuth } from '../context/AuthContext';

function ProtectedLayout() {
    const { isAuthenticated } = useAuth();
    const shellRef = useRef(null);
    const headerRef = useRef(null);

    useLayoutEffect(() => {
        const shell = shellRef.current;
        const header = headerRef.current;
        if (!shell || !header) return;

        function updateHeaderHeight() {
            shell.style.setProperty('--notebook-header-height', `${header.getBoundingClientRect().height}px`);
        }

        updateHeaderHeight();
        const observer = new ResizeObserver(updateHeaderHeight);
        observer.observe(header, { box: 'border-box' });
        return () => observer.disconnect();
    }, [isAuthenticated]);

    // אם המשתמש לא מחובר, נעביר אותו להתחברות
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    return (
        <div className="notebook-shell" ref={shellRef}>
            <Header headerRef={headerRef} />

            <main>
                <Outlet />
            </main>
        </div>
    );
}

export default ProtectedLayout;
