import { createContext, useContext, useState } from "react";

const HouseholdContext = createContext(null);

export function HouseholdProvider({ children }) {

    const [selectedHousehold, setSelectedHousehold] = useState(null);

    return (
        <HouseholdContext.Provider
            value={{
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