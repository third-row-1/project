import { useState } from "react";
import "./CreateHousehold.css";
import { createHousehold } from "../../../../../services/householdService";
import { useAuth } from "../../../../../context/AuthContext";

const CreateHousehold = ({ onClose, onCreated }) => {

    const { token } = useAuth();

    const [householdName, setHouseholdName] = useState("");
    const [householdNameError, setHouseholdNameError] = useState("");
    const [formError, setFormError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isLoading) return;

        setFormError("");

        if (!householdName.trim()) {
            setHouseholdNameError("יש להזין שם משק בית");
            return;
        }

        setHouseholdNameError("");
        setIsLoading(true);

        try {
            const household = await createHousehold(
                { name: householdName.trim() },
                token
            );

            onCreated(household);

        } catch (error) {
            console.error("Error creating household:", error);
            setFormError("יצירת משק הבית נכשלה");

        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="household-modal-overlay">
            <div className="household-modal">

                <h2>יצירת משק בית חדש</h2>

                <form onSubmit={handleSubmit}>

                    <label htmlFor="householdName">
                        שם משק הבית
                    </label>

                    <input
                        id="householdName"
                        type="text"
                        value={householdName}
                        onChange={(e) => setHouseholdName(e.target.value)}
                        placeholder="הכנס שם משק בית"
                        disabled={isLoading}
                    />

                    {householdNameError && (
                        <p className="error">{householdNameError}</p>
                    )}

                    {formError && (
                        <p className="error">{formError}</p>
                    )}

                    <div className="household-modal-actions">

                        <button
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? "יוצר משק בית..." : "יצירה"}
                        </button>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                        >
                            ביטול
                        </button>

                    </div>

                </form>

            </div>
        </div>
    );
};

export default CreateHousehold;