import { Apple, CupSoda, Package, ShoppingBasket, Wheat } from "lucide-react";
import React from "react";
import Item from "../Item/Item";
import { getItemStatus, statusOrder } from "../itemStatus";

function categoryIcon(category) {
  if (/ירק|פירות|פרי/.test(category)) return Apple;
  if (/משקאות|שתייה|שתיה/.test(category)) return CupSoda;
  if (/מזווה|בסיס|דגנים|אפייה/.test(category)) return Wheat;
  if (/חלב|ביצים/.test(category)) return Package;
  return ShoppingBasket;
}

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
}) => {
  if (!items || items.length === 0) {
    return (
      <div className="empty-shopping-list">
        רשימת הקניות ריקה כרגע 🛒
        <p>אפשר להוסיף מוצרים באמצעות החיפוש למעלה.</p>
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
        const Icon = categoryIcon(category);
        return (
          <div key={category} className="shopping-list-category">
            <h2 className="shopping-list-category-title"><span><Icon size={20} aria-hidden="true" />{category}</span></h2>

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
