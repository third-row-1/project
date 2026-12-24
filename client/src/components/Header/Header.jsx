import { useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotebookArt from '../Notebook/NotebookArt';
import NotebookBrand from '../Notebook/NotebookBrand';
import HouseholdDropdown from './components/Households/HouseholdDropdown/HouseholdDropdown';
import './Header.css';

const navigation = [
    { path: '/current-shopping-list', label: 'רשימת קניות', illustration: 'basket', related: ['/'] },
    { path: '/saved-lists', label: 'רשימות שמורות', illustration: 'bookmark', related: ['/special-shopping-list', '/previous-shopping-list'] },
    { path: '/settings', label: 'הגדרות', illustration: 'gear', related: ['/settings-household', '/update-personal-details'] },
];

export default function Header() {
    const { user, logout } = useAuth();
    const { pathname } = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuButton = useRef(null);
    const MenuIcon = menuOpen ? X : Menu;

    function handleEscape(event) {
        if (event.key !== 'Escape' || !menuOpen || event.target.closest('dialog')) return;
        if (!menuButton.current.getClientRects().length) return;

        setMenuOpen(false);
        menuButton.current.focus();
    }

    return (
        <header className="header" onKeyDown={handleEscape}>
            <NotebookBrand />
            <button type="button" className="header-menu-toggle" ref={menuButton}
                aria-label={menuOpen ? 'סגירת תפריט ניווט' : 'פתיחת תפריט ניווט'}
                aria-expanded={menuOpen} aria-controls="header-panel"
                onClick={() => setMenuOpen((open) => !open)}>
                <MenuIcon size={24} aria-hidden="true" />
            </button>

            <div id="header-panel" className="header-panel" data-open={menuOpen}>
                <nav className="header-nav" aria-label="ניווט ראשי">
                    {navigation.map(({ path, label, illustration, related }) => (
                        <NavLink key={path} to={path}
                            className={({ isActive }) => isActive || related.includes(pathname) ? 'active' : undefined}
                            aria-current={related.includes(pathname) ? 'location' : undefined}
                            onClick={() => setMenuOpen(false)}>
                            <NotebookArt name={illustration} width={28} height={28} />
                            {label}
                        </NavLink>
                    ))}
                </nav>

                <div className="header-account">
                    <HouseholdDropdown />
                    <div className="header-user" title={user?.userName}>
                        <NotebookArt name="person" width={27} height={27} />
                        <span>{user?.userName}</span>
                    </div>
                    <button type="button" className="logout-button" onClick={logout}>
                        <NotebookArt name="logout" width={27} height={27} /> התנתקות
                    </button>
                </div>
            </div>
        </header>
    );
}
