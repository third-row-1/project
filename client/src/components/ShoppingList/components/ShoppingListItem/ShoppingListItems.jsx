import React from 'react'
import Item from '../Item/Item';

const ShoppingListItems = ({  items, onIncrease, onDecrease,onMarkAsInCart,  onApprove,
    onReturnToSuggestion,permissions,onUpdateNotes ,onDelete}) => {
    return (
        <div className="shopping-list-items">
            {items.map(item => (
                <Item
                key={item.productId}
                item={item}
                permissions={permissions}
                onIncrease={onIncrease}
                onDecrease={onDecrease}
                onMarkAsInCart={onMarkAsInCart}
                onApprove={onApprove}
                onReturnToSuggestion={onReturnToSuggestion}
                onUpdateNotes={onUpdateNotes}
                onDelete={onDelete}
                />
            ))}
        </div>
    );
};

export default ShoppingListItems