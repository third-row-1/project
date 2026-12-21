// import React from "react";
// import { useAuth } from "../../../../context/AuthContext";
// import './item.css'
// const Item = ({
//   item,
//   onIncrease,
//   onDecrease,
//   onMarkAsInCart,
//   onApprove,
//   onReturnToSuggestion,
//   onUpdateNotes,
//   onDelete,
//   permissions

// }) => {
//   const statusLabels = {
//     system_suggested: "הצעת מערכת",
//     user_suggested: "  הצעת משתמש לא מורשה ",
//     approved: "אושר",
//     in_cart: "בעגלה",
//   };

//   const currentStatus = item.status[item.status.length - 1];
//   const previousStatus = item.status[item.status.length - 2];

//   const hasPreviousSuggestion =
//     previousStatus === "system_suggested" ||
//     previousStatus === "user_suggested";
//   return (
//     <div className="item">
//       <h3>{item.productName}</h3>

//       {/* {isAdmin && ( */}
//       <>
//         {/* מוצר שעדיין במצב הצעה */}
//         {(currentStatus === "system_suggested" ||
//           currentStatus === "user_suggested") && (
//           <button onClick={() => onApprove(item._id)}>הוספה לרשימה</button>
//         )}

//         {/* מוצר שאושר לאחר שהיה הצעה */}
//         {currentStatus === "approved" && hasPreviousSuggestion && (
//           <button onClick={() => onReturnToSuggestion(item._id)}>
//             חזרה למצב הצעה
//           </button>
//         )}

//         {/* מוצר מאושר שנמצא בעגלה */}
//         {currentStatus === "in_cart" && (
//           <button onClick={() => onMarkAsInCart(item._id)}>ביטול מהעגלה</button>
//         )}

//         {/* מוצר מאושר שעדיין לא בעגלה */}
//         {currentStatus === "approved" && (
//           <button onClick={() => onMarkAsInCart(item._id)}>הוספה לעגלה</button>
//         )}

//         <button onClick={() => onIncrease(item._id)}>+</button>

//         <button
//           onClick={() => onDecrease(item._id)}
//           disabled={item.quantity <= 1}
//         >
//           -
//         </button>
//         <button onClick={() => onDelete(item._id)}>מחיקה</button>
//       </>
//       {/* )} */}
//       <h3>
//         {item.productName}
//         {" - "}
//         {statusLabels[currentStatus]}
//       </h3>
//       <p>כמות: {item.quantity}</p>
//       {item.packageSize && (
//         <p>
//           גודל אריזה: {item.packageSize.name} {item.packageSize.value}
//         </p>
//       )}
//       {item.unit && (
//         <p>
//           גודל אריזה:
//           {item.unit?.name})
//         </p>
//       )}

//       <label>הערות:</label>
//       <textarea
//         value={item.notes || ""}
//         onChange={(e) => onUpdateNotes(item._id, e.target.value)}
//         placeholder="הוספת הערה..."
//       />
//       <h3>מציע: {}</h3>
//       <h3>אישר: {} </h3>
//     </div>
//   );
// };

// export default Item;
import React from "react";
import "./item.css";

const Item = ({
  item,
  onIncrease,
  onDecrease,
  onMarkAsInCart,
  onApprove,
  onReturnToSuggestion,
  onUpdateNotes,
  onDelete,
  permissions,
}) => {
  const statusLabels = {
    system_suggested: "הצעת מערכת",
    user_suggested: "הצעת משתמש",
    approved: "אושר",
    in_cart: "בעגלה",
  };

  // הסטטוס הנוכחי והקודם
  const currentStatus = item.status[item.status.length - 1];
  const previousStatus = item.status[item.status.length - 2];

  const hasPreviousSuggestion =
    previousStatus === "system_suggested" ||
    previousStatus === "user_suggested";

  return (
    <div className="item">
      <h3>{item.productName}</h3>

      {/* אישור הצעה */}
      {permissions.canApproveProduct &&
        (currentStatus === "system_suggested" ||
          currentStatus === "user_suggested") && (
          <button onClick={() => onApprove(item._id)}>
            הוספה לרשימה
          </button>
        )}

      {/* החזרה למצב הצעה */}
      {permissions.canApproveProduct &&
        currentStatus === "approved" &&
        hasPreviousSuggestion && (
          <button onClick={() => onReturnToSuggestion(item._id)}>
            חזרה למצב הצעה
          </button>
        )}

      {/* הוספה לעגלה או ביטול */}
      {permissions.canMarkInCart &&
        (currentStatus === "approved" || currentStatus === "in_cart") && (
          <button onClick={() => onMarkAsInCart(item._id)}>
            {currentStatus === "in_cart" ? "ביטול מהעגלה" : "הוספה לעגלה"}
          </button>
        )}

      {/* שינוי כמות */}
      {permissions.canChangeQuantity && (
        <>
          <button onClick={() => onIncrease(item._id)}>+</button>

          <button
            onClick={() => onDecrease(item._id)}
            disabled={item.quantity <= 1}
          >
            -
          </button>
        </>
      )}

      {/* מחיקה */}
      {permissions.canDeleteProduct && (
        <button onClick={() => onDelete(item._id)}>
          מחיקה
        </button>
      )}

      <h3>
        {statusLabels[currentStatus] || "סטטוס לא ידוע"}
      </h3>

      <p>כמות: {item.quantity}</p>

      {item.packageSize && (
        <p>
          גודל אריזה: {item.packageSize.name} ({item.packageSize.value})
        </p>
      )}

      {item.unit && (
        <p>
          יחידת מידה: {item.unit.name}
        </p>
      )}

      {/* הערות */}
      <label>הערות:</label>

      {permissions.canEditNotes ? (
        <textarea
          value={item.notes || ""}
          onChange={(e) => onUpdateNotes(item._id, e.target.value)}
          placeholder="הוספת הערה..."
        />
      ) : (
        <p>{item.notes || "אין הערות"}</p>
      )}

      <h3>מציע: {item.suggester?.name || "לא צוין"}</h3>
      <h3>אישר: {item.approver?.name || "לא צוין"}</h3>
    </div>
  );
};

export default Item;