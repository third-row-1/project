import React from 'react';
import Item from '../Item/Item';

const ShoppingListItems = ({
    items,
    onIncrease,
    onDecrease,
    onMarkAsInCart,
    onApprove,
    onReturnToSuggestion,
    permissions,
    onUpdateNotes,
    onDelete,
    onGetName,
    onChangeUnit,
    changePackageSize
}) => {
    if (!items || items.length === 0) {
        return (
            <div className="empty-shopping-list">
                רשימת הקניות ריקה כרגע 🛒
                <p>אפשר להוסיף מוצרים באמצעות החיפוש למעלה.</p>
            </div>
        );
    }

    return (
        <div className="shopping-list-items">
            {items.map(item => (
                <Item
                    key={item._id}
                    item={item}
                    permissions={permissions}
                    onIncrease={onIncrease}
                    onDecrease={onDecrease}
                    onMarkAsInCart={onMarkAsInCart}
                    onApprove={onApprove}
                    onReturnToSuggestion={onReturnToSuggestion}
                    onUpdateNotes={onUpdateNotes}
                    onDelete={onDelete}
                    onGetName={onGetName}
                    onChangeUnit={onChangeUnit}
                    changePackageSize={changePackageSize}
                />
            ))}
        </div>
    );
};

export default ShoppingListItems;