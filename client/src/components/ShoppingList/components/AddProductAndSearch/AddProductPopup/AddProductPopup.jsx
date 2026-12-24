import { useState } from "react";
import Item from "../../Item/Item";
import "./AddProductPopup.css";

function AddProductPopup({ product, onClose, onConfirm }) {

    const [draftItem, setDraftItem] = useState({
        quantity: 1,
        unit: product.unit?.[0] ?? null,
        packageSize: product.packageSizes?.[0] ?? null,
        notes: ""
    });

    const [isAdding, setIsAdding] = useState(false);
    const [addError, setAddError] = useState("");

    const changePackageSize = (selectedPackageSize) => {
        setDraftItem(prev => ({
            ...prev,
            packageSize: selectedPackageSize
        }));
    };
    const changeQuantity = (change) => {
        setDraftItem(prev => ({
            ...prev,
            quantity: Math.max(1, prev.quantity + change)
        }));
    };

    const changeUnit = (selectedUnit) => {
        setDraftItem(prev => ({
            ...prev,
            unit: selectedUnit
        }));
    };

    const changeNotes = (newNotes) => {
        setDraftItem(prev => ({
            ...prev,
            notes: newNotes
        }));
    };

    const handleAdd = async () => {
        if (isAdding || !draftItem.unit) return;

        try {
            setIsAdding(true);
            setAddError("");

            await onConfirm(draftItem);

        } catch (error) {
            console.error("Failed to add product:", error);
            setAddError("לא ניתן להוסיף את המוצר לרשימה");

        } finally {
            setIsAdding(false);
        }
    };

    const item = {
        productName: product.productName,
        productId: product,
        ...draftItem
    };

    return (
        <div className="add-product-overlay">
            <div className="add-product-popup">

                <button
                    type="button"
                    onClick={onClose}
                    disabled={isAdding}
                >
                    סגירה
                </button>

                <Item
    mode="add"
    item={item}
    onIncrease={() => changeQuantity(1)}
    onDecrease={() => changeQuantity(-1)}
    onChangeUnit={(_, selectedUnit) =>
        changeUnit(selectedUnit)
    }
    onChangePackageSize={(_, selectedPackageSize) =>
        changePackageSize(selectedPackageSize)
    }
    onUpdateNotes={(_, newNotes) =>
        changeNotes(newNotes)
    }
/>

                <button
                    type="button"
                    onClick={handleAdd}
                    disabled={isAdding || !draftItem.unit || !onConfirm}
                >
                    {isAdding ? "מוסיף מוצר..." : "הוספה לרשימה"}
                </button>

                {addError && <p role="alert">{addError}</p>}

            </div>
        </div>
    );
}

export default AddProductPopup;