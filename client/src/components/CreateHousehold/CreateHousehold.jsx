import "./CreateHousehold.css";

const CreateHousehold = ({ onClose }) => {
    return (
        <div className="household-modal-overlay">
            <div className="household-modal">

                <h2>יצירת משק בית חדש</h2>

                <button type="button" onClick={onClose}>
                    סגירה
                </button>

            </div>
        </div>
    );
};

export default CreateHousehold;