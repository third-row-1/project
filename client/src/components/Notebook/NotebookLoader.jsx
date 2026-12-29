import logo from "../../assets/nerd-cart-notebook-logo.webp";
import "./NotebookLoader.css";

export default function NotebookLoader({ label, compact = false }) {
    return (
        <div className="notebook-loader" data-compact={compact} role="status">
            <span className="visually-hidden">{label}</span>
            <span className="notebook-loader__cart" aria-hidden="true">
                <img src={logo} alt="" width="160" height="160" />
                <span className="notebook-loader__wheel notebook-loader__wheel--left" />
                <span className="notebook-loader__wheel notebook-loader__wheel--right" />
            </span>
        </div>
    );
}
