import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useHousehold } from "../../context/HouseholdContext";
import { getCurrentHouseholdLists } from "../../services/shoppingListService";
import ShoppingList from "../../components/ShoppingList/ShoppingList";
import AddProductAndSearch from "../../components/ShoppingList/components/AddProductAndSearch/AddProductAndSearch";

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

        const response = await getCurrentHouseholdLists(householdId, token);
              console.log(response)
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
  }, [householdId]);

  if (!householdId) {
    return <p>כדי לצפות ברשימת הקניות, יש להיכנס למשק בית.</p>;
  }

  if (loading) {
    return <p>טוען את רשימת הקניות...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!shoppingList) {
    return <p>לא נמצאה רשימת קניות</p>;
  }

  return (
    <>
      <AddProductAndSearch />
      <ShoppingList list={shoppingList} />
      <button>סיימתי קניות</button>
    </>
  );
};

export default CurrentShoppingList;
