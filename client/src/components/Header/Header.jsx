import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import HouseholdDropdown from './components/Households/HouseholdDropdown/HouseholdDropdown';
import logo from '../../assets/nerd-cart-logo.png';
import './Header.css';


const Header = () => {
    const { user, logout } = useAuth();
    const { pathname } = useLocation();


    return (
        <header className="header">


            <div className="header-brand">
                <img
                    className="header-logo"
                    src={logo}
                    alt="Nerd Cart"
                />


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