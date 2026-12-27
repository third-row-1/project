
import React, { useEffect, useState } from "react";
import "./Item.css";
import NotebookArt from "../../../Notebook/NotebookArt";
import { Check, Trash2 } from "lucide-react";
import { getItemStatus, statusLabels } from "../itemStatus";

const Item = ({
  item,
  mode = "edit",
  showProductName = true,
  onIncrease,
  onDecrease,
  onMarkAsInCart,
  onApprove,
  onReturnToSuggestion,
  onUpdateNotes,
  onDelete,
  permissions,
  onGetName,
  onChangeUnit,
  onChangePackageSize,
}) => {
  const isAddMode = mode === "add";

  const canChangeQuantity =
    isAddMode || permissions?.canChangeQuantity;

  const canEditNotes =
    isAddMode || permissions?.canEditNotes;

  const currentStatus = getItemStatus(item);
  const previousStatus = item.statuses?.at(-2);
  const isInCart = currentStatus === "in_cart";
  const showShoppingActions = !isAddMode && permissions?.showShoppingActions;
  const collapseNotes = !isAddMode && canEditNotes && !item.notes;
  const NotesContainer = collapseNotes ? "details" : "div";
  const noteContainerProps = collapseNotes ? {} : { "data-expanded": true };
  const statusLabel = statusLabels[currentStatus] ?? "סטטוס לא ידוע";
  const cartAction = isInCart ? "ביטול מהעגלה" : "הוספה לעגלה";

  const hasPreviousSuggestion =
    previousStatus === "system_suggested" ||
    previousStatus === "user_suggested";

  const [suggesterName, setSuggesterName] = useState("");
  const [approverName, setApproverName] = useState("");
  const [draftNotes, setDraftNotes] = useState(item.notes || "");
  const visibleNotes = isAddMode ? item.notes || "" : draftNotes;

  // עדכון הערות כאשר המוצר משתנה
  useEffect(() => {
    setDraftNotes(item.notes || "");
  }, [item.notes]);

  // שליפת שמות המציע והמאשר
  useEffect(() => {
    if (isAddMode) return;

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
  }, [isAddMode, item.suggester, item.approver, onGetName]);

  return (
    <div
      id={!isAddMode ? `shopping-item-${item._id}` : undefined}
      className="item"
      data-mode={mode}
      data-status={showShoppingActions || (!isAddMode && isInCart) ? currentStatus : undefined}
    >
      {showProductName && <div className="item-product">
        <h3>{item.productName}</h3>

        {showShoppingActions && (
          <div className="item-status-group">
            {currentStatus === "system_suggested" && (
              <NotebookArt name="robot" className="item-status-art" width={33} height={33} />
            )}
            {currentStatus === "user_suggested" && (
              <NotebookArt name="kids" className="item-status-art" width={44} height={33} />
            )}
            <span className="item-status">{statusLabel}</span>
          </div>
        )}
      </div>}

      <div className="item-quantity-row">
        <span className="quantity-label">כמות:</span>

        <div className="quantity-controls">
          {canChangeQuantity && (
            <button type="button" aria-label="הגדלת כמות" onClick={() => onIncrease(item._id)}>
              +
            </button>
          )}
          <span className="quantity-value">{item.quantity}</span>
          {canChangeQuantity && (
            <button type="button" aria-label="הפחתת כמות"
              onClick={() => onDecrease(item._id)} disabled={item.quantity <= 1}>
              −
            </button>
          )}
        </div>

        {item.productId?.packageSizes?.length > 0 && (
          <div>
            <span>גודל אריזה:</span>

            <select
              aria-label="גודל אריזה"
              value={item.packageSize?.name || ""}
              onChange={(e) => {
                const selected = item.productId.packageSizes.find(
                  (p) => p.name === e.target.value
                );

                if (selected) {
                  onChangePackageSize(item._id, selected);
                }
              }}
              disabled={!canChangeQuantity}
            >
              {item.productId.packageSizes.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {item.productId?.unit?.length > 0 && (
          <div>
            <span>יחידת מידה:</span>

            <select
              aria-label="יחידת מידה"
              value={item.unit?.name || ""}
              onChange={(e) => {
                const selected = item.productId.unit.find(
                  (u) => u.name === e.target.value
                );

                if (selected) {
                  onChangeUnit(item._id, selected);
                }
              }}
              disabled={!canChangeQuantity}
            >
              {item.productId.unit.map((u) => (
                <option key={u.name} value={u.name}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {showShoppingActions && (
        <div className="item-actions">
          {permissions?.canApproveProduct &&
            (currentStatus === "system_suggested" ||
              currentStatus === "user_suggested") && (
              <button
                type="button"
                className="approve-btn"
                onClick={() => onApprove(item._id)}
              >
                הוספה לרשימה
              </button>
            )}

          {permissions?.canApproveProduct &&
            currentStatus === "approved" &&
            hasPreviousSuggestion && (
              <button
                type="button"
                className="secondary-btn"
                onClick={() => onReturnToSuggestion(item._id)}
              >
                חזרה להצעה
              </button>
            )}

          {permissions?.canMarkInCart &&
            (currentStatus === "approved" ||
              currentStatus === "in_cart") && (
              <button
                type="button"
                className="cart-btn"
                aria-label={`סימון בעגלה: ${item.productName}`}
                aria-pressed={isInCart}
                title={cartAction}
                onClick={() => onMarkAsInCart(item._id)}
              >
                <span className="item-cart-box" aria-hidden="true">
                  {isInCart && <Check size={23} strokeWidth={2.6} />}
                </span>
              </button>
            )}

          {permissions?.canDeleteProduct && (
            <button
              type="button"
              className="delete-btn"
              onClick={() => onDelete(item._id)}
              title="מחיקת מוצר"
              aria-label="מחיקת מוצר"
            >
              <Trash2 size={17} />
            </button>
          )}
        </div>
      )}

      {(canEditNotes || item.notes) && (
        <NotesContainer className="item-notes" {...noteContainerProps}>
          {collapseNotes ? <summary>הערות</summary> : <span>הערות:</span>}
          {canEditNotes ? (
            <div className="item-notes-field" data-value={visibleNotes}>
              <textarea
                rows={1}
                aria-label="הערות"
                value={visibleNotes}
                onChange={(e) => {
                  if (isAddMode) {
                    onUpdateNotes(item._id, e.target.value);
                  } else {
                    setDraftNotes(e.target.value);
                  }
                }}
                onBlur={async () => {
                  if (isAddMode) return;

                  const notesToSave = draftNotes.trim();

                  if (notesToSave === (item.notes || "")) {
                    setDraftNotes(notesToSave);
                    return;
                  }

                  const success = await onUpdateNotes(
                    item._id,
                    notesToSave
                  );

                  if (!success) {
                    setDraftNotes(item.notes || "");
                  }
                }}
                placeholder="הוספת הערה..."
              />
            </div>
          ) : (
            item.notes && <p>{item.notes}</p>
          )}
        </NotesContainer>
      )}

      {!isAddMode && (suggesterName || approverName) && (
        <div className="item-users">
          {suggesterName && <span>מציע: {suggesterName}</span>}
          {approverName && <span>אישר: {approverName}</span>}
        </div>
      )}
    </div>
  );
};

export default Item;
