
import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { getHouseholdListsByType } from "../services/shoppingListService";

// שומר בקשות פעילות כדי למנוע שליחה כפולה
const specialListsRequests = new Map();

function getSpecialListsOnce(householdId, token, revision) {
    const key = `${householdId}-${token}-${revision}`;

    if (!specialListsRequests.has(key)) {
        const request = getHouseholdListsByType(
            householdId,
            "special",
            token
        ).finally(() => {
            specialListsRequests.delete(key);
        });

        specialListsRequests.set(key, request);
    }

    return specialListsRequests.get(key);
}

const HouseholdContext = createContext(null);

export function HouseholdProvider({ children }) {
    const { user, token } = useAuth();

    const userId = token ? user?.idUser ?? null : null;

    return (
        <HouseholdStateProvider
            key={userId ?? "guest"}
            userId={userId}
            token={token}
        >
            {children}
        </HouseholdStateProvider>
    );
}

function HouseholdStateProvider({ userId, token, children }) {
    const [specialListsRevision, setSpecialListsRevision] = useState(0);
    const [specialLists, setSpecialLists] = useState([]);
    const [specialListsLoading, setSpecialListsLoading] = useState(false);
    const [specialListsError, setSpecialListsError] = useState(null);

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

    // שמירת המשק בית שנבחר
    useEffect(() => {
        if (!userId || !selectedHousehold) {
            localStorage.removeItem("selectedHousehold");
            return;
        }

        localStorage.setItem(
            "selectedHousehold",
            JSON.stringify({
                userId,
                household: selectedHousehold
            })
        );
    }, [userId, selectedHousehold]);

    // טעינת הרשימות המיוחדות
    useEffect(() => {
        const householdId = selectedHousehold?.householdId;

        if (!householdId || !token) {
            setSpecialLists([]);
            setSpecialListsLoading(false);
            setSpecialListsError(null);
            return;
        }

        let active = true;

        setSpecialListsLoading(true);
        setSpecialListsError(null);

        getSpecialListsOnce(householdId, token, specialListsRevision)
            .then(lists => {
                if (active) {
                    setSpecialLists(lists);
                }
            })
            .catch(error => {
                console.error("Failed to load special lists", error);

                if (active) {
                    setSpecialListsError(error);
                }
            })
            .finally(() => {
                if (active) {
                    setSpecialListsLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [selectedHousehold, token, specialListsRevision]);

    return (
        <HouseholdContext.Provider
            value={{
                selectedHousehold,
                setSelectedHousehold,

                specialLists,
                specialListsLoading,
                specialListsError,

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
