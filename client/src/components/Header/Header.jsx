import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X, BellRing } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotebookArt from '../Notebook/NotebookArt';
import NotebookBrand from '../Notebook/NotebookBrand';
import HouseholdDropdown from './components/Households/HouseholdDropdown/HouseholdDropdown';
import { useHousehold } from '../../context/HouseholdContext';
import { getHouseholdListsByType } from '../../services/shoppingListService';
import { isUpcomingSpecialList } from '../../utils/specialListReminder';
import './Header.css';

const navigation = [
    { path: '/current-shopping-list', label: 'רשימת קניות', illustration: 'basket', related: ['/'] },
    { path: '/saved-lists', label: 'רשימות שמורות', illustration: 'bookmark', related: ['/special-shopping-list', '/previous-shopping-list'] },
];
const settingsPaths = ['/settings', '/settings-household', '/update-personal-details'];

export default function Header({ headerRef }) {
    const { user, logout, token } = useAuth();

    const { selectedHousehold, specialListsRevision } = useHousehold();
    const householdId = selectedHousehold?.householdId;

    const [hasUpcomingSpecialLists, setHasUpcomingSpecialLists] = useState(false);

    const location = useLocation();
    const pathname = location.pathname.replace(/\/+$/, '') || '/';
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const menuButton = useRef(null);
    const profileButton = useRef(null);
    const profile = useRef(null);
    const MenuIcon = menuOpen ? X : Menu;
    const userName = user?.userName || 'החשבון שלי';


    useEffect(() => {
        let active = true;

        setHasUpcomingSpecialLists(false);

        if (!householdId || !token) {
            return;
        }

        async function loadSpecialLists() {
            try {
                const lists = await getHouseholdListsByType(
                    householdId,
                    "special",
                    token
                );

                if (active) {
                    setHasUpcomingSpecialLists(
                        lists.some(list =>
                            isUpcomingSpecialList(list.scheduledDate)
                        )
                    );
                }
            } catch (error) {
                console.error("Failed to load special lists", error);
            }
        }

        loadSpecialLists();

        return () => {
            active = false;
        };
    }, [householdId, token, specialListsRevision]);

    useEffect(() => {
        if (!profileOpen) return;

        function closeOnOutsideClick(event) {
            if (!profile.current?.contains(event.target)) setProfileOpen(false);
        }

        document.addEventListener('pointerdown', closeOnOutsideClick);
        return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
    }, [profileOpen]);

    function closeMenus() {
        setProfileOpen(false);
        setMenuOpen(false);
    }

    function handleEscape(event) {
        if (event.key !== 'Escape' || event.defaultPrevented || event.target.closest('dialog')) return;

        if (profileOpen) {
            setProfileOpen(false);
            profileButton.current?.focus();
        } else if (menuOpen && menuButton.current?.getClientRects().length) {
            setMenuOpen(false);
            menuButton.current.focus();
        }
    }

    return (
        <header ref={headerRef} className="header" data-menu-open={menuOpen} onKeyDown={handleEscape}>
            <NotebookBrand />

            <div className="header-controls">
                <div className="header-profile" ref={profile} onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setProfileOpen(false);
                }}>
                    <button type="button" className="header-profile-toggle" ref={profileButton}
                        title={userName} aria-expanded={profileOpen} aria-controls="header-profile-actions"
                        onClick={() => {
                            setMenuOpen(false);
                            setProfileOpen((open) => !open);
                        }}>
                        <bdi>{userName}</bdi>
                        <ChevronDown size={14} aria-hidden="true" />
                    </button>
                    <div id="header-profile-actions" className="header-profile-actions" hidden={!profileOpen}>
                        <Link to="/settings" onClick={closeMenus}
                            aria-current={pathname === '/settings' ? 'page' : settingsPaths.includes(pathname) ? 'location' : undefined}>
                            <NotebookArt name="gear" width={22} height={22} />
                            הגדרות
                        </Link>
                        <button type="button" onClick={() => {
                            closeMenus();
                            logout();
                        }}>
                            <NotebookArt name="logout" width={22} height={22} />
                            התנתקות
                        </button>
                    </div>
                </div>

                <button type="button" className="header-menu-toggle" ref={menuButton}
                    aria-label={menuOpen ? 'סגירת תפריט ניווט' : 'פתיחת תפריט ניווט'}
                    aria-expanded={menuOpen} aria-controls="header-navigation header-household"
                    onClick={() => {
                        setProfileOpen(false);
                        setMenuOpen((open) => !open);
                    }}>
                    <MenuIcon size={24} aria-hidden="true" />
                </button>
            </div>

            <nav id="header-navigation" className="header-nav" aria-label="ניווט ראשי">
                {navigation.map(({ path, label, illustration, related }) => {
                    const current = pathname === path ? 'page' : related.includes(pathname) ? 'location' : undefined;
                    return (
                        <Link key={path} to={path} aria-current={current} onClick={closeMenus}>
                            <NotebookArt name={illustration} width={24} height={24} />
                            {label}
                            {path === '/saved-lists' && hasUpcomingSpecialLists && (
                                <BellRing
                                    size={18}
                                    aria-label="קנייה מיוחדת מתקרבת"
                                    role="img"
                                />
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div id="header-household" className="header-household">
                <HouseholdDropdown />
            </div>
        </header>
    );
}
