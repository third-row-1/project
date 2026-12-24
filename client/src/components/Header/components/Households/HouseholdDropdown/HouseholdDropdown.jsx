import { ChevronDown, Plus } from "lucide-react";
import NotebookArt from "../../../../Notebook/NotebookArt";
import { useState, useEffect, useRef, useCallback } from "react";
import "./HouseholdDropdown.css";
import { useHousehold } from "../../../../../context/HouseholdContext";
import { useAuth } from "../../../../../context/AuthContext";
import { getAllHouseholds } from "../../../../../services/householdService";
import ApproveInvitation from "../ApproveInvitation/ApproveInvitation";


import CreateHousehold from "../CreateHousehold/CreateHousehold";

const HouseholdDropdown = () => {

    const dropdownRef = useRef(null);

    const [isOpen, setIsOpen] = useState(false);
    const [households, setHouseholds] = useState([]);
    const [invitations, setInvitations] = useState([]);
    const [isCreateHouseholdOpen, setIsCreateHouseholdOpen] = useState(false);
    const [selectedInvitation, setSelectedInvitation] = useState(null);

    const { selectedHousehold, setSelectedHousehold } = useHousehold();
    const { token } = useAuth();

    const lastFetchTime = useRef(0);

    const FETCH_INTERVAL = 30 * 1000;

    const loadHouseholds = useCallback(async () => {
        try {
            if (!token) return;

            const data = await getAllHouseholds(token);

            setHouseholds(data.households);
            setInvitations(data.invitations);

            lastFetchTime.current = Date.now();

        } catch (error) {
            console.error('Error loading households:', error);
        }
    }, [token]);


    useEffect(() => {
        lastFetchTime.current = 0;
        loadHouseholds();
    }, [loadHouseholds]);

    useEffect(() => {
        if (!isOpen) return;

        function handleClickOutside(event) {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        }

        document.addEventListener('pointerdown', handleClickOutside);

        return () => {
            document.removeEventListener('pointerdown', handleClickOutside);
        };
    }, [isOpen]);


    const handleToggleDropdown = () => {
        if (!isOpen) {
            const timePassed = Date.now() - lastFetchTime.current;

            if (timePassed >= FETCH_INTERVAL) {
                loadHouseholds();
            }
        }

        setIsOpen(prev => !prev);
    };

    const handleSelectHousehold = (household) => {
        setSelectedHousehold(household);
        setIsOpen(false);
    };

    const handleOpenCreateHousehold = () => {
        setIsOpen(false);
        setIsCreateHouseholdOpen(true);
    };

    const handleHouseholdCreated = (household) => {
        setSelectedHousehold({
            householdId: household._id,
            name: household.name,
            role: "admin"
        });

        setIsCreateHouseholdOpen(false);

        loadHouseholds();
    };

    const handleSelectInvitation = (invitation) => {
        setSelectedInvitation(invitation);
        setIsOpen(false);
    };

    return (
        <div className="household-dropdown" ref={dropdownRef}>

            <button
                type="button"
                className="dropdown-toggle"
                onClick={handleToggleDropdown}
                aria-expanded={isOpen}
            >
                <NotebookArt name="house" width={23} height={23} />
                <span className="dropdown-label">
                    {selectedHousehold ? selectedHousehold.name : "משקי בית"}
                </span>

                {invitations.length > 0 && (
                    <span
                        className="invitation-indicator"
                        role="img"
                        aria-label="יש הזמנות ממתינות"
                    >
                        !
                    </span>
                )}

                <ChevronDown className="household-chevron" size={16} aria-hidden="true" />
            </button>

            {isOpen && (
                <div className="dropdown-menu">

                    {households.map(household => (
                        <button
                            type="button"
                            className="dropdown-item"
                            key={household.householdId}
                            onClick={() => handleSelectHousehold(household)}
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
                        >
                            <NotebookArt name="mail" width={24} height={24} />{invitation.name}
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
            )}

            {isCreateHouseholdOpen && (
                <CreateHousehold
                    onClose={() => setIsCreateHouseholdOpen(false)}
                    onCreated={handleHouseholdCreated}
                />
            )}

            {selectedInvitation && (
                <ApproveInvitation
                    invitation={selectedInvitation}
                    onClose={() => setSelectedInvitation(null)}
                    onResponded={loadHouseholds}
                />
            )}

        </div>
    );
};

export default HouseholdDropdown;