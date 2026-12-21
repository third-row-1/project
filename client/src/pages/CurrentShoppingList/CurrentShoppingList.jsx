import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useHousehold } from "../../context/HouseholdContext";
import { getCurrentHouseholdLists } from "../../services/shoppingListService";
import ShoppingList from "../../components/ShoppingList/ShoppingList";



const CurrentShoppingList = () => {
  const {token} = useAuth();

  const { selectedHousehold } = useHousehold();
  const householdId = selectedHousehold?._id;

  const [shoppingList, setShoppingList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
//   const [shoppingList] = useState(mockShoppingList);
  useEffect(() => {
    console.log("77777777777777",householdId, token)
    const fetchCurrentList = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getCurrentHouseholdLists(householdId, token);
  
        setShoppingList(response.data);
      } catch (error) {
        console.error("Failed to fetch current shopping list:", error);
        setError("לא ניתן לטעון את רשימת הקניות");
      } finally {
        setLoading(false);
      }
    };

    if ( householdId) {
      fetchCurrentList();
    }
  }, [householdId]);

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
    <ShoppingList
      list={shoppingList}
    />
  );
};

export default CurrentShoppingList;