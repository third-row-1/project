import logo from '../../assets/nerd-cart-notebook-logo.webp';

export default function NotebookBrand() {
    return (
        <div className="notebook-brand">
            <img src={logo} width="42" height="42" alt="" />
            <span dir="ltr">Nerd Cart</span>
        </div>
    );
}
