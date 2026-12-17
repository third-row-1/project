// import React, { useState } from 'react';
import { updateList } from "../../services/shoppingListService";
import ShoppingListItems from "./components/ShoppingListItem/ShoppingListItems";
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
const ShoppingListPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.household?.role === "admin";
  const [items, setItems] = useState([
    {
      productId: "675a12345678901234567801",
      productName: "חלב",
      status: ["approved"],
      suggester: null,
      approver: "675a12345678901234567810",
      quantity: 2,
      unit: {
        name: "ליטר",
        value: 1,
      },
      packageSize: {
        name: "גדול",
        value: 2,
      },
      notes: "",
      viewProduct: [],
    },
    {
      productId: "675a12345678901234567802",
      productName: "חומוס מוכן",
      status: ["user_suggested"],
      suggester: "675a12345678901234567811",
      approver: null,
      quantity: 1,
      unit: {
        name: "גרם",
        value: 1,
      },
      packageSize: {
        name: "קטן",
        value: 250,
      },
      notes: "חומוס חלק",
      viewProduct: [],
    },
    {
      productId: "675a12345678901234567803",
      productName: "לחמניות",
      status: ["in_cart"],
      suggester: null,
      approver: "675a12345678901234567810",
      quantity: 2,
      unit: {
        name: "יחידות",
        value: 1,
      },
      packageSize: {
        name: "מארז",
        value: 6,
      },
      notes: "",
      viewProduct: [],
    },
    {
      productId: "675a12345678901234567804",
      productName: "קפה נמס",
      status: ["system_suggested"],
      suggester: null,
      approver: null,
      quantity: 1,
      unit: {
        name: "גרם",
        value: 1,
      },
      packageSize: {
        name: "קטן",
        value: 100,
      },
      notes: "",
      viewProduct: ["675a12345678901234567812"],
    },
  ]);

  //עדכון במסד נתונים
  const saveUpdateList = async (updatedItems) => {
    try {
      await updateList(listId, {
        householdId,
        products: updatedItems,
      });
    } catch (error) {
      console.error("Failed to update shopping list:", error);
    }
  };
  //עדכון הערות
  const changeNotes = async (productId, newNotes) => {
    setItems((prevItems) =>
      prevItems.map((item) =>
        item.productId === productId ? { ...item, notes: newNotes } : item
      )
    );

    setItems(updatedItems);
  };
  //עדכון כמות למוצר
  const changeQuantity = async (productId, change) => {
    setItems((prevItems) =>
      prevItems.map((item) =>
        item.productId === productId && item.quantity + change >= 1
          ? { ...item, quantity: item.quantity + change }
          : item
      )
    );
  };

  //סימון למוצר - הוכנס לעגלה
  const toggleInCart = (productId) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.productId !== productId) {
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
  const approveSuggestion = (productId) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.productId !== productId) return item;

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
  const returnToSuggestion = (productId) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.productId !== productId) return item;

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
  useEffect(() => {
    saveUpdateList(items);
  }, [items]);
  return (
    <div>
      <h1>רשימת הקניות</h1>

      <ShoppingListItems
        items={items}
        isAdmin={isAdmin}
        onIncrease={(productId) => changeQuantity(productId, 1)}
        onDecrease={(productId) => changeQuantity(productId, -1)}
        onMarkAsInCart={toggleInCart}
        onApprove={approveSuggestion}
        onReturnToSuggestion={returnToSuggestion}
        onUpdateNotes={changeNotes}
      />
    </div>
  );
};

export default ShoppingListPage;
