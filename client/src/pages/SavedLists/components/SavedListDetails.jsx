import { Link, Navigate, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import ShoppingList from "../../../components/ShoppingList/ShoppingList";
import { useHousehold } from "../../../context/HouseholdContext";

export default function SavedListDetails() {
    const { state } = useLocation();
    const { selectedHousehold } = useHousehold();
    const list = state?.shoppingList;
    const listHouseholdId = state?.householdId ?? list?.householdId;

    if (listHouseholdId && String(listHouseholdId) !== selectedHousehold?.householdId) {
        return <Navigate to="/saved-lists" replace />;
    }

    return (
        <section className="notebook-page">
            <Link className="notebook-secondary" to="/saved-lists" state={{ pageTurn: 'back' }}>
                <ChevronRight size={18} aria-hidden="true" /> חזרה לרשימות
            </Link>
            {list ? (
                <ShoppingList key={list._id} list={list} title={list.name} embedded />
            ) : (
                <p role="status">לא נמצאה הרשימה המבוקשת.</p>
            )}
        </section>
    );
}
