import { Bell, ChevronDown, Plus } from "lucide-react";
import NotebookArt from "../../../../Notebook/NotebookArt";
import { useState, useEffect, useRef, useCallback } from "react";
import "./HouseholdDropdown.css";
import { useHousehold } from "../../../../../context/HouseholdContext";
import { useAuth } from "../../../../../context/AuthContext";
import { getAllHouseholds, getHouseholdById } from "../../../../../services/householdService";
import ApproveInvitation from "../ApproveInvitation/ApproveInvitation";
import useDisclosure from "../../../../../hooks/useDisclosure";
import CreateHousehold from "../CreateHousehold/CreateHousehold";
import { getUserByID, updateLastSelectedHousehold } from "../../../../../services/usersService";

const HouseholdDropdown = ({ onInvitationsChange }) => {

    const {
        isOpen,
        containerRef: dropdownRef,
        triggerRef: dropdownButton,
        panelId: dropdownPanelId,
        onBlur,
        onKeyDown,
        close: closeDropdown,
        toggle: toggleDropdown,
    } = useDisclosure();
    const [households, setHouseholds] = useState([]);
    const [invitations, setInvitations] = useState([]);
    const [isCreateHouseholdOpen, setIsCreateHouseholdOpen] = useState(false);
    const [selectedInvitation, setSelectedInvitation] = useState(null);

    const { selectedHousehold, setSelectedHousehold } = useHousehold();
    const { token, user } = useAuth();

    const lastFetchTime = useRef(0);

    const FETCH_INTERVAL = 30 * 1000;

    const loadHouseholds = useCallback(async () => {
        try {
            if (!token) return;

            const data = await getAllHouseholds(token);

            setHouseholds(data.households);
            setInvitations(data.invitations);
            onInvitationsChange(data.invitations.length > 0);

            lastFetchTime.current = Date.now();

        } catch (error) {
            console.error('Error loading households:', error);
        }
    }, [onInvitationsChange, token]);


    useEffect(() => {
        lastFetchTime.current = 0;
        loadHouseholds();
    }, [loadHouseholds, selectedHousehold?.householdId]);
    useEffect(() => {
        if (!user?._id || !token) return;


        const loadUser = async () => {
            try {
                const userCurrent = await getUserByID(user._id, token);
                const householdId = userCurrent.lastSelectedHouseholdId;
                if (!householdId) {
                    setSelectedHousehold(null);
                    return;
                }
                const household = await getHouseholdById(householdId, token);
                const membership = household.members.find(
                    member => member.userId === user._id
                );
                if (!membership) {
                    setSelectedHousehold(null);
                    return;
                }
                setSelectedHousehold({
                    householdId: household.householdId,
                    name: household.name,
                    role: membership.role
                });
            } catch (error) {
                if (error.status === 403 || error.status === 404) {
                    setSelectedHousehold(null);
                    return;
                }
                console.error("Error loading last selected household:", error);
            }
        };
        loadUser();
    }, [user?._id, token])


    const handleToggleDropdown = () => {
        if (!isOpen) {
            const timePassed = Date.now() - lastFetchTime.current;
            if (timePassed >= FETCH_INTERVAL) {
                loadHouseholds();
            }
        }

        toggleDropdown();
    };

    const handleSelectHousehold = async (household) => {
        console.log("Selected household:", household);
        console.log("ID sent to server:", household.householdId);
        setSelectedHousehold(household);
        closeDropdown({ restoreFocus: true });
        try {
            const result = await updateLastSelectedHousehold(
                household.householdId,
                token
            );

            console.log("Update result:", result);
        } catch (error) {
            console.error("Error updating last selected household:", error);
        }
    };

    const handleOpenCreateHousehold = () => {
        closeDropdown({ restoreFocus: true });
        setIsCreateHouseholdOpen(true);
    };

    const handleHouseholdCreated = async (household) => {
        setSelectedHousehold({
            householdId: household._id,
            name: household.name,
            role: "admin"
        });

        setIsCreateHouseholdOpen(false);
        try {
            await updateLastSelectedHousehold(household._id, token);
        } catch (error) {
            console.error("Error updating last selected household:", error);
        } finally {
            await loadHouseholds();
        }
    };

    const handleSelectInvitation = (invitation) => {
        setSelectedInvitation(invitation);
        closeDropdown({ restoreFocus: true });
    };

    const householdName = selectedHousehold?.name || "משקי בית";
    const triggerLabel = selectedHousehold ? `משק בית נוכחי: ${householdName}` : householdName;
    const hasInvitations = invitations.length > 0;

    return (
        <div className="household-dropdown" ref={dropdownRef} onBlur={onBlur} onKeyDown={onKeyDown}>

            <button
                type="button"
                className="dropdown-toggle"
                onClick={handleToggleDropdown}
                ref={dropdownButton}
                aria-expanded={isOpen}
                aria-controls={dropdownPanelId}
                aria-label={`${triggerLabel}${hasInvitations ? ", יש הזמנות ממתינות" : ""}`}
                title={triggerLabel}
            >
                <NotebookArt name="house" width={23} height={23} />
                <bdi className="dropdown-label">{householdName}</bdi>

                {hasInvitations && (
                    <span className="invitation-indicator" title="יש הזמנות ממתינות" aria-hidden="true">
                        <Bell size={15} />
                    </span>
                )}

                <ChevronDown className="household-chevron" size={16} aria-hidden="true" />
            </button>

            <div className="dropdown-menu notebook-disclosure" id={dropdownPanelId} hidden={!isOpen} inert={!isOpen}>

                {households.map(household => (
                    <button
                        type="button"
                        className="dropdown-item"
                        key={household.householdId}
                        onClick={() => handleSelectHousehold(household)}
                        aria-current={selectedHousehold?.householdId === household.householdId ? "true" : undefined}
                    >
                        {household.name}
                    </button>
                ))}

                {invitations.map(invitation => (
                    <button
                        type="button"
                        className="dropdown-item invitation"
                        key={invitation.householdId}
                        onClick={() => handleSelectInvitation(invitation)}
                        aria-label={`הזמנה למשק הבית ${invitation.name}`}
                    >
                        <Bell size={18} aria-hidden="true" /><bdi>{invitation.name}</bdi>
                    </button>
                ))}

                <button
                    type="button"
                    className="create-household-button"
                    onClick={handleOpenCreateHousehold}
                >
                    <Plus size={18} aria-hidden="true" /> יצירת משק בית
                </button>

            </div>

            {isCreateHouseholdOpen && (
                <CreateHousehold
                    onClose={() => setIsCreateHouseholdOpen(false)}
                    onCreated={handleHouseholdCreated}
                />
            )}

            {selectedInvitation && (
                <ApproveInvitation
                    invitation={selectedInvitation}
                    returnFocusRef={dropdownButton}
                    onClose={() => setSelectedInvitation(null)}
                    onResponded={loadHouseholds}
                />
            )}

        </div>
    );
};

export default HouseholdDropdown;