import React, { useEffect, useState } from "react";
// import { useAuth } from "../../context/AuthContext";
// import { getCurrentShoppingList } from "../../services/shoppingListService";
import ShoppingList from "../../components/ShoppingList/ShoppingList";

const mockShoppingList = {
    _id: "6b22700003e7423066657300",
    name: "רשימת הקניות של דנה",
    type: "current_week",
    householdId: "6b225216cdae6dd7b5e1f97d",
    date: "2026-12-16T10:53:42.618Z",
  
    items: [
      {
        _id: "6b22723b03e7423066657312",
        productId: "6b1fc3c895bb6d5013aa62b4",
        productName: "בננה",
        status: ["user_suggested"],
        suggester: "6b1e8396b6b00aa3ec66d75e",
        approver: null,
        quantity: 3,
        unit: { name: "יחידה", value: 0.17 },
        packageSize: null,
        notes: "עדיף בננות בשלות",
        viewProduct: [],
      },
      {
        _id: "6b2273e703e7423066657314",
        productId: "6b1fc3c895bb6d5013aa62b5",
        productName: "חלב",
        status: ["system_suggested", "approved"],
        suggester: null,
        approver: "6b1e8396b6b00aa3ec66d75e",
        quantity: 2,
        unit: { name: "ליטר", value: 1 },
        packageSize: { name: "קרטון", value: 1 },
        notes: "",
        viewProduct: [],
      },
      {
        _id: "6b2273fb03e7423066657316",
        productId: "6b1fc3c895bb6d5013aa62b6",
        productName: "חומוס מוכן",
        status: ["user_suggested", "approved", "in_cart"],
        suggester: "6b1e8396b6b00aa3ec66d75e",
        approver: "6b1e8396b6b00aa3ec66d75e",
        quantity: 2,
        unit: { name: "גרם", value: 1 },
        packageSize: { name: "קטן", value: 250 },
        notes: "חומוס חלק",
        viewProduct: [],
      },
      {
        _id: "6b22742215f50e3ca8783ff7",
        productId: "6b1fc3c895bb6d5013aa62b7",
        productName: "לחמניות",
        status: ["system_suggested"],
        suggester: null,
        approver: null,
        quantity: 2,
        unit: { name: "יחידה", value: 1 },
        notes: "",
        viewProduct: [],
      },
    ],
  
    __v: 0,
  };

const CurrentShoppingList = () => {
//   const { user } = useAuth();

//   const [shoppingList, setShoppingList] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
  const [shoppingList] = useState(mockShoppingList);
//   useEffect(() => {
    // const fetchCurrentList = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await getCurrentShoppingList();

//         setShoppingList(response.data);
//       } catch (error) {
//         console.error("Failed to fetch current shopping list:", error);
//         setError("לא ניתן לטעון את רשימת הקניות");
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (user) {
//       fetchCurrentList();
//     }
//   }, [user]);

//   if (loading) {
//     return <p>טוען את רשימת הקניות...</p>;
//   }

//   if (error) {
//     return <p>{error}</p>;
//   }

//   if (!shoppingList) {
//     return <p>לא נמצאה רשימת קניות</p>;
//   }

  return (
    <ShoppingList
      list={shoppingList}
    />
  );
};

export default CurrentShoppingList;