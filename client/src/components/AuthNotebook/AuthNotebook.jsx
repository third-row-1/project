import logo from '../../assets/nerd-cart-notebook-logo.webp';
import '../../styles/AuthForm.css';

export default function AuthNotebook({ title, children }) {
    return (
        <main className="auth-page">
            <div className="notebook-page login-registration-form-container">
                <img className="auth-logo" src={logo} alt="Nerd Cart" />
                <h1 className="notebook-title">{title}</h1>
                {children}
            </div>
        </main>
    );
}