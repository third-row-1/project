import { useState } from 'react';
import { Bookmark, Menu, Settings, ShoppingBasket, X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotebookBrand from '../Notebook/NotebookBrand';
import HouseholdDropdown from './components/Households/HouseholdDropdown/HouseholdDropdown';
import './Header.css';

const navigation = [
    { path: '/current-shopping-list', label: 'רשימת קניות', icon: ShoppingBasket, related: ['/'] },
    { path: '/saved-lists', label: 'רשימות שמורות', icon: Bookmark, related: ['/special-shopping-list', '/previous-shopping-list'] },
    { path: '/settings', label: 'הגדרות', icon: Settings, related: ['/settings-household', '/update-personal-details'] },
];

export default function Header() {
    const { user, logout } = useAuth();
    const { pathname } = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const MenuIcon = menuOpen ? X : Menu;

    return (
        <header className="header">
            <NotebookBrand />
            <button type="button" className="header-menu-toggle"
                aria-label={menuOpen ? 'סגירת תפריט ניווט' : 'פתיחת תפריט ניווט'}
                aria-expanded={menuOpen} aria-controls="header-navigation"
                onClick={() => setMenuOpen((open) => !open)}>
                <MenuIcon size={24} aria-hidden="true" />
            </button>
            <nav id="header-navigation" className="header-nav" data-open={menuOpen} aria-label="ניווט ראשי">
                {navigation.map(({ path, label, icon: Icon, related }) => (
                    <NavLink key={path} to={path}
                        className={({ isActive }) => isActive || related.includes(pathname) ? 'active' : undefined}
                        aria-current={related.includes(pathname) ? 'location' : undefined}
                        onClick={() => setMenuOpen(false)}>
                        <Icon size={19} aria-hidden="true" />
                        {label}
                    </NavLink>
                ))}
            </nav>
            <HouseholdDropdown />
            <div className="header-user">
                <span title={user?.userName}>{user?.userName}</span>
                <button type="button" className="logout-button" onClick={logout}>התנתקות</button>
            </div>
        </header>
    );
}
