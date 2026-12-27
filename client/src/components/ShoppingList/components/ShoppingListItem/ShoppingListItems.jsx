import NotebookArt from "../../../Notebook/NotebookArt";
import categoryIllustration from "../categoryIllustration";
import Item from "../Item/Item";
import { getItemStatus, statusOrder } from "../itemStatus";

const ShoppingListItems = ({
  items,
  onIncrease,
  onDecrease,
  onMarkAsInCart,
  onApprove,
  onReturnToSuggestion,
  permissions,
  getItemPermissions,
  onUpdateNotes,
  onDelete,
  onGetName,
  onChangeUnit,
  onChangePackageSize,
  listType,
}) => {

  if (!items || items.length === 0) {
    return (
      <div className="empty-shopping-list">
        <NotebookArt name="bag" width={48} height={48} />
  
        {listType === "previous_week"
          ? "עדיין לא בוצעה קנייה"
          : "רשימת הקניות ריקה כרגע"}
  
        {listType !== "previous_week" && (
          <p>אפשר להוסיף מוצרים באמצעות החיפוש למעלה.</p>
        )}
      </div>
    );
  }
  // קיבוץ המוצרים לפי קטגוריות
  const groupedItems = items.reduce((groups, item) => {
    const category = item.productId?.category || "ללא קטגוריה";

    if (!groups[category]) {
      groups[category] = [];
    }

    groups[category].push(item);

    return groups;
  }, {});

  // מיון הקטגוריות לפי סדר אלפביתי
  const sortedCategories = Object.keys(groupedItems).sort((a, b) =>
    a.localeCompare(b, "he")
  );
  return (
    <div className="shopping-list-items">
      {sortedCategories.map((category) => {
        return (
          <div key={category} className="shopping-list-category">
            <h2 className="shopping-list-category-title">
              <span><NotebookArt name={categoryIllustration(category)} width={36} height={36} />{category}</span>
            </h2>

            {[...groupedItems[category]]
              .sort((a, b) => {
                const statusA = getItemStatus(a);
                const statusB = getItemStatus(b);

                return (
                  (statusOrder[statusA] ?? 99) - (statusOrder[statusB] ?? 99)
                );
              })
              .map((item) => (
                <Item
                  key={item._id}
                  item={item}
                  permissions={getItemPermissions(item)}
                  onIncrease={onIncrease}
                  onDecrease={onDecrease}
                  onMarkAsInCart={onMarkAsInCart}
                  onApprove={onApprove}
                  onReturnToSuggestion={onReturnToSuggestion}
                  onUpdateNotes={onUpdateNotes}
                  onDelete={onDelete}
                  onGetName={onGetName}
                  onChangeUnit={onChangeUnit}
                  onChangePackageSize={onChangePackageSize}
                />
              ))}
          </div>
        );
      })}
    </div>
  );
};

export default ShoppingListItems;
