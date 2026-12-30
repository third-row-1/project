import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, Menu, X, BellRing } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotebookArt from '../Notebook/NotebookArt';
import NotebookBrand from '../Notebook/NotebookBrand';
import HouseholdDropdown from './components/Households/HouseholdDropdown/HouseholdDropdown';
import { useHousehold } from '../../context/HouseholdContext';
import { getHouseholdListsByType } from '../../services/shoppingListService';
import { isUpcomingSpecialList } from '../../utils/specialListReminder';
import useDisclosure from '../../hooks/useDisclosure';
import './Header.css';

const navigation = [
    { path: '/current-shopping-list', label: 'רשימת קניות', illustration: 'basket', related: ['/'] },
    { path: '/saved-lists', label: 'רשימות שמורות', illustration: 'bookmark', related: ['/special-shopping-list', '/previous-shopping-list'] },
];
const settingsPaths = ['/settings', '/settings-household', '/update-personal-details'];

export default function Header({ headerRef }) {
    const { user, logout, token, isAuthenticated } = useAuth();

    const { selectedHousehold, specialListsRevision } = useHousehold();
    const householdId = selectedHousehold?.householdId;

    const [reminder, setReminder] = useState(null);
    const hasUpcomingSpecialLists = reminder?.householdId === householdId && reminder?.upcoming;

    const location = useLocation();
    const pathname = location.pathname.replace(/\/+$/, '') || '/';
    const [menuOpen, setMenuOpen] = useState(false);
    const [hasInvitations, setHasInvitations] = useState(false);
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
    const userName = user?.userName?.trim() || 'החשבון שלי';
    const userInitial = userName.match(/\p{L}/u)?.[0].toUpperCase() || 'ה';
    const invitationLabel = hasInvitations ? ', יש הזמנות ממתינות' : '';
    const reminderLabel = hasUpcomingSpecialLists ? ', קנייה מיוחדת מתקרבת' : '';


    useEffect(() => {
        if (!householdId || !token) return;

        let active = true;

        async function loadSpecialLists() {
            try {
                const lists = await getHouseholdListsByType(
                    householdId,
                    "special",
                    token
                );

                if (active) {
                    setReminder({
                        householdId,
                        upcoming: lists.some(list => isUpcomingSpecialList(list.scheduledDate)),
                    });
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

    function closeMenus() {
        closeProfile();
        setMenuOpen(false);
    }

    function handleEscape(event) {
        if (event.key !== 'Escape' || event.defaultPrevented || event.target.closest('dialog')) return;

        if (menuOpen && menuButton.current?.getClientRects().length) {
            setMenuOpen(false);
            menuButton.current.focus({ preventScroll: true });
        }
    }

    if (!isAuthenticated) {
        return <header className="header" ref={headerRef}><NotebookBrand /></header>;
    }

    const NotificationIcon = hasInvitations ? Bell : BellRing;

    return (
        <header ref={headerRef} className="header" data-menu-open={menuOpen} onKeyDown={handleEscape}
            onBlur={(event) => {
                if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
            }}>
            <NotebookBrand />

            <div className="header-controls">
                <div className="header-profile" ref={profileRef} onBlur={blurProfile} onKeyDown={handleProfileKey}>
                    <button type="button" className="header-profile-toggle" ref={profileButton}
                        title={userName} aria-label={`חשבון של ${userName}`}
                        aria-expanded={profileOpen} aria-controls={profilePanelId}
                        onClick={() => {
                            setMenuOpen(false);
                            toggleProfile();
                        }}>
                        <span className="header-profile-initial" aria-hidden="true">{userInitial}</span>
                        <bdi>{userName}</bdi>
                        <ChevronDown size={14} aria-hidden="true" />
                    </button>
                    <div id={profilePanelId} className="header-profile-actions notebook-disclosure" hidden={!profileOpen} inert={!profileOpen}>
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
                    aria-label={menuOpen
                        ? 'סגירת תפריט ניווט'
                        : `פתיחת תפריט ניווט${invitationLabel}${reminderLabel}`}
                    aria-expanded={menuOpen} aria-controls="header-menu"
                    onClick={() => {
                        closeProfile();
                        setMenuOpen((open) => !open);
                    }}>
                    <MenuIcon size={24} aria-hidden="true" />
                    {!menuOpen && (hasInvitations || hasUpcomingSpecialLists) && (
                        <span className="header-reminder-icon" aria-hidden="true"><NotificationIcon size={12} /></span>
                    )}
                </button>
            </div>

            <div id="header-menu" className="header-menu">
                <div className="header-household">
                    <HouseholdDropdown onInvitationsChange={setHasInvitations} />
                </div>

                <nav id="header-navigation" className="header-nav" aria-label="ניווט ראשי">
                    {navigation.map(({ path, label, illustration, related }) => {
                        const current = pathname === path ? 'page' : related.includes(pathname) ? 'location' : undefined;
                        return (
                            <Link key={path} to={path} aria-current={current} onClick={closeMenus}>
                                <NotebookArt name={illustration} width={24} height={24} />
                                <span>{label}</span>
                                {path === '/saved-lists' && hasUpcomingSpecialLists && (
                                    <span className="header-reminder-icon" title="קנייה מיוחדת מתקרבת">
                                        <BellRing size={15} aria-hidden="true" />
                                        <span className="visually-hidden">קנייה מיוחדת מתקרבת</span>
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

        </header>
    );
}
