import { useEffect, useRef } from 'react';
import NotebookArt from '../Notebook/NotebookArt';
import NotebookBrand from '../Notebook/NotebookBrand';
import '../../styles/AuthForm.css';

export default function AuthNotebook({ title, illustration = 'bag', focusTitle = false, children }) {
    const titleRef = useRef(null);

    useEffect(() => {
        if (!focusTitle) return;
        window.scrollTo(0, 0);
        titleRef.current?.focus({ preventScroll: true });
    }, [focusTitle]);

    return (
        <>
            <header className="auth-header"><NotebookBrand /></header>
            <main className="notebook-page auth-page notebook-page-enter">
                <div className="auth-content">
                    <h1 className="notebook-title" ref={titleRef} tabIndex={focusTitle ? -1 : undefined}>{title}</h1>
                    {children}
                </div>
                <div className="notebook-sticker auth-illustration">
                    <NotebookArt name={illustration} />
                </div>
            </main>
        </>
    );
}
