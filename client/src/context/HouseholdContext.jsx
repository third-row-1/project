import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const HouseholdContext = createContext(null);

export function HouseholdProvider({ children }) {

    const { user } = useAuth();

    const [selectedHousehold, setSelectedHouseholdState] = useState(() => {
        if (!user) return null;

        try {
            return JSON.parse(localStorage.getItem("selectedHousehold")) || null;
        } catch {
            return null;
        }
    });

    function setSelectedHousehold(household) {
        console.log("HouseholdContext - has user:", !!user);
        console.log("Selected household:", household);

        if (!user) return;

        if (household) {
            localStorage.setItem("selectedHousehold", JSON.stringify(household));
        } else {
            localStorage.removeItem("selectedHousehold");
        }

        setSelectedHouseholdState(household);
    }

    useEffect(() => {
        console.log("HouseholdContext - auth changed:", !!user);
        if (!user) {
            localStorage.removeItem("selectedHousehold");
            setSelectedHouseholdState(null);
        }
    }, [user]);

    return (
        <HouseholdContext.Provider
            value={{
                selectedHousehold: user ? selectedHousehold : null,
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