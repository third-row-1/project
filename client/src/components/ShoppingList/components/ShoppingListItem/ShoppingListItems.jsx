import React from 'react'
import Item from '../Item/Item';

const ShoppingListItems = ({  items, onIncrease, onDecrease,onMarkAsInCart,  onApprove,
    onReturnToSuggestion,permissions,onUpdateNotes ,onDelete,onGetName,  onChangeUnit}) => {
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
                // onChangeUnit={  onChangeUnit}
                />
            ))}
        </div>
    );
};

export default ShoppingListItems