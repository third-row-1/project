import { useState } from "react";
import "./HouseholdDropdown.css";

const HouseholdDropdown = () => {

    const [isOpen, setIsOpen] = useState(false);

    const households = [
        { idHousehold: "1", name: "חברות" },
        { idHousehold: "2", name: "הורים" },
        { idHousehold: "3", name: "סבתא" }
    ];

    const invitations = [
        { idHousehold: "4", name: "פנימיה" }
    ];



    const handleSelectHousehold = (household) => {
        setSelectedHousehold(household);
        setIsOpen(false);
    };

    return (
        <div className="household-dropdown">

            <button
                type="button"
                className="dropdown-toggle"
                onClick={() => setIsOpen(prev => !prev)}
                aria-expanded={isOpen}
            >
                {selectedHousehold ? selectedHousehold.name : "משקי בית"}
                {isOpen ? "▴" : "▾"}            </button>

            {isOpen && (
                <div className="dropdown-menu">

                    {households.map(household => (
                        <button
                            type="button"
                            className="dropdown-item"
                            key={household.idHousehold}
                            onClick={() => handleSelectHousehold(household)}
                        >
                            {household.name}
                        </button>
                    ))}

                    {invitations.map(invitation => (
                        <button
                            type="button"
                            className="dropdown-item invitation"
                            key={invitation.idHousehold}
                        >
                            {invitation.name} ❗
                        </button>
                    ))}

                    <button
                        type="button"
                        className="create-household-button"
                    >
                        + יצירת משק בית
                    </button>

                </div>
            )}

        </div>
    );
};

export default HouseholdDropdown;