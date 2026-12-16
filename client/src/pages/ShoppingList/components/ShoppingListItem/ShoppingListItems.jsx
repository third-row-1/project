import React from 'react'
import Item from '../Item/Item';

const ShoppingListItems = ({  items, onIncrease, onDecrease,onMarkAsInCart,  onApprove,
    onReturnToSuggestion,isAdmin }) => {
    return (
        <div className="shopping-list-items">
            {items.map(item => (
                <Item
                key={item.productId}
                item={item}
                isAdmin={isAdmin}
                onIncrease={onIncrease}
                onDecrease={onDecrease}
                onMarkAsInCart={onMarkAsInCart}
                onApprove={onApprove}
                onReturnToSuggestion={onReturnToSuggestion}
                />
            ))}
        </div>
    );
};

export default ShoppingListItems