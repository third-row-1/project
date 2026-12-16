import { createContext, useContext, useState } from "react";

const HouseholdContext = createContext(null);

export function HouseholdProvider({ children }) {

    const [households, setHouseholds] = useState([
        { idHousehold: "1", name: "חברות", role: "מורשה" },
        { idHousehold: "2", name: "הורים", role: "מציע" },
        { idHousehold: "3", name: "סבתא", role: "מורשה" }
    ]);

    const [invitations, setInvitations] = useState([
        { idHousehold: "4", name: "פנימיה" }
    ]);

    const [selectedHousehold, setSelectedHousehold] = useState(null);

    return (
        <HouseholdContext.Provider
            value={{
                households,
                setHouseholds,
                invitations,
                setInvitations,
                selectedHousehold,
                setSelectedHousehold
            }}
        >
            {children}
        </HouseholdContext.Provider>
    );
}

export function useHousehold() {
    return useContext(HouseholdContext);
}