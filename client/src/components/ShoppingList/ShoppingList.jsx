import { updateShoppingListItem,  removeShoppingListItem } from "../../services/shoppingListService";
import ShoppingListItems from "./components/ShoppingListItem/ShoppingListItems";
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import "./ShoppingList.css";
import { getPermissions } from "./components/getPermissions/getPermissions";
import { useHousehold } from "../../context/HouseholdContext";
import { getUserByID } from "../../services/usersService";

const ShoppingList = ({ list }) => {
  const { token, user } = useAuth();
  const { selectedHousehold } = useHousehold();
  const listId = list._id;

  const role = user?.householdList?.find(
    (h) => h.householdId === selectedHousehold?.householdId
  )?.role;
  const permissions = getPermissions(list.type, role);
  const [items, setItems] = useState(list.items);

  // עדכון במסד נתונים
  const saveUpdateItem = async (itemId, data) => {
    try {
      await updateShoppingListItem(listId, itemId, data, token);
    } catch (error) {
      console.error("Failed to update shopping list item:", error);
    }
  };

  //קבלת שם משתמש
  const getUserName = async (_id) => {
    try {
      const userData = await getUserByID(_id, token);
      console.log("USER DATA:", userData);
      return userData.userName;
    } catch (error) {
      console.log("Failed to get user name:", error);
      return null;
    }
  };

  //מחיקת מוצר
// מחיקת מוצר
const deleteItem = async (_id) => {
  if (!permissions.canDeleteProduct) return;

  try {
    await removeShoppingListItem(listId, _id, token);

    setItems((prevItems) =>
      prevItems.filter((item) => item._id !== _id)
    );
  } catch (error) {
    console.error("Failed to delete shopping list item:", error);
  }
};

  //עדכון הערות
  const changeNotes = (_id, newNotes) => {
    if (!permissions.canEditNotes) return;

    setItems((prevItems) =>
      prevItems.map((item) =>
        item._id === _id ? { ...item, notes: newNotes } : item
      )
    );

    saveUpdateItem(_id, {
      notes: newNotes,
    });
  };

  //עדכון כמות למוצר
  const changeQuantity = (_id, change) => {
    if (!permissions.canChangeQuantity) return;

    const item = items.find((item) => item._id === _id);
    if (!item) return;

    const newQuantity = item.quantity + change;

    if (newQuantity < 1) return;

    setItems((prevItems) =>
      prevItems.map((item) =>
        item._id === _id ? { ...item, quantity: newQuantity } : item
      )
    );

    saveUpdateItem(_id, {
      quantity: newQuantity,
    });
  };


  //סימון למוצר - הוכנס לעגלה
  const toggleInCart = (_id) => {
    if (!permissions.canMarkInCart) return;

    const item = items.find((item) => item._id === _id);
    if (!item) return;

    const updatedStatuses = [...item.statuses];

    if (updatedStatuses[updatedStatuses.length - 1] === "in_cart") {
      updatedStatuses.pop();
    } else {
      updatedStatuses.push("in_cart");
    }

    setItems((prevItems) =>
      prevItems.map((item) =>
        item._id === _id ? { ...item, statuses: updatedStatuses } : item
      )
    );

    saveUpdateItem(_id, {
      statuses: updatedStatuses,
    });
  };

  //אישור הצעות והכנסה לרשימת קניות
  const approveSuggestion = (_id) => {
    if (!permissions.canApproveProduct) return;

    const item = items.find((item) => item._id === _id);
    if (!item) return;

    const lastStatus = item.statuses[item.statuses.length - 1];

    if (lastStatus !== "system_suggested" && lastStatus !== "user_suggested") {
      return;
    }

    const updatedStatuses = [...item.statuses, "approved"];

    setItems((prevItems) =>
      prevItems.map((item) =>
        item._id === _id ? { ...item, statuses: updatedStatuses } : item
      )
    );

    saveUpdateItem(_id, {
      statuses: updatedStatuses,
    });
  };

  //חזרה למצב הצעה מרשימת הקניות
  const returnToSuggestion = (_id) => {
    if (!permissions.canApproveProduct) return;

    const item = items.find((item) => item._id === _id);
    if (!item) return;

    const lastStatus = item.statuses[item.statuses.length - 1];
    const previousStatus = item.statuses[item.statuses.length - 2];

    if (
      lastStatus !== "approved" ||
      (previousStatus !== "system_suggested" &&
        previousStatus !== "user_suggested")
    ) {
      return;
    }

    const updatedStatuses = item.statuses.slice(0, -1);

    setItems((prevItems) =>
      prevItems.map((item) =>
        item._id === _id ? { ...item, statuses: updatedStatuses } : item
      )
    );

    saveUpdateItem(_id, {
      statuses: updatedStatuses,
    });
  };

  //עדכון unit
  const changeUnit = (_id, selectedUnit) => {
    if (!permissions.canChangeQuantity) return;

    setItems((prevItems) =>
      prevItems.map((item) =>
        item._id === _id ? { ...item, unit: selectedUnit } : item
      )
    );
    console.log("Selected unit:", selectedUnit);
    console.log("Product units:", 
      items.find(item => item._id === _id)?.productId?.unit
    );
    saveUpdateItem(_id, {
      unit: selectedUnit,
    });
  };
  const changePackageSize = (_id, selectedPackageSize) => {
    if (!permissions.canChangeQuantity) return;
  
    setItems((prevItems) =>
      prevItems.map((item) =>
        item._id === _id
          ? { ...item, packageSize: selectedPackageSize }
          : item
      )
    );
  
    saveUpdateItem(_id, { packageSize: selectedPackageSize });
  };
 
  return (
    <div className="shoopping-list">
      <h1>רשימת הקניות</h1>

      <ShoppingListItems
        items={items}
        permissions={permissions}
        onIncrease={(_id) => changeQuantity(_id, 1)}
        onDecrease={(_id) => changeQuantity(_id, -1)}
        onMarkAsInCart={toggleInCart}
        onApprove={approveSuggestion}
        onReturnToSuggestion={returnToSuggestion}
        onUpdateNotes={changeNotes}
        onDelete={deleteItem}
        onGetName={getUserName}
        onChangeUnit={changeUnit}
        onChangePackageSize={changePackageSize}
      />
    </div>
  );
};

export default ShoppingList;
