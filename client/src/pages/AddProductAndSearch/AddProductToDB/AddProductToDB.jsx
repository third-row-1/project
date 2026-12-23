import React, { useState, useEffect } from 'react';

const AddProductToDB = () => {
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('');
  const [unitType, setUnitType] = useState('');

  // מערכים לנתונים שיגיעו מה-DB
  const [categories, setCategories] = useState([]);
  const [unitTypes, setUnitTypes] = useState([]);

  useEffect(() => {
    // כאן תבצעי את הקריאה ל-DB להבאת הקטגוריות ויחידות המידה
    // לדוגמה:
    // fetch('/api/categories').then(res => res.json()).then(data => setCategories(data));
    // fetch('/api/units').then(res => res.json()).then(data => setUnitTypes(data));

    // נתונים לדוגמה עד שתחברי ל-DB:
    setCategories(['מוצרי חלב', 'ירקות ופירות', 'מאפים', 'משקאות']);
    setUnitTypes(['ק"ג', 'גרם', 'ליטר', 'יחידה', 'חבילה']);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    const newProduct = {
      name: productName,
      category: category,
      unitType: unitType,
    };

    console.log('המוצר שיישלח ל-DB:', newProduct);

    // כאן תבצעי את השליחה (POST) ל-DB
  };

  return (
    <div dir="rtl">
      <h2>יצירת מוצר</h2>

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
          <input
            list="categories-list"
            placeholder="קטגוריה מתוך המבחר - שורת חיפוש"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />
          <datalist id="categories-list">
            {categories.map((cat, index) => (
              <option key={index} value={cat} />
            ))}
          </datalist>
        </div>

        <br />

        <div>
          <input
            list="units-list"
            placeholder="סוג יחידת מידה - שורת חיפוש"
            value={unitType}
            onChange={(e) => setUnitType(e.target.value)}
            required
          />
          <datalist id="units-list">
            {unitTypes.map((unit, index) => (
              <option key={index} value={unit} />
            ))}
          </datalist>
        </div>

        <br />

        <div>
          <button type="submit">יצירת המוצר</button>
        </div>
      </form>
    </div>
  );
};

export default AddProductToDB;
