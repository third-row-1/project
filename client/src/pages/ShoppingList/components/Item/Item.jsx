import React from "react";
import { useAuth } from "../../../../context/AuthContext";

const Item = ({
  item,
  onIncrease,
  onDecrease,
  onMarkAsInCart,
  onApprove,
  onReturnToSuggestion,
  onUpdateNotes,
  isAdmin,
}) => {
  const statusLabels = {
    system_suggested: "הצעת מערכת",
    user_suggested: "  הצעת משתמש לא מורשה ",
    approved: "אושר",
    in_cart: "בעגלה",
  };
  const currentStatus = item.status[item.status.length - 1];
  const previousStatus = item.status[item.status.length - 2];

  const hasPreviousSuggestion =
    previousStatus === "system_suggested" ||
    previousStatus === "user_suggested";
  return (
    <div className="item">
      <h3>{item.productName}</h3>

      {/* {isAdmin && ( */}
        <>
          {/* מוצר שעדיין במצב הצעה */}
          {(currentStatus === "system_suggested" ||
            currentStatus === "user_suggested") && (
            <button onClick={() => onApprove(item.productId)}>
              הוספה לרשימה
            </button>
          )}

          {/* מוצר שאושר לאחר שהיה הצעה */}
          {currentStatus === "approved" && hasPreviousSuggestion && (
            <button onClick={() => onReturnToSuggestion(item.productId)}>
              חזרה למצב הצעה
            </button>
          )}

          {/* מוצר מאושר שנמצא בעגלה */}
          {currentStatus === "in_cart" && (
            <button onClick={() => onMarkAsInCart(item.productId)}>
              ביטול מהעגלה
            </button>
          )}

          {/* מוצר מאושר שעדיין לא בעגלה */}
          {currentStatus === "approved" && (
            <button onClick={() => onMarkAsInCart(item.productId)}>
              הוספה לעגלה
            </button>
          )}

          <button onClick={() => onIncrease(item.productId)}>+</button>

          <button
            onClick={() => onDecrease(item.productId)}
            disabled={item.quantity <= 1}
          >
            -
          </button>
        </>
      {/* )} */}
      <h3>
        {item.productName}
        {" - "}
        {statusLabels[currentStatus]}
      </h3>
      <p>כמות: {item.quantity}</p>

      <p>
        גודל אריזה: {item.packageSize?.name} ({item.packageSize?.value}{" "}
        {item.unit.name})
      </p>


      <label>הערות:</label>
      <textarea
        value={item.notes || ""}
        onChange={(e) =>
          onUpdateNotes(item.productId, e.target.value)
        }
        placeholder="הוספת הערה..."
      />
      {/* {<textarea>item.notes</textarea> && <p>הערות: {item.notes}</p>} */}
    </div>
  );
};

export default Item;
