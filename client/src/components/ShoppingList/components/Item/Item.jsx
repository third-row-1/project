
import { useEffect, useId, useState } from "react";
import "./Item.css";
import NotebookArt from "../../../Notebook/NotebookArt";
import { Check, ChevronDown, Trash2, Undo2 } from "lucide-react";
import { getItemStatus, statusLabels } from "../itemStatus";

function ItemMeasurement({ label, product, value, options, editable, onChange }) {
  const choices = options ?? [];
  const selectedName = typeof value === "string" ? value : value?.name ?? "";

  if (!selectedName && !choices.length) return null;

  if (!editable || !choices.length) {
    return (
      <div className="item-measure">
        <span>{label}</span>
        <span className="item-measure-value">{selectedName || "לא נבחר"}</span>
      </div>
    );
  }

  return (
    <label className="item-measure">
      <span>{label}</span>
      <span className="item-measure-control">
        <select aria-label={`${label}: ${product}`} value={selectedName} onChange={(event) => {
          const option = choices.find(({ name }) => name === event.target.value);
          if (option) onChange(option);
        }}>
          {!choices.some(({ name }) => name === selectedName) && (
            <option value={selectedName} disabled>{selectedName || "בחירה"}</option>
          )}
          {choices.map(({ name }) => <option key={name} value={name}>{name}</option>)}
        </select>
        <ChevronDown className="item-measure-chevron" size={14} aria-hidden="true" />
      </span>
    </label>
  );
}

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
  const headingId = useId();
  const isAddMode = mode === "add";
  const product = item.productName || item.productId?.productName || "מוצר";

  const canChangeQuantity =
    isAddMode || permissions?.canChangeQuantity;

  const canEditNotes =
    isAddMode || permissions?.canEditNotes;

  const currentStatus = getItemStatus(item);
  const previousStatus = item.statuses?.at(-2);
  const isInCart = currentStatus === "in_cart";
  const showShoppingActions = !isAddMode && permissions?.showShoppingActions;
  const [draftNotes, setDraftNotes] = useState(null);
  const collapseNotes = !isAddMode && canEditNotes && (draftNotes?.wasEmpty ?? !item.notes);
  const NotesContainer = collapseNotes ? "details" : "div";
  const noteContainerProps = collapseNotes ? {} : { "data-expanded": true };
  const statusLabel = statusLabels[currentStatus] ?? "סטטוס לא ידוע";
  const cartAction = isInCart ? "ביטול מהעגלה" : "הוספה לעגלה";

  const hasPreviousSuggestion =
    previousStatus === "system_suggested" ||
    previousStatus === "user_suggested";

  const [suggesterName, setSuggesterName] = useState("");
  const [approverName, setApproverName] = useState("");
  const visibleNotes = draftNotes?.value ?? item.notes ?? "";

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
      tabIndex={!isAddMode ? -1 : undefined}
      role={!isAddMode ? "group" : undefined}
      aria-labelledby={showProductName ? headingId : undefined}
      className="item"
      data-mode={mode}
      data-status={showShoppingActions || (!isAddMode && isInCart) ? currentStatus : undefined}
    >
      {showProductName && <div className="item-product">
        <h3 id={headingId}>{product}</h3>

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
        <div className="item-measure">
          <span>כמות</span>
          <div className={canChangeQuantity ? "quantity-controls" : "item-measure-value"}>
            {canChangeQuantity && (
              <button type="button" aria-label={`הגדלת כמות: ${product}`} onClick={() => onIncrease(item._id)}>
                +
              </button>
            )}
            <span className="quantity-value" role={canChangeQuantity ? "status" : undefined}>
              {canChangeQuantity && <span className="visually-hidden">כמות של {product}: </span>}
              <span>{item.quantity}</span>
            </span>
            {canChangeQuantity && (
              <button type="button" aria-label={`הפחתת כמות: ${product}`}
                aria-disabled={item.quantity <= 1}
                onClick={() => {
                  if (item.quantity > 1) onDecrease(item._id);
                }}>
                −
              </button>
            )}
          </div>
        </div>

        <ItemMeasurement
          label="יחידת מידה"
          product={product}
          value={item.unit}
          options={item.productId?.unit}
          editable={canChangeQuantity}
          onChange={(unit) => onChangeUnit(item._id, unit)}
        />
        <ItemMeasurement
          label="גודל אריזה"
          product={product}
          value={item.packageSize}
          options={item.productId?.packageSizes}
          editable={canChangeQuantity}
          onChange={(packageSize) => onChangePackageSize(item._id, packageSize)}
        />
      </div>

      {showShoppingActions && (
        <div className="item-actions">
          {permissions?.canApproveProduct &&
            (currentStatus === "system_suggested" ||
              currentStatus === "user_suggested") && (
              <button
                type="button"
                className="approve-btn"
                aria-label={`הוספה לרשימה: ${product}`}
                onClick={() => onApprove(item._id)}
              >
                <span className="approve-label">הוספה לרשימה</span>
                <span className="approve-label-mobile" aria-hidden="true">אישור</span>
              </button>
            )}

          {permissions?.canApproveProduct &&
            currentStatus === "approved" &&
            hasPreviousSuggestion && (
              <button
                type="button"
                className="secondary-btn"
                aria-label={`חזרה להצעה: ${product}`}
                title="חזרה להצעה"
                onClick={() => onReturnToSuggestion(item._id)}
              >
                <span className="return-label">חזרה להצעה</span>
                <Undo2 className="return-icon" size={19} aria-hidden="true" />
              </button>
            )}

          {permissions?.canMarkInCart &&
            (currentStatus === "approved" ||
              currentStatus === "in_cart") && (
              <button
                type="button"
                className="cart-btn"
                aria-label={`סימון בעגלה: ${product}`}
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
              aria-label={`מחיקת מוצר: ${product}`}
            >
              <Trash2 size={17} aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <div className="item-details">
        {(canEditNotes || item.notes) && (
          <NotesContainer className="item-notes" {...noteContainerProps}>
            {collapseNotes ? <summary aria-label={`הערות: ${product}`}>הערות</summary> : <span>הערות:</span>}
            {canEditNotes ? (
              <div className="item-notes-field" data-value={visibleNotes}>
                <textarea
                  rows={1}
                  aria-label={`הערות: ${product}`}
                  value={visibleNotes}
                  onChange={(e) => {
                    if (isAddMode) {
                      onUpdateNotes(item._id, e.target.value);
                    } else {
                      setDraftNotes({ value: e.target.value, wasEmpty: collapseNotes });
                    }
                  }}
                  onBlur={async () => {
                    if (isAddMode || !draftNotes) return;

                    const notesToSave = draftNotes.value.trim();

                    if (notesToSave === (item.notes || "") || await onUpdateNotes(item._id, notesToSave)) {
                      setDraftNotes((current) => current === draftNotes ? null : current);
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
    </div>
  );
};

export default Item;
