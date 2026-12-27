import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const HouseholdContext = createContext(null);

export function HouseholdProvider({ children }) {
    const { user, token } = useAuth();

    const userId = token ? user?.idUser ?? null : null;



    return (
        <HouseholdStateProvider
            key={userId ?? "guest"}
            userId={userId}
        >
            {children}
        </HouseholdStateProvider>
    );
}

function HouseholdStateProvider({ userId, children }) {

    const [specialListsRevision, setSpecialListsRevision] = useState(0);

    function notifySpecialListsChanged() {
        setSpecialListsRevision(prev => prev + 1);
    }

    const [selectedHousehold, setSelectedHouseholdState] = useState(() => {
        if (!userId) return null;

        try {
            const saved = JSON.parse(
                localStorage.getItem("selectedHousehold")
            );

            return saved?.userId === userId
                ? saved.household ?? null
                : null;

        } catch {
            return null;
        }
    });

    function setSelectedHousehold(household) {
        if (!userId) return;

        setSelectedHouseholdState(household);
    }

    useEffect(() => {
        if (!userId || !selectedHousehold) {
            localStorage.removeItem("selectedHousehold");
            return;
        }

        localStorage.setItem("selectedHousehold", JSON.stringify({
            userId,
            household: selectedHousehold
        }));

    }, [userId, selectedHousehold]);

    return (
        <HouseholdContext.Provider
            value={{
                selectedHousehold,
                setSelectedHousehold,
                specialListsRevision,
                notifySpecialListsChanged
            }}
        >
            {children}
        </HouseholdContext.Provider>
    );
}

export function useHousehold() {
    return useContext(HouseholdContext);
}