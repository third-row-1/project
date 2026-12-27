import { Check } from "lucide-react";
import NotebookArt from "../Notebook/NotebookArt";
import {
  updateShoppingListItem,
  removeShoppingListItem,
  addShoppingListItem,
} from "../../services/shoppingListService";
import ShoppingListItems from "./components/ShoppingListItem/ShoppingListItems";
import AddProductAndSearch from "./components/AddProductAndSearch/AddProductAndSearch";
import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import "./ShoppingList.css";
import { getPermissions } from "./components/getPermissions/getPermissions";
import { useHousehold } from "../../context/HouseholdContext";
import { getUserByID } from "../../services/usersService";
import { checkout, validateCheckout } from "../../services/checkoutService";
const ShoppingList = ({ list, title, embedded = false }) => {
  const { token, user } = useAuth();
  const { selectedHousehold } = useHousehold();
  const listId = list._id;
  const role = selectedHousehold?.role;
  const [isLoading, setIsLoading] = useState(false);
  const permissions = getPermissions(list.type, role);
  const getItemPermissions = (item) => {
    return getPermissions(list.type, role, item, user?._id);
  };
  const [items, setItems] = useState(list.items);

  const [scrollTargetId, setScrollTargetId] = useState(null);
  const [showCheckoutConfirmation, setShowCheckoutConfirmation] =
    useState(false);

  useEffect(() => {
    if (!scrollTargetId) return;

    const element = document.getElementById(`shopping-item-${scrollTargetId}`);

    if (!element) return;

    element.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    element.animate(
      [
        { outline: "3px solid transparent" },
        { outline: "3px solid #e8a52b", offset: 0.2 },
        { outline: "3px solid #e8a52b", offset: 0.7 },
        { outline: "3px solid transparent" },
      ],
      {
        duration: 2000,
        easing: "ease-in-out",
      }
    );

    setScrollTargetId(null);
  }, [scrollTargetId, items]);

  const [updateError, setUpdateError] = useState("");
  async function checkoutList() {
    if (isLoading) return;
    setIsLoading(true);
    setUpdateError("");
    try {
      await checkout(selectedHousehold.householdId, listId, token);
      setItems((prevItems) =>
        prevItems.filter((item) => item.statuses.at(-1) !== "in_cart")
      );
      setShowCheckoutConfirmation(false);
    } catch (error) {
      setShowCheckoutConfirmation(false);
      console.error("Failed to checkout shopping list:", error);
      setUpdateError("לא ניתן לסיים את הקנייה");
    } finally {
      setIsLoading(false);
    }
  }
  async function openCheckoutConfirmation() {
    if (isLoading) return;

    setIsLoading(true);
    setUpdateError("");

    try {
      await validateCheckout(selectedHousehold.householdId, listId, token);

      setShowCheckoutConfirmation(true);
    } catch (error) {
      console.error("Failed to validate checkout:", error);

      if (error.code === "EMPTY_CART") {
        setUpdateError("אין מוצרים בעגלה");
      } else if (error.code === "LIST_NOT_FOUND") {
        setUpdateError("לא ניתן למצוא את רשימת הקניות הנדרשת");
      } else {
        setUpdateError("לא ניתן לסיים את הקנייה");
      }
    } finally {
      setIsLoading(false);
    }
  }
  // עדכון במסד נתונים
  const saveUpdateItem = async (itemId, data) => {
    try {
      setUpdateError("");

      const updatedItem = await updateShoppingListItem(
        listId,
        itemId,
        data,
        token
      );

      setItems((prevItems) =>
        prevItems.map((item) =>
          item._id === itemId
            ? {
                ...item,
                ...updatedItem,
                productId: item.productId,
              }
            : item
        )
      );

      return true;
    } catch (error) {
      console.error("Failed to update shopping list item:", error);
      setUpdateError("לא ניתן לעדכן את המוצר");

      return false;
    }
  };

  const scrollToExistingProduct = (product) => {
    const existingItem = items.find(
      (item) =>
        String(item.productId?._id ?? item.productId) === String(product._id)
    );

    if (!existingItem) return false;

    setScrollTargetId(existingItem._id);

    return true;
  };

  const addItem = async (product, draftItem) => {
    if (!permissions.canRequestProduct) {
      throw new Error("אין הרשאה להוסיף מוצר לרשימה");
    }

    const newItem = await addShoppingListItem(
      listId,
      {
        productId: product._id,
        quantity: draftItem.quantity,
        unit: draftItem.unit.name,
        notes: draftItem.notes,
      },
      token
    );

    setItems((prevItems) => [
      ...prevItems,
      {
        ...newItem,
        productId: product,
      },
    ]);

    setScrollTargetId(newItem._id);
  };

  //קבלת שם משתמש
  const getUserName = async (_id) => {
    try {
      const userData = await getUserByID(_id, token);
      return userData.userName;
    } catch (error) {
      return null;
    }
  };

  // מחיקת מוצר
  const deleteItem = async (_id) => {
    const item = items.find((item) => item._id === _id);
    if (!item || !getItemPermissions(item).canDeleteProduct) return;

    try {
      await removeShoppingListItem(listId, _id, token);

      setItems((prevItems) => prevItems.filter((item) => item._id !== _id));
    } catch (error) {
      console.error("Failed to delete shopping list item:", error);
    }
  };

  //עדכון הערות
  const changeNotes = async (_id, newNotes) => {
    const item = items.find((item) => item._id === _id);

    if (!item || !getItemPermissions(item).canEditNotes) {
      return false;
    }

    return await saveUpdateItem(_id, {
      notes: newNotes,
    });
  };
  //עדכון כמות למוצר
  const changeQuantity = async (_id, change) => {
    const item = items.find((item) => item._id === _id);

    if (!item || !getItemPermissions(item).canChangeQuantity) return;

    const newQuantity = item.quantity + change;

    if (newQuantity < 1) return;

    await saveUpdateItem(_id, {
      quantity: newQuantity,
    });
  };

  //סימון למוצר - הוכנס לעגלה
  const toggleInCart = async (_id) => {
    if (!permissions.canMarkInCart) return;

    const item = items.find((item) => item._id === _id);
    if (!item) return;

    const updatedStatuses = [...item.statuses];

    if (updatedStatuses.at(-1) === "in_cart") {
      updatedStatuses.pop();
    } else if (updatedStatuses.at(-1) === "approved") {
      updatedStatuses.push("in_cart");
    } else {
      return;
    }

    await saveUpdateItem(_id, {
      statuses: updatedStatuses,
    });
  };

  //אישור הצעות והכנסה לרשימת קניות
  const approveSuggestion = async (_id) => {
    if (!permissions.canApproveProduct) return;

    const item = items.find((item) => item._id === _id);
    if (!item) return;

    const lastStatus = item.statuses.at(-1);

    if (lastStatus !== "system_suggested" && lastStatus !== "user_suggested") {
      return;
    }

    const updatedStatuses = [...item.statuses, "approved"];

    await saveUpdateItem(_id, {
      statuses: updatedStatuses,
    });
  };

  //חזרה למצב הצעה מרשימת הקניות
  const returnToSuggestion = async (_id) => {
    if (!permissions.canApproveProduct) return;

    const item = items.find((item) => item._id === _id);
    if (!item) return;

    const lastStatus = item.statuses.at(-1);
    const previousStatus = item.statuses.at(-2);

    if (
      lastStatus !== "approved" ||
      (previousStatus !== "system_suggested" &&
        previousStatus !== "user_suggested")
    ) {
      return;
    }

    const updatedStatuses = item.statuses.slice(0, -1);

    await saveUpdateItem(_id, {
      statuses: updatedStatuses,
    });
  };

  //עדכון unit
  const changeUnit = async (_id, selectedUnit) => {
    const item = items.find((item) => item._id === _id);

    if (!item || !getItemPermissions(item).canChangeQuantity) return;

    await saveUpdateItem(_id, {
      unit: selectedUnit,
    });
  };
  const changePackageSize = async (_id, selectedPackageSize) => {
    const item = items.find((item) => item._id === _id);

    if (!item || !getItemPermissions(item).canChangeQuantity) return;

    await saveUpdateItem(_id, {
      packageSize: selectedPackageSize,
    });
  };

  return (
    <div
      className={embedded ? "shoopping-list" : "notebook-page shoopping-list"}
    >
      {(title || permissions.canRequestProduct) && (
        <div className="shopping-list-toolbar">
          {title && (
            <h1 className="notebook-title shopping-list-title">
              {title}
              {!embedded && <NotebookArt name="bag" width={48} height={48} />}
            </h1>
          )}
          {permissions.canRequestProduct && (
            <AddProductAndSearch
              onAddProduct={addItem}
              onExistingProduct={scrollToExistingProduct}
            />
          )}
        </div>
      )}

      <ShoppingListItems
        items={items}
        getItemPermissions={getItemPermissions}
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
        listType={list.type}
      />

      {permissions.canFinishCheckout && (
        <div className="shopping-list-checkout">
          <button
            type="button"
            className="notebook-primary"
            onClick={openCheckoutConfirmation}
            disabled={isLoading || items.length === 0}
          >
            <Check size={20} aria-hidden="true" />
            {isLoading ? "בודקת..." : "סיימתי קניות"}
          </button>
        </div>
      )}
      {showCheckoutConfirmation && (
        <div className="checkout-modal-overlay">
          <div
            className="checkout-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-modal-title"
          >
            <h2 id="checkout-modal-title">סיום קנייה</h2>

            <p>האם את בטוחה שברצונך לסיים את הקנייה?</p>

            <div className="checkout-modal-buttons">
              <button
                type="button"
                className="checkout-confirm-button"
                onClick={checkoutList}
                disabled={isLoading}
              >
                {isLoading ? "מסיימת קניות..." : "אישור"}
              </button>

              <button
                type="button"
                className="checkout-cancel-button"
                onClick={() => setShowCheckoutConfirmation(false)}
                disabled={isLoading}
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}
      {updateError && <p role="alert">{updateError}</p>}
    </div>
  );
};

export default ShoppingList;
