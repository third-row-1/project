
import { useState, useEffect, useRef } from "react";
import NotebookDialog from "../../../../NotebookDialog/NotebookDialog";
import closeNotebookDialog from "../../../../NotebookDialog/closeNotebookDialog";
import NotebookField from "../../../../Notebook/NotebookField";
import {
  getProductCategories,
  getProductUnits,
} from "../../../../../services/productsService";
import { useAuth } from "../../../../../context/AuthContext";
import { createProduct } from "../../../../../services/productsService";

const AddProductToDB = ({ onClose, returnFocusRef }) => {
  const dialogRef = useRef(null);
  const { token } = useAuth();

  const [productName, setProductName] = useState("");

  // הנתונים שמגיעים מהשרת
  const [categories, setCategories] = useState([]);
  const [unitTypes, setUnitTypes] = useState([]);

  // הערכים שהמשתמשת בוחרת
  const [category, setCategory] = useState("");
  const [unitType, setUnitType] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    async function fetchOptions() {
      try {
        const [categoriesData, unitsData] = await Promise.all([
          getProductCategories(token),
          getProductUnits(token),
        ]);

        setCategories(categoriesData);
        setUnitTypes(unitsData);
      } catch (error) {
        console.error("Failed to fetch product options:", error);
        setError("לא ניתן לטעון קטגוריות ויחידות מידה");
      }
    }

    if (token) {
      fetchOptions();
    }
  }, [token]);

  const handleSubmit = async () => {
    if (isSaving) return;
    if (!productName.trim()) {
      setError("יש להזין שם מוצר");
      return;
    }
  
    setIsSaving(true);
    setError("");
  
    const newProduct = {
      productName: productName.trim(),
      category,
      aliases: [],
      unit: [
        {
          name: unitType,
          value: 1,
        },
      ],
      packageSizes: [],
    };
  
    try {
      await createProduct(newProduct, token);
  
      closeNotebookDialog(dialogRef.current);
  
    } catch (error) {
      console.error("Failed to create product:", error);
    
      if (error.status === 409) {
        setError("המוצר כבר קיים במערכת");
      } else {
        setError(error.message || "אירעה שגיאה ביצירת המוצר");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <NotebookDialog openOnMount dialogRef={dialogRef} returnFocusRef={returnFocusRef} title="יצירת מוצר חדש" illustration="bag"
      onClose={onClose} onSubmit={handleSubmit} busy={isSaving} error={error}
      confirmLabel="יצירת המוצר" pendingLabel="שומרת…">
      <NotebookField label="שם מוצר" value={productName}
        onChange={(event) => setProductName(event.target.value)} required />
      <label className="notebook-field">
        קטגוריה
        <select className="notebook-input" value={category}
          onChange={(event) => setCategory(event.target.value)} required>
          <option value="" disabled>בחירת קטגוריה</option>
          {categories.map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>
      <label className="notebook-field">
        יחידת מידה
        <select className="notebook-input" value={unitType}
          onChange={(event) => setUnitType(event.target.value)} required>
          <option value="" disabled>בחירת יחידת מידה</option>
          {unitTypes.map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>
    </NotebookDialog>
  );
};

export default AddProductToDB;
