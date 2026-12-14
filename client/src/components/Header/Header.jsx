
import { NavLink } from 'react-router-dom';
import "./Header.css"

const Header = () => {
    return (
        <header className="header">
            <div className="header-logo">
                <h2>Nerd Cart</h2>
            </div>

            <nav className="header-nav">
                <NavLink to="/" end>
                    רשימת קניות
                </NavLink>

                <NavLink to="/saved-lists">
                    רשימות שמורות
                </NavLink>

                <NavLink to="/households">
                    משקי בית
                </NavLink>

                <NavLink to="/settings">
                    הגדרות
                </NavLink>
            </nav>
        </header>
    );
};

export default Header;
