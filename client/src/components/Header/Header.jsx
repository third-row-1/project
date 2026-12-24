import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/nerd-cart-notebook-logo.webp';
import HouseholdDropdown from './components/Households/HouseholdDropdown/HouseholdDropdown';
import './Header.css';

const Header = () => {
    const { user, logout } = useAuth();
    const { pathname } = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);

    function closeMenu() {
        setMenuOpen(false);
    }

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
            >
                <NavLink
                    to="/current-shopping-list"
                    className={({ isActive }) =>
                        isActive || pathname === '/' ? 'active' : ''
                    }
                    aria-current={pathname === '/' ? 'page' : undefined}
                    onClick={closeMenu}
                >
                    רשימת קניות
                </NavLink>

                <NavLink to="/saved-lists" onClick={closeMenu}>
                    רשימות שמורות
                </NavLink>

                <NavLink to="/settings" onClick={closeMenu}>
                    הגדרות
                </NavLink>
            </nav>

            <HouseholdDropdown />
        </header>
    );
};

export default Header;