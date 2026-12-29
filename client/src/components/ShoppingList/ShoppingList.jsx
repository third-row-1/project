import { Check } from "lucide-react";
import NotebookDialog from "../NotebookDialog/NotebookDialog";
import closeNotebookDialog from "../NotebookDialog/closeNotebookDialog";
import NotebookFeedback from "../Notebook/NotebookFeedback";
import useStickyHeight from "../../hooks/useStickyHeight";
import useNotebookListMotion from "../../hooks/useNotebookListMotion";
import useShoppingListSync from "../../hooks/useShoppingListSync";
import { fadeOutNotebookEntries, prefersReducedMotion } from "../../utils/notebookMotion";
import NotebookArt from "../Notebook/NotebookArt";
import {
  updateShoppingListItem,
  removeShoppingListItem,
  addShoppingListItem,
} from "../../services/shoppingListService";
import ShoppingListItems from "./components/ShoppingListItem/ShoppingListItems";
import AddProductAndSearch from "./components/AddProductAndSearch/AddProductAndSearch";
import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import "./ShoppingList.css";
import { getPermissions } from "./components/getPermissions/getPermissions";
import { useHousehold } from "../../context/HouseholdContext";
import { getUserByID } from "../../services/usersService";
import { checkout, validateCheckout } from "../../services/checkoutService";
const ShoppingList = ({ list, title, embedded = false }) => {
  const { token, user } = useAuth();
  const { selectedHousehold } = useHousehold();
  const shoppingListRef = useRef(null);
  const toolbarRef = useRef(null);
  const checkoutButtonRef = useRef(null);
  const checkoutDialogRef = useRef(null);
  const deletingItems = useRef(new Set());
  const listId = list._id;
  const role = selectedHousehold?.role;
  const [isLoading, setIsLoading] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const permissions = getPermissions(list.type, role);
  const toolbarVisible = Boolean(title || permissions.canRequestProduct);
  useStickyHeight(toolbarRef, "--shopping-toolbar-height", ".search-container", toolbarVisible);
  const getItemPermissions = (item) => {
    return getPermissions(list.type, role, item, user?._id);
  };
  const [items, setItems] = useState(list.items);
  const captureListChange = useNotebookListMotion(
    items,
    shoppingListRef,
    ".shopping-list-category-title, .shopping-list-category > .item"
  );

  const [scrollTargetId, setScrollTargetId] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [checkoutCompleted, setCheckoutCompleted] = useState(false);
  const [listUnavailable, setListUnavailable] = useState(false);
  const runListMutation = useShoppingListSync({
    householdId: selectedHousehold?.householdId,
    listId,
    token,
    onRefresh(snapshot) {
      captureListChange();
      setItems(snapshot.items);
      setListUnavailable(false);
    },
    onUnavailable() {
      setListUnavailable(true);
    },
  });

  useEffect(() => {
    if (!checkoutCompleted) return;

    const timeoutId = window.setTimeout(() => setCheckoutCompleted(false), 2400);
    return () => window.clearTimeout(timeoutId);
  }, [checkoutCompleted]);

  useEffect(() => {
    if (!scrollTargetId) return;

    const element = document.getElementById(`shopping-item-${scrollTargetId.id}`);

    if (!element) return;

    const reducedMotion = prefersReducedMotion();
    if (scrollTargetId.focus) element.focus({ preventScroll: true });
    element.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
      block: "center",
    });

    if (!reducedMotion && !scrollTargetId.focus) {
      element.classList.add("item-just-added");
    }

    if (!reducedMotion && scrollTargetId.focus) element.animate(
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

  const [checkoutError, setCheckoutError] = useState("");
  const [updateError, setUpdateError] = useState("");
  const checkoutList = () => runListMutation(async () => {
    if (isLoading) return;
    setIsLoading(true);
    setCheckoutError("");
    try {
      await checkout(selectedHousehold.householdId, listId, token);
      await closeNotebookDialog(checkoutDialogRef.current);
      setCheckoutCompleted(true);

      const purchasedRows = shoppingListRef.current?.querySelectorAll('.shopping-list-category > .item[data-status="in_cart"]');
      await fadeOutNotebookEntries(Array.from(purchasedRows ?? []), { stagger: true });
      captureListChange();
      setItems((prevItems) =>
        prevItems.filter((item) => item.statuses.at(-1) !== "in_cart")
      );
    } catch (error) {
      console.error("Failed to checkout shopping list:", error);
      setCheckoutError("לא ניתן לסיים את הקנייה");
    } finally {
      setIsLoading(false);
    }
  });
  async function openCheckoutConfirmation() {
    if (isValidating || isLoading || checkoutCompleted || items.length === 0) return;

    setIsValidating(true);
    setUpdateError("");

    try {
      await validateCheckout(selectedHousehold.householdId, listId, token);

      setCheckoutError("");
      checkoutDialogRef.current?.showModal();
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
      setIsValidating(false);
    }
  }
  // עדכון במסד נתונים
  const saveUpdateItem = (itemId, data) => runListMutation(async () => {
    try {
      setUpdateError("");

      const updatedItem = await updateShoppingListItem(
        listId,
        itemId,
        data,
        token
      );

      if (data.statuses) captureListChange(document.getElementById(`shopping-item-${itemId}`));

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
  });

  const scrollToExistingProduct = (product) => {
    const existingItem = items.find(
      (item) =>
        String(item.productId?._id ?? item.productId) === String(product._id)
    );

    if (!existingItem) return false;

    setScrollTargetId({ id: existingItem._id, focus: true });

    return true;
  };

  const addItem = (product, draftItem) => runListMutation(async () => {
    if (!permissions.canRequestProduct) {
      throw new Error("אין הרשאה להוסיף מוצר לרשימה");
    }

    const newItem = await addShoppingListItem(
      listId,
      {
        productId: product._id,
        quantity: draftItem.quantity,
        unit: draftItem.unit.name,
        packageSize: draftItem.packageSize ?? undefined,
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

    setScrollTargetId({ id: newItem._id });
    setStatusMessage(`${product.productName || product.Name} נוסף לרשימה`);
  });

  //קבלת שם משתמש
  const getUserName = useCallback(async (_id) => {
    try {
      const userData = await getUserByID(_id, token);
      return userData.userName;
    } catch {
      return null;
    }
  }, [token]);

  // מחיקת מוצר
  const deleteItem = (_id) => runListMutation(async () => {
    const item = items.find((item) => item._id === _id);
    if (!item || !getItemPermissions(item).canDeleteProduct || deletingItems.current.has(_id)) return;

    deletingItems.current.add(_id);
    setUpdateError("");
    try {
      await removeShoppingListItem(listId, _id, token);

      const row = document.getElementById(`shopping-item-${_id}`);
      if (row && shoppingListRef.current?.contains(row)) {
        if (row.contains(document.activeElement)) {
          const nextButton = row.nextElementSibling?.querySelector(".delete-btn")
            ?? row.previousElementSibling?.querySelector(".delete-btn");
          (nextButton ?? shoppingListRef.current).focus({ preventScroll: true });
        }

        await fadeOutNotebookEntries([row]);
      }

      captureListChange();
      setItems((prevItems) => prevItems.filter((item) => item._id !== _id));
    } catch (error) {
      console.error("Failed to delete shopping list item:", error);
      setUpdateError("לא ניתן למחוק את המוצר");
    } finally {
      deletingItems.current.delete(_id);
    }
  });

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

  if (listUnavailable) {
    return <p role="status">רשימת הקניות אינה זמינה.</p>;
  }

  return (
    <div
      ref={shoppingListRef}
      tabIndex={-1}
      className={`shoopping-list notebook-page-enter${embedded ? "" : " notebook-page"}`}
    >
      {(title || permissions.canRequestProduct) && (
        <div className="shopping-list-toolbar" ref={toolbarRef}>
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
          <NotebookFeedback className="visually-hidden">
            {checkoutCompleted && "הקנייה הושלמה"}
          </NotebookFeedback>
          <button
            type="button"
            className="notebook-primary"
            ref={checkoutButtonRef}
            onClick={openCheckoutConfirmation}
            aria-disabled={isValidating || isLoading || checkoutCompleted || items.length === 0}
            data-completed={checkoutCompleted}
          >
            <Check size={20} aria-hidden="true" />
            {checkoutCompleted ? "הקנייה הושלמה" : isValidating ? "בודקת..." : "סיימתי קניות"}
          </button>
        </div>
      )}
      {permissions.canFinishCheckout && (
        <NotebookDialog
          dialogRef={checkoutDialogRef}
          title="סיום קנייה"
          description="האם את בטוחה שברצונך לסיים את הקנייה?"
          confirmLabel="אישור"
          pendingLabel="מסיימת קניות…"
          onSubmit={checkoutList}
          busy={isLoading}
          error={checkoutError}
          focusCancel
          returnFocusRef={checkoutButtonRef}
        />
      )}
      <NotebookFeedback className="shopping-list-error" error>{updateError}</NotebookFeedback>
      <NotebookFeedback className="visually-hidden">{statusMessage}</NotebookFeedback>
    </div>
  );
};

export default ShoppingList;
