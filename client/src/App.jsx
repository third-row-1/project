import { useLayoutEffect, useRef } from 'react';
import { BrowserRouter, NavLink, useLocation, useNavigationType } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import { prefersReducedMotion } from './utils/notebookMotion';
import './App.css';
import './styles/notebook.css';
import './styles/notebook-motion.css';

function NotebookRoutes() {
    const location = useLocation();
    const navigationType = useNavigationType();
    const contentRef = useRef(null);
    const previousPage = useRef(null);

    useLayoutEffect(() => {
        const content = contentRef.current;
        const { pathname, state } = location;
        const historyIndex = window.navigation?.currentEntry?.index ?? window.history.state?.idx;
        const previous = previousPage.current;
        previousPage.current = { pathname, historyIndex };

        if (!previous || previous.pathname === pathname || prefersReducedMotion()) return;

        const goingBack = navigationType === 'POP'
            ? historyIndex == null || previous.historyIndex == null || historyIndex < previous.historyIndex
            : state?.pageTurn === 'back';
        content.dataset.pageTurn = goingBack ? 'back' : 'forward';
        return () => { delete content.dataset.pageTurn; };
    }, [location, navigationType]);

    function finishPageTurn(event) {
        if (event.animationName === 'notebook-page-turn') delete event.currentTarget.dataset.pageTurn;
    }

    return (
        <div className="notebook-route-content" ref={contentRef} onAnimationEnd={finishPageTurn}>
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
