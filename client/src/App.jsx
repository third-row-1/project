import { useLayoutEffect, useRef } from 'react';
import { BrowserRouter, Link, useLocation } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import { prefersReducedMotion, readNotebookTiming } from './utils/notebookMotion';
import './App.css';
import './styles/notebook.css';
import './styles/notebook-motion.css';

function NotebookRoutes() {
    const { pathname } = useLocation();
    const contentRef = useRef(null);
    const previousPath = useRef(pathname);

    useLayoutEffect(() => {
        if (previousPath.current === pathname) return;
        previousPath.current = pathname;
        if (prefersReducedMotion()) return;

        const page = contentRef.current.querySelector('main');
        if (!page) return;

        const mobile = window.matchMedia('(max-width: 899px)').matches;
        const lift = mobile
            ? 'translateY(30px) rotate(-.6deg) scale(.958)'
            : 'translateY(clamp(14px, 3vh, 24px)) scale(.975)';
        const timing = readNotebookTiming(page, '--notebook-motion-page-lift', '--notebook-motion-ease');
        const animation = page.animate([
            {
                transform: lift,
                transformOrigin: 'center top',
                opacity: mobile ? .72 : 1,
                boxShadow: '0 12px 26px #214b3633',
            },
            { transform: 'none', transformOrigin: 'center top', opacity: 1 },
        ], timing);

        return () => animation.cancel();
    }, [pathname]);

    return (
        <>
            <div ref={contentRef}>
                <AppRoutes />
            </div>
            {pathname !== '/accessibility' && (
                <footer className="app-footer">
                    <Link to="/accessibility" state={{ fromApp: true }}>הצהרת נגישות</Link>
                </footer>
            )}
        </>
    );
}

export default function App() {
    return <BrowserRouter><NotebookRoutes /></BrowserRouter>;
}
