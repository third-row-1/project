
import { useRef, useState } from 'react';
import { ChevronDown, Menu, X, BellRing } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotebookArt from '../Notebook/NotebookArt';
import NotebookBrand from '../Notebook/NotebookBrand';
import HouseholdDropdown from './components/Households/HouseholdDropdown/HouseholdDropdown';
import { useHousehold } from '../../context/HouseholdContext';
import { isUpcomingSpecialList } from '../../utils/specialListReminder';
import useDisclosure from '../../hooks/useDisclosure';
import './Header.css';

const navigation = [
    {
        path: '/current-shopping-list',
        label: 'רשימת קניות',
        illustration: 'basket',
        related: ['/'],
    },
    {
        path: '/saved-lists',
        label: 'רשימות שמורות',
        illustration: 'bookmark',
        related: ['/special-shopping-list', '/previous-shopping-list'],
    },
];

const settingsPaths = [
    '/settings',
    '/settings-household',
    '/update-personal-details',
];

export default function Header() {
    const { user, logout } = useAuth();

    const { specialLists = [] } = useHousehold();

    const hasUpcomingSpecialLists = specialLists.some(list =>
        isUpcomingSpecialList(list.scheduledDate)
    );

    const location = useLocation();
    const pathname = location.pathname.replace(/\/+$/, '') || '/';

    const [menuOpen, setMenuOpen] = useState(false);

    const {
        isOpen: profileOpen,
        containerRef: profileRef,
        triggerRef: profileButton,
        panelId: profilePanelId,
        onBlur: blurProfile,
        onKeyDown: handleProfileKey,
        close: closeProfile,
        toggle: toggleProfile,
    } = useDisclosure();

    const menuButton = useRef(null);
    const MenuIcon = menuOpen ? X : Menu;
    const userName = user?.userName || 'החשבון שלי';

    function closeMenus() {
        closeProfile();
        setMenuOpen(false);
    }

    function handleEscape(event) {
        if (
            event.key !== 'Escape' ||
            event.defaultPrevented ||
            event.target.closest('dialog')
        ) {
            return;
        }

        if (menuOpen && menuButton.current?.getClientRects().length) {
            setMenuOpen(false);
            menuButton.current.focus({ preventScroll: true });
        }
    }

    return (
        <header
            className="header"
            data-menu-open={menuOpen}
            onKeyDown={handleEscape}
            onBlur={(event) => {
                if (
                    event.relatedTarget &&
                    !event.currentTarget.contains(event.relatedTarget)
                ) {
                    setMenuOpen(false);
                }
            }}
        >
            <NotebookBrand />

            <div className="header-controls">
                <div
                    className="header-profile"
                    ref={profileRef}
                    onBlur={blurProfile}
                    onKeyDown={handleProfileKey}
                >
                    <button
                        type="button"
                        className="header-profile-toggle"
                        ref={profileButton}
                        title={userName}
                        aria-label={`חשבון של ${userName}`}
                        aria-expanded={profileOpen}
                        aria-controls={profilePanelId}
                        onClick={() => {
                            setMenuOpen(false);
                            toggleProfile();
                        }}
                    >
                        <bdi>{userName}</bdi>
                        <ChevronDown size={14} aria-hidden="true" />
                    </button>

                    <div
                        id={profilePanelId}
                        className="header-profile-actions"
                        hidden={!profileOpen}
                    >
                        <Link
                            to="/settings"
                            onClick={closeMenus}
                            aria-current={
                                pathname === '/settings'
                                    ? 'page'
                                    : settingsPaths.includes(pathname)
                                        ? 'location'
                                        : undefined
                            }
                        >
                            <NotebookArt name="gear" width={22} height={22} />
                            הגדרות
                        </Link>

                        <button
                            type="button"
                            onClick={() => {
                                closeMenus();
                                logout();
                            }}
                        >
                            <NotebookArt name="logout" width={22} height={22} />
                            התנתקות
                        </button>
                    </div>
                </div>

                <button
                    type="button"
                    className="header-menu-toggle"
                    ref={menuButton}
                    aria-label={
                        menuOpen
                            ? 'סגירת תפריט ניווט'
                            : 'פתיחת תפריט ניווט'
                    }
                    aria-expanded={menuOpen}
                    aria-controls="header-navigation header-household"
                    onClick={() => {
                        closeProfile();
                        setMenuOpen(open => !open);
                    }}
                >
                    <MenuIcon size={24} aria-hidden="true" />
                </button>
            </div>

            <nav
                id="header-navigation"
                className="header-nav"
                aria-label="ניווט ראשי"
            >
                {navigation.map(({ path, label, illustration, related }) => {
                    const current =
                        pathname === path
                            ? 'page'
                            : related.includes(pathname)
                                ? 'location'
                                : undefined;

                    return (
                        <Link
                            key={path}
                            to={path}
                            aria-current={current}
                            onClick={closeMenus}
                        >
                            <NotebookArt
                                name={illustration}
                                width={24}
                                height={24}
                            />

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

            <div
                id="header-household"
                className="header-household"
            >
                <HouseholdDropdown />
            </div>
        </header>
    );
}
