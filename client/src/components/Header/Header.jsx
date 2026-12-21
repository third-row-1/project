
import { NavLink } from 'react-router-dom';
import "./Header.css"

import HouseholdDropdown from './components/Households/HouseholdDropdown/HouseholdDropdown';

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

                <HouseholdDropdown />

                <NavLink to="/settings">
                    הגדרות
                </NavLink>
            </nav>
        </header>
    );
};

export default Header;
