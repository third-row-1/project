import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useHousehold } from "../../context/HouseholdContext";
import {
  getCurrentHouseholdLists,
  refreshSmartList,
} from "../../services/shoppingListService";
import NotebookLoader from "../../components/Notebook/NotebookLoader";
import ShoppingList from "../../components/ShoppingList/ShoppingList";

export default function CurrentShoppingList() {
  const { token } = useAuth();
  const { selectedHousehold } = useHousehold();
  const householdId = selectedHousehold?.householdId;

  return <HouseholdShoppingList key={householdId ?? "no-household"} householdId={householdId} token={token} />;
}

function HouseholdShoppingList({ householdId, token }) {
  const [shoppingList, setShoppingList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!householdId) return;

    let active = true;
    const fetchCurrentList = async () => {
      try {
        setLoading(true);
        setError("");

        await refreshSmartList(householdId, token);
        if (!active) return;

        const response = await getCurrentHouseholdLists(householdId, token);
        if (active) setShoppingList(response[0] || null);
      } catch (error) {
        if (active) {
          console.error("Failed to fetch current shopping list:", error);
          setError("לא ניתן לטעון את רשימת הקניות");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchCurrentList();
    return () => {
      active = false;
    };
  }, [householdId, token]);

  if (householdId && !loading && !error && shoppingList) {
    return <ShoppingList key={shoppingList._id} list={shoppingList} title="רשימת הקניות" />;
  }

  let message = "לא נמצאה רשימת קניות";
  if (!householdId) {
    message = "כדי לצפות ברשימת הקניות, יש לבחור משק בית.";
  } else if (error) {
    message = error;
  }

  return (
    <section className="notebook-page notebook-page-enter">
      <h1 className="notebook-title">רשימת הקניות</h1>
      {householdId && loading ? (
        <NotebookLoader label="טוען את רשימת הקניות…" />
      ) : (
        <p role={householdId && error ? "alert" : "status"}>{message}</p>
      )}
    </section>
  );
}
