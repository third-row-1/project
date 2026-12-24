import { useState } from "react";
import NotebookDialog from "../../../../NotebookDialog/NotebookDialog";
import { createHousehold } from "../../../../../services/householdService";
import { useAuth } from "../../../../../context/AuthContext";

const CreateHousehold = ({ onClose, onCreated }) => {

    const { token } = useAuth();

    const [householdName, setHouseholdName] = useState("");
    const [formError, setFormError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {

        if (isLoading) return;

        setFormError("");

        if (!householdName.trim()) {
            setFormError("יש להזין שם משק בית");
            return;
        }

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
        <NotebookDialog
            openOnMount
            title="יצירת משק בית חדש"
            illustration="house"
            busy={isLoading}
            error={formError}
            confirmLabel="יצירה"
            pendingLabel="יוצר משק בית…"
            onSubmit={handleSubmit}
            onClose={onClose}
        >
            <label htmlFor="householdName">שם משק הבית</label>
            <input
                className="notebook-input"
                id="householdName"
                type="text"
                value={householdName}
                onChange={(event) => setHouseholdName(event.target.value)}
                placeholder="למשל: בית דנה"
            />
        </NotebookDialog>
    );
};

export default CreateHousehold;