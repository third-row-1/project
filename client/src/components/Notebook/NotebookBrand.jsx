import logo from '../../assets/nerd-cart-notebook-logo.webp';
import './NotebookBrand.css';

export default function NotebookBrand() {
    return (
        <div className="notebook-brand">
            <span dir="ltr">Nerd Cart</span>

            <div className="notebook-brand-icon">
                <img src={logo} alt="" />
            </div>
        </div>
    );
}