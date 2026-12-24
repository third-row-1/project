import NotebookArt from '../Notebook/NotebookArt';
import NotebookBrand from '../Notebook/NotebookBrand';
import '../../styles/AuthForm.css';

export default function AuthNotebook({ title, illustration = 'bag', children }) {
    return (
        <>
            <header className="auth-header"><NotebookBrand /></header>
            <main className="notebook-page auth-page">
                <div className="auth-content">
                    <h1 className="notebook-title">{title}</h1>
                    {children}
                </div>
                <div className="notebook-sticker auth-illustration">
                    <NotebookArt name={illustration} />
                </div>
            </main>
        </>
    );
}
