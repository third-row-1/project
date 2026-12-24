import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ShoppingList from "../../../../components/ShoppingList/ShoppingList";

const SpecialShoppingList = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const shoppingList = location.state?.shoppingList;

  if (!shoppingList) {
    return (
      <div dir="rtl">
        <p>לא נבחרה רשימה.</p>
        <button onClick={() => navigate("/saved-lists")}>חזרה לרשימות</button>
      </div>
    );
  }

  function handleSave() {
    // כאן נחבר בהמשך את פעולת השמירה לשרת
  }

  return (
    <div dir="rtl">
      <button type="button" onClick={() => navigate("/saved-lists")}>
        חזרה
      </button>
      <ShoppingList key={shoppingList._id} list={shoppingList} />
    </div>
  );
};

export default SpecialShoppingList;
