import "./AddProductPopup.css";

function AddProductPopup({ product, onClose }) {

    const [draftItem, setDraftItem] = useState({
        quantity: 1,
        unit: product.unit?.[0] ?? null,
        notes: ""
    });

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
    
    return (
        <div className="add-product-overlay">
            <div className="add-product-popup">

                <button type="button" onClick={onClose}>
                    סגירה
                </button>

                <h2>{product.productName}</h2>

            </div>
        </div>
    );
}

export default AddProductPopup;