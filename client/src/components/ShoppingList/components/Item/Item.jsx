import React, { useEffect, useState } from "react";
import "./Item.css";
import { Trash2 } from "lucide-react";
const Item = ({
  item,
  onIncrease,
  onDecrease,
  onMarkAsInCart,
  onApprove,
  getItemPermissions,
  onReturnToSuggestion,
  onUpdateNotes,
  onDelete,
  permissions,
  onGetName,
  onChangeUnit,
  onChangePackageSize,
}) => {
  const statusLabels = {
    system_suggested: "הצעת מערכת",
    user_suggested: "הצעת משתמש",
    approved: "אושר",
    in_cart: "בעגלה",
  };

  // הסטטוס הנוכחי והקודם
  const statuses = item.statuses || [];

  const currentStatus = statuses[statuses.length - 1];
  const previousStatus = statuses[statuses.length - 2];
  const [suggesterName, setSuggesterName] = useState("");
  const [approverName, setApproverName] = useState("");
  const [draftNotes, setDraftNotes] = useState(item.notes || "");
  const hasPreviousSuggestion =
    previousStatus === "system_suggested" ||
    previousStatus === "user_suggested";
  useEffect(() => {
    setDraftNotes(item.notes || "");
  }, [item.notes]);
  useEffect(() => {
    let isMounted = true;

    const fetchNames = async () => {
      try {
        setSuggesterName("");
        setApproverName("");

        if (item.suggester) {
          const name = await onGetName(item.suggester);
          if (isMounted) setSuggesterName(name || "");
        }

        if (item.approver) {
          const name = await onGetName(item.approver);
          if (isMounted) setApproverName(name || "");
        }
      } catch (error) {
        console.error("Failed to fetch names:", error);
      }
    };

    fetchNames();

    return () => {
      isMounted = false;
    };
  }, [item.suggester, item.approver, onGetName]);
  // return (
  //   <div className="item">
  //     <h3>{item.productName}</h3>

  //     {/* אישור הצעה */}
  //     {permissions.canApproveProduct &&
  //       (currentStatus === "system_suggested" ||
  //         currentStatus === "user_suggested") && (
  //         <button onClick={() => onApprove(item._id)}>הוספה לרשימה</button>
  //       )}

  //     {/* החזרה למצב הצעה */}
  //     {permissions.canApproveProduct &&
  //       currentStatus === "approved" &&
  //       hasPreviousSuggestion && (
  //         <button onClick={() => onReturnToSuggestion(item._id)}>
  //           חזרה למצב הצעה
  //         </button>
  //       )}

  //     {/* הוספה לעגלה או ביטול */}
  //     {permissions.canMarkInCart &&
  //       (currentStatus === "approved" || currentStatus === "in_cart") && (
  //         <button onClick={() => onMarkAsInCart(item._id)}>
  //           {currentStatus === "in_cart" ? "ביטול מהעגלה" : "הוספה לעגלה"}
  //         </button>
  //       )}

  //     {/* שינוי כמות */}
  //     {permissions.canChangeQuantity && (
  //       <>
  //         <button onClick={() => onIncrease(item._id)}>+</button>

  //         <button
  //           onClick={() => onDecrease(item._id)}
  //           disabled={item.quantity <= 1}
  //         >
  //           -
  //         </button>
  //       </>
  //     )}

  //     {/* מחיקה */}
  //     {permissions.canDeleteProduct && (
  //       <button onClick={() => onDelete(item._id)}>מחיקה</button>
  //     )}

  //     <h3>{statusLabels[currentStatus] || "סטטוס לא ידוע"}</h3>

  //     <p>כמות: {item.quantity}</p>

  //     {item.productId?.packageSizes?.length > 0 && (
  //       <div>
  //         <label>גודל אריזה:</label>

  //         <select
  //           value={item.packageSize?.name || ""}
  //           onChange={(e) => {
  //             const selectedPackageSize = item.productId.packageSizes.find(
  //               (packageSize) => packageSize.name === e.target.value
  //             );

  //             if (selectedPackageSize) {
  //               onChangePackageSize(item._id, selectedPackageSize);
  //             }
  //           }}
  //           disabled={!permissions.canChangeQuantity}
  //         >
  //           {item.productId.packageSizes.map((packageSize) => (
  //             <option key={packageSize.name} value={packageSize.name}>
  //               {packageSize.name}
  //             </option>
  //           ))}
  //         </select>
  //       </div>
  //     )}

  //     {item.productId?.unit?.length > 0 && (
  //       <div>
  //         <label>יחידת מידה:</label>

  //         <select
  //           value={item.unit?.name || ""}
  //           onChange={(e) => {
  //             const selectedUnit = item.productId.unit.find(
  //               (unit) => unit.name === e.target.value
  //             );

  //             if (selectedUnit) {
  //               onChangeUnit(item._id, selectedUnit);
  //             }
  //           }}
  //           disabled={!permissions.canChangeQuantity}
  //         >
  //           {item.productId.unit.map((unit) => (
  //             <option key={unit.name} value={unit.name}>
  //               {unit.name}
  //             </option>
  //           ))}
  //         </select>
  //       </div>
  //     )}

  //     {/* הערות */}
  //     <label>הערות:</label>

  //     {permissions.canEditNotes ? (
  //       <textarea
  //         value={draftNotes}
  //         onChange={(e) => setDraftNotes(e.target.value)}
  //         onBlur={async () => {
  //           const notesToSave = draftNotes.trim();
        
        
  //           if (notesToSave === (item.notes || "")) {
  //               setDraftNotes(notesToSave);
  //               return;
  //           }
        
        
  //           const success = await onUpdateNotes(
  //               item._id,
  //               notesToSave
  //           );
        
        
  //           if (!success) {
  //               setDraftNotes(item.notes || "");
  //           }
  //       }}
  //         placeholder="הוספת הערה..."
  //       />
  //     ) : (
  //       <p>{item.notes || "אין הערות"}</p>
  //     )}

  //     {suggesterName && <h3>מציע: {suggesterName}</h3>}

  //     {approverName && <h3>אישר: {approverName}</h3>}
  //   </div>
  // );

return (
  <div className={`item ${currentStatus === "in_cart" ? "item-in-cart" : ""}`}>

    <div className="item-main-row">

      <div className="item-product">
        <h3>{item.productName}</h3>
        <span className="item-status">
          {statusLabels[currentStatus] || "סטטוס לא ידוע"}
        </span>
      </div>

      <div className="item-actions">

        {permissions.canApproveProduct &&
          (currentStatus === "system_suggested" ||
            currentStatus === "user_suggested") && (
              <button className="approve-btn" onClick={() => onApprove(item._id)}>
                הוספה לרשימה
              </button>
          )}

        {permissions.canApproveProduct &&
          currentStatus === "approved" &&
          hasPreviousSuggestion && (
            <button className="secondary-btn" onClick={() => onReturnToSuggestion(item._id)}>
              חזרה להצעה
            </button>
        )}

        {permissions.canMarkInCart &&
          (currentStatus === "approved" || currentStatus === "in_cart") && (
            <button className="cart-btn" onClick={() => onMarkAsInCart(item._id)}>
              {currentStatus === "in_cart" ? "ביטול מהעגלה" : "הוספה לעגלה"}
            </button>
        )}

{permissions.canDeleteProduct && (
  <button
    className="delete-btn"
    onClick={() => onDelete(item._id)}
    title="מחיקת מוצר"
    aria-label="מחיקת מוצר"
  >
    <Trash2 size={17} />
  </button>
)}

      </div>
    </div>

    <div className="item-quantity-row">

      <span className="quantity-label">כמות:</span>

      <div className="quantity-controls">
        {permissions.canChangeQuantity && (
          <>
            <button onClick={() => onDecrease(item._id)} disabled={item.quantity <= 1}>
              −
            </button>
          </>
        )}

        <span className="quantity-value">{item.quantity}</span>

        {permissions.canChangeQuantity && (
          <button onClick={() => onIncrease(item._id)}>
            +
          </button>
        )}
      </div>

      {item.productId?.packageSizes?.length > 0 && (
        <select
          value={item.packageSize?.name || ""}
          onChange={(e) => {
            const selected = item.productId.packageSizes.find(
              (p) => p.name === e.target.value
            );
            if (selected) onChangePackageSize(item._id, selected);
          }}
          disabled={!permissions.canChangeQuantity}
        >
          {item.productId.packageSizes.map((p) => (
            <option key={p.name} value={p.name}>{p.name}</option>
          ))}
        </select>
      )}

      {item.productId?.unit?.length > 0 && (
        <select
          value={item.unit?.name || ""}
          onChange={(e) => {
            const selected = item.productId.unit.find(
              (u) => u.name === e.target.value
            );
            if (selected) onChangeUnit(item._id, selected);
          }}
          disabled={!permissions.canChangeQuantity}
        >
          {item.productId.unit.map((u) => (
            <option key={u.name} value={u.name}>{u.name}</option>
          ))}
        </select>
      )}

    </div>

    <div className="item-notes">
      <label>הערות:</label>

      {permissions.canEditNotes ? (
        <textarea
          value={draftNotes}
          onChange={(e) => setDraftNotes(e.target.value)}
          onBlur={async () => {
            const notesToSave = draftNotes.trim();

            if (notesToSave === (item.notes || "")) {
              setDraftNotes(notesToSave);
              return;
            }

            const success = await onUpdateNotes(item._id, notesToSave);

            if (!success) {
              setDraftNotes(item.notes || "");
            }
          }}
          placeholder="הוספת הערה..."
        />
      ) : (
        item.notes && <p>{item.notes}</p>
      )}
    </div>

    {(suggesterName || approverName) && (
      <div className="item-users">
        {suggesterName && <span>מציע: {suggesterName}</span>}
        {approverName && <span>אישר: {approverName}</span>}
      </div>
    )}

  </div>
);

};

export default Item;
