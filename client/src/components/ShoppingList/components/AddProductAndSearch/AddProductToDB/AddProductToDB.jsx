
import React, { useState, useEffect } from "react";
import "./AddProductToDB.css";
import {
  getProductCategories,
  getProductUnits,
} from "../../../../../services/productsService";
import { useAuth } from "../../../../../context/AuthContext";
import { createProduct } from "../../../../../services/productsService";

const AddProductToDB = ({ onClose }) => {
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
      }
    }

    if (token) {
      fetchOptions();
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
  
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
      const response = await createProduct(newProduct, token);
  
      console.log("המוצר נשמר בהצלחה:", response);
  
      onClose();
  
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
    <div className="add-product-overlay">
      <div className="add-product-popup">
        <button type="button" onClick={onClose}>
          סגירה
        </button>

        <h2>יצירת מוצר חדש</h2>

        <form onSubmit={handleSubmit}>
          <div>
            <input
              type="text"
              placeholder="הכנס שם מוצר"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              required
            />
          </div>

          <br />

          <div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              <option value="" disabled>
                בחרי קטגוריה
              </option>

              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <br />

          <div>
            <select
              value={unitType}
              onChange={(e) => setUnitType(e.target.value)}
              required
            >
              <option value="" disabled>
                בחרי יחידת מידה
              </option>

              {unitTypes.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>

          <br />

          <div className="submit-container">
  <button type="submit" disabled={isSaving}>
    {isSaving ? "שומרת..." : "יצירת המוצר"}
  </button>

  {error && (
    <span className="error-message">
      {error}
    </span>
  )}
</div>
        </form>
      </div>
    </div>
  );
};

export default AddProductToDB;
