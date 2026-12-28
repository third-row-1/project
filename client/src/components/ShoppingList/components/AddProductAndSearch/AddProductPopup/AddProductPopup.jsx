import categoryIllustration from "../../categoryIllustration";
import { useRef, useState } from "react";
import Item from "../../Item/Item";
import NotebookDialog from "../../../../NotebookDialog/NotebookDialog";
import closeNotebookDialog from "../../../../NotebookDialog/closeNotebookDialog";

function AddProductPopup({ product, onClose, onConfirm, returnFocusRef }) {
    const dialogRef = useRef(null);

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
            closeNotebookDialog(dialogRef.current);

        } catch (error) {
            console.error("Failed to add product:", error);
            setAddError("לא ניתן להוסיף את המוצר לרשימה");

        } finally {
            setIsAdding(false);
        }
    };

    const item = {
        productName: product.productName || product.Name,
        productId: product,
        ...draftItem
    };

    return (
        <NotebookDialog
            openOnMount
            dialogRef={dialogRef}
            returnFocusRef={returnFocusRef}
            title={product.productName || product.Name || "הוספת מוצר"}
            illustration={categoryIllustration(product.category)}
            busy={isAdding}
            error={addError}
            confirmLabel="הוספה לרשימה"
            pendingLabel="מוסיף מוצר…"
            confirmDisabled={!draftItem.unit || !onConfirm}
            onSubmit={handleAdd}
            onClose={onClose}
        >
            <Item
                mode="add"
                showProductName={false}
                item={item}
                onIncrease={() => changeQuantity(1)}
                onDecrease={() => changeQuantity(-1)}
                onChangeUnit={(_, selectedUnit) => changeUnit(selectedUnit)}
                onChangePackageSize={(_, selectedPackageSize) =>
                    changePackageSize(selectedPackageSize)
                }
                onUpdateNotes={(_, newNotes) => changeNotes(newNotes)}
            />
        </NotebookDialog>
    );
}

export default AddProductPopup;
