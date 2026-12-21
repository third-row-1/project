
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import "./Header.css"

import HouseholdDropdown from '../HouseholdDropdown/HouseholdDropdown';

const Header = () => {
    const { user, logout } = useAuth();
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

            <div className="header-user">
                <span>{user?.userName}</span>

                <button
                    type="button"
                    className="logout-button"
                    onClick={logout}
                >
                    התנתקות
                </button>
            </div>
        </header>
    );
};

export default Header;
