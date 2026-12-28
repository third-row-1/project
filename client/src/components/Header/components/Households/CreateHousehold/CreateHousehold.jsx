import { useState } from "react";
import NotebookDialog from "../../../../NotebookDialog/NotebookDialog";
import { createHousehold } from "../../../../../services/householdService";
import { useAuth } from "../../../../../context/AuthContext";
import ReceiptUpload from "./ReceiptUpload/ReceiptUpload";
import { analyzeReceipts } from "../../../../../services/receiptService";

const CreateHousehold = ({ onClose, onCreated }) => {

    const { token } = useAuth();

    const [householdName, setHouseholdName] = useState("");
    const [receipts, setReceipts] = useState([]);
    const [createdHousehold, setCreatedHousehold] = useState(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [formError, setFormError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = () => {

        if (isLoading) return;

        setFormError("");

        if (!householdName.trim()) {
            setFormError("יש להזין שם משק בית");
            return;
        }

        if (receipts.length === 0) {
            setIsConfirmOpen(true);
            return;
        }

        submitHousehold();
    };

    const submitHousehold = async () => {

        setIsConfirmOpen(false);
        setIsLoading(true);
        
        let household = createdHousehold;

        try {
            if (!household) {
                household = await createHousehold(
                    { name: householdName.trim() },
                    token
                );
                setCreatedHousehold(household);
            }

            if (receipts.length > 0) {
                await analyzeReceipts(household._id, receipts, token);
            }

            onCreated(household);

        } catch (error) {
            console.error("Error creating household:", error);
            setFormError(household
                ? "משק הבית נוצר, אך ניתוח הקבלות נכשל. אפשר לנסות שוב. לאחר הסגירה לא ניתן יהיה להעלות קבלות."
                : "יצירת משק הבית נכשלה");

        } finally {
            setIsLoading(false);
        }
    };

    const handleClose = () => {
        if (createdHousehold) {
            onCreated(createdHousehold);
        } else {
            onClose();
        }
    };

    return (
        <><NotebookDialog
            openOnMount
            title="יצירת משק בית חדש"
            illustration="house"
            busy={isLoading}
            error={formError}
                        confirmLabel={createdHousehold ? "ניסיון נוסף" : "הוסף"}
            pendingLabel={receipts.length > 0 ? "מנתח קבלות, זה עשוי לקחת כמה דקות…" : "יוצר משק בית…"}
            cancelLabel={createdHousehold ? "סגירה" : "ביטול"}
            onSubmit={handleSubmit}
            onClose={handleClose}
        >
            <label htmlFor="householdName">שם משק הבית</label>
            <input
                className="notebook-input"
                id="householdName"
                type="text"
                value={householdName}
                onChange={(event) => setHouseholdName(event.target.value)}
                placeholder="למשל: בית דנה"
                disabled={Boolean(createdHousehold)}
            />
            <ReceiptUpload
                files={receipts}
                onChange={setReceipts}
                disabled={isLoading}
            />
        </NotebookDialog>
            {isConfirmOpen && (
                <NotebookDialog
                    openOnMount
                    title="יצירה ללא קבלות"
                    confirmLabel="יצירה"
                    cancelLabel="חזרה להעלאת קבלות"
                    onSubmit={submitHousehold}
                    onClose={() => setIsConfirmOpen(false)}
                >
                    <p>לאחר יצירת משק הבית לא תוכל יותר להעלות קבלות, האם אתה בטוח?</p>
                </NotebookDialog>
            )}
        </>
    );
};

export default CreateHousehold;