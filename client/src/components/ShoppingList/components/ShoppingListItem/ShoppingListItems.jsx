// import React from 'react';
// import Item from '../Item/Item';

// const ShoppingListItems = ({
//     items,
//     onIncrease,
//     onDecrease,
//     onMarkAsInCart,
//     onApprove,
//     onReturnToSuggestion,
//     permissions,
//     getItemPermissions,
//     onUpdateNotes,
//     onDelete,
//     onGetName,
//     onChangeUnit,
//     onChangePackageSize
// }) => {
//     if (!items || items.length === 0) {
//         return (
//             <div className="empty-shopping-list">
//                 רשימת הקניות ריקה כרגע 🛒
//                 <p>אפשר להוסיף מוצרים באמצעות החיפוש למעלה.</p>
//             </div>
//         );
//     }

//     return (
//         <div className="shopping-list-items">
//             {items.map(item => (
//                 <Item
//                     key={item._id}
//                     item={item}
//                     permissions={getItemPermissions(item)}
//                     getItemPermissions={getItemPermissions}
//                     onIncrease={onIncrease}
//                     onDecrease={onDecrease}
//                     onMarkAsInCart={onMarkAsInCart}
//                     onApprove={onApprove}
//                     onReturnToSuggestion={onReturnToSuggestion}
//                     onUpdateNotes={onUpdateNotes}
//                     onDelete={onDelete}
//                     onGetName={onGetName}
//                     onChangeUnit={onChangeUnit}
//                     onChangePackageSize={onChangePackageSize}
//                 />
//             ))}
//         </div>
//     );
// };

// export default ShoppingListItems;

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
    getItemPermissions,
    onUpdateNotes,
    onDelete,
    onGetName,
    onChangeUnit,
    onChangePackageSize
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
        const category = item.productId?.category || 'ללא קטגוריה';

        if (!groups[category]) {
            groups[category] = [];
        }

        groups[category].push(item);

        return groups;
    }, {});

    // מיון הקטגוריות לפי סדר אלפביתי
    const sortedCategories = Object.keys(groupedItems).sort((a, b) =>
        a.localeCompare(b, 'he')
    );

    return (
        <div className="shopping-list-items">

            {sortedCategories.map(category => (
                <div key={category} className="shopping-list-category">

                    <h3 className="shopping-list-category-title">
                        {category}
                    </h3>

                    {groupedItems[category].map(item => (
                        <Item
                            key={item._id}
                            item={item}
                            permissions={getItemPermissions(item)}
                            getItemPermissions={getItemPermissions}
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
            ))}

        </div>
    );
};

export default ShoppingListItems;
