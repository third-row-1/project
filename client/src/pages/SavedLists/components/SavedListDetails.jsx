import { Link, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import ShoppingList from "../../../components/ShoppingList/ShoppingList";

export default function SavedListDetails() {
    const { state } = useLocation();
    const list = state?.shoppingList;

    return (
        <section className="notebook-page">
            <Link className="notebook-secondary" to="/saved-lists">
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
