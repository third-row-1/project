import { useLayoutEffect, useRef } from 'react';
import { BrowserRouter, NavLink, useLocation } from 'react-router-dom';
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

        const timing = readNotebookTiming(page, '--notebook-motion-page-lift', '--notebook-motion-ease');
        const animation = page.animate([
            {
                transform: 'translateY(clamp(14px, 3vh, 24px)) scale(.975)',
                transformOrigin: 'center top',
                boxShadow: '0 12px 26px #214b3633',
            },
            { transform: 'none', transformOrigin: 'center top' },
        ], timing);

        return () => animation.cancel();
    }, [pathname]);

    return (
        <div className="notebook-route-content" ref={contentRef}>
            <AppRoutes />
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <NotebookRoutes />
            <footer className="app-footer">
                <NavLink to="/accessibility">הצהרת נגישות</NavLink>
            </footer>
        </BrowserRouter>
    );
}

export default App;
