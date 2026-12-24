import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useHousehold } from "../../context/HouseholdContext";
import {
  getCurrentHouseholdLists,
  refreshSmartList,
} from "../../services/shoppingListService";
import ShoppingList from "../../components/ShoppingList/ShoppingList";

const CurrentShoppingList = () => {
  const { token } = useAuth();

  const { selectedHousehold } = useHousehold();
  const householdId = selectedHousehold?.householdId;

  const [shoppingList, setShoppingList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const fetchCurrentList = async () => {
      try {
        setLoading(true);
        setError("");

        await refreshSmartList(householdId, token);

        const response = await getCurrentHouseholdLists(householdId, token);
        setShoppingList(response[0] || null);
      } catch (error) {
        console.error("Failed to fetch current shopping list:", error);
        setError("לא ניתן לטעון את רשימת הקניות");
      } finally {
        setLoading(false);
      }
    };

    if (householdId) {
      fetchCurrentList();
    }
  }, [householdId, token]);

  if (householdId && !loading && !error && shoppingList) {
    return <ShoppingList key={shoppingList._id} list={shoppingList} title="רשימת הקניות" />;
  }

  let message = "לא נמצאה רשימת קניות";
  if (!householdId) {
    message = "כדי לצפות ברשימת הקניות, יש לבחור משק בית.";
  } else if (loading) {
    message = "טוען את רשימת הקניות…";
  } else if (error) {
    message = error;
  }

  return (
    <section className="notebook-page">
      <h1 className="notebook-title">רשימת הקניות</h1>
      <p role={householdId && !loading && error ? "alert" : "status"}>{message}</p>
    </section>
  );
};

export default CurrentShoppingList;
