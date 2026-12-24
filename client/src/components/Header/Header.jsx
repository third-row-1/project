import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import HouseholdDropdown from './components/Households/HouseholdDropdown/HouseholdDropdown';
import logo from '../../assets/nerd-cart-notebook-logo.webp';
import './Header.css';
import { useState } from 'react';

const Header = () => {
    const { user, logout } = useAuth();
    const { pathname } = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);


    return (
        <header className="header">


            <div className="header-brand">
                <div className="header-identity">
                    <img className="header-logo" src={logo} alt="" />
                    <span dir="ltr">Nerd Cart</span>
                </div>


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
            </div>

            <button
    type="button"
    className="header-menu-toggle"
    aria-label={menuOpen ? 'סגירת תפריט ניווט' : 'פתיחת תפריט ניווט'}
    aria-expanded={menuOpen}
    aria-controls="header-navigation"
    onClick={() => setMenuOpen((open) => !open)}
>
    <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
</button>

<nav
    id="header-navigation"
    className="header-nav"
    data-open={menuOpen}
    aria-label="ניווט ראשי"
></nav>

            <nav className="header-nav">
                <NavLink
                    to="/current-shopping-list"
                    className={({ isActive }) =>
                        isActive || pathname === '/' ? 'active' : ''
                    }
                >
                    רשימת קניות
                </NavLink>


                <NavLink to="/saved-lists">
                    רשימות שמורות
                </NavLink>


                <NavLink to="/settings">
                    הגדרות
                </NavLink>
            </nav>


            <HouseholdDropdown />


        </header>
    );
};


export default Header;