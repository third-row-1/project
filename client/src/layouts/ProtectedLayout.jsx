import { useLayoutEffect, useRef } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Header from '../components/Header/Header';
import { useAuth } from '../context/AuthContext';
import useStickyHeight from '../hooks/useStickyHeight';

export function NotebookLayout() {
    const headerRef = useRef(null);
    const mainRef = useRef(null);
    const { pathname } = useLocation();
    const previousPath = useRef(pathname);
    useStickyHeight(headerRef, '--notebook-header-height');

    useLayoutEffect(() => {
        if (previousPath.current === pathname) return;
        previousPath.current = pathname;
        window.scrollTo(0, 0);
        mainRef.current.focus({ preventScroll: true });
    }, [pathname]);

    function skipToContent(event) {
        event.preventDefault();
        mainRef.current.focus();
        window.scrollTo(0, 0);
    }

    function keepFocusVisible(event) {
        if (!event.target.matches(':focus-visible') || event.target.closest('dialog')) return;

        const toolbar = mainRef.current.querySelector('.shopping-list-toolbar');
        const stickySearch = toolbar?.querySelector('.search-container');
        const statementActions = mainRef.current.querySelector('.statement-actions');
        const headerBottom = headerRef.current.getBoundingClientRect().bottom;
        const stickyBottom = event.target.closest('.shopping-list-toolbar, .statement-actions')
            ? headerBottom
            : Math.max(headerBottom, toolbar?.getBoundingClientRect().bottom ?? 0,
                stickySearch?.getBoundingClientRect().bottom ?? 0,
                statementActions?.getBoundingClientRect().bottom ?? 0);
        const { top, bottom } = event.target.getBoundingClientRect();

        if (bottom > 0 && top < stickyBottom && top >= 0) {
            window.scrollBy(0, top - stickyBottom - 8);
        }
    }

    return (
        <div className="notebook-shell">
            <a className="skip-link" href="#main-content" onClick={skipToContent}>דילוג לתוכן הראשי</a>
            <Header headerRef={headerRef} />

            <main key={pathname} className="notebook-page-enter" id="main-content" ref={mainRef} tabIndex={-1} onFocus={keepFocusVisible}>
                <Outlet />
            </main>
        </div>
    );
}

export default function ProtectedLayout() {
    const { isAuthenticated } = useAuth();
    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
