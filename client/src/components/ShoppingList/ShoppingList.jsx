
// import { updateList } from "../../services/shoppingListService";
import ShoppingListItems from "./components/ShoppingListItem/ShoppingListItems";
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import './ShoppingList.css'
import {getPermissions} from "./components/getPermissions/getPermissions"


  
const ShoppingList = ({ list }) => {
  const { user } = useAuth();
//   if (!list) {
//     return <p>לא נמצאה רשימת קניות</p>;
//   }
  const permissions = getPermissions(
    list.type,
    user?.household?.role
  );
  const [items, setItems] = useState(list.items);
  

  //עדכון במסד נתונים
//   const saveUpdateList = async (items) => {
//     try {
//       await updateList(listId, {
//         householdId,
//         products: items,
//       });
//     } catch (error) {
//       console.error("Failed to update shopping list:", error);
//     }
//   };
//   const getUser = async (userId) => {
//     try {
//       // שליפה
//       return user.name;
//     } catch (error) {}
//   };
  //מחיקת מוצר
  const deleteItem = async (_id) => {
    if (!permissions.canDeleteProduct) return;

    setItems((prevItems) =>
      prevItems.filter((item) => item._id !== _id)
    );
  };
  //עדכון הערות
  const changeNotes = async (_id, newNotes) => {
    if (!permissions.canEditNotes) return;
    setItems((prevItems) =>
      prevItems.map((item) =>
        item._id === _id ? { ...item, notes: newNotes } : item
      )
    );
  };
  //עדכון כמות למוצר
  const changeQuantity = async (_id, change) => {
    if (!permissions.canChangeQuantity) return;
    setItems((prevItems) =>
      prevItems.map((item) =>
        item._id === _id && item.quantity + change >= 1
          ? { ...item, quantity: item.quantity + change }
          : item
      )
    );
  };

  //סימון למוצר - הוכנס לעגלה
  const toggleInCart = (_id) => {
    if (!permissions.canMarkInCart) return;
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item._id !== _id) {
          return item;
        }

        const updatedStatus = [...item.status];

        if (updatedStatus[updatedStatus.length - 1] === "in_cart") {
          updatedStatus.pop();
        } else {
          updatedStatus.push("in_cart");
        }

        return {
          ...item,
          status: updatedStatus,
        };
      })
    );
  };
  //אישור הצעות והכנסה לרשימת קניות
  const approveSuggestion = (_id) => {
    if (!permissions.canApproveProduct) return;
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item._id !== _id) return item;

        const lastStatus = item.status[item.status.length - 1];

        if (
          lastStatus === "system_suggested" ||
          lastStatus === "user_suggested"
        ) {
          return {
            ...item,
            status: [...item.status, "approved"],
          };
        }

        return item;
      })
    );
  };
  //חזרה למצב הצעה מרשימת הקניות
  const returnToSuggestion = (_id) => {
    if (!permissions.canApproveProduct) return;
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item._id !== _id) return item;

        const lastStatus = item.status[item.status.length - 1];
        const previousStatus = item.status[item.status.length - 2];

        if (
          lastStatus === "approved" &&
          (previousStatus === "system_suggested" ||
            previousStatus === "user_suggested")
        ) {
          return {
            ...item,
            status: item.status.slice(0, -1),
          };
        }

        return item;
      })
    );
  };
  //עדכון שרת בכל שינוי
//   useEffect(() => {
//     saveUpdateList(items);
//   }, [items]);
  return (
    <div>
        
      <h1>רשימת הקניות</h1>

      <ShoppingListItems
        items={items}
        permissions={permissions}
        // isAdmin={isAdmin}
        onIncrease={(_id) => changeQuantity(_id, 1)}
        onDecrease={(_id) => changeQuantity(_id, -1)}
        onMarkAsInCart={toggleInCart}
        onApprove={approveSuggestion}
        onReturnToSuggestion={returnToSuggestion}
        onUpdateNotes={changeNotes}
        onDelete={deleteItem}
      />
      <button>סיימתי קניות</button>
    </div>
  );
};

export default ShoppingList;
