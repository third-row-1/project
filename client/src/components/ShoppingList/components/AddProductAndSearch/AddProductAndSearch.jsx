import { Search } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getAllProducts } from "../../../../services/productsService";
import AddProductPopup from "./AddProductPopup/AddProductPopup";
import AddProductToDB from "./AddProductToDB/AddProductToDB";

const AddProductAndSearch = ({
  onAddProduct,
  onExistingProduct
}) => {
  const { token } = useAuth();

  const [productsDatabase, setProductsDatabase] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showAddProductPopup, setShowAddProductPopup] = useState(false);
  // שליפת מאגר המוצרים מהשרת
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAllProducts(token);

        // תמיכה בתשובה שהיא מערך או אובייקט שמכיל products
        const products = Array.isArray(response)
          ? response
          : response.products || response.data?.products || [];

        setProductsDatabase(products);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("לא ניתן לטעון את מאגר המוצרים");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchProducts();
    }
  }, [token]);

  // חיפוש במאגר המוצרים
  const filteredProducts = productsDatabase.filter((product) => {
    const search = searchText.trim();

    if (!search) return false;

    const productName = product.productName || product.Name || "";

    const aliases = product.aliases || [];

    return (
      productName.includes(search) ||
      aliases.some((alias) => alias.includes(search))
    );
  });

  const handleConfirm = async (draftItem) => {
    await onAddProduct(selectedProduct, draftItem);

    setSelectedProduct(null);
  };

  return (
    <div className="search-container">
      <Search className="shopping-list-search-icon" size={21} aria-hidden="true" />
      <input
        aria-label="חיפוש מוצר להוספה"
        className="notebook-input"
        type="text"
        placeholder="הוספת מוצר..."
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
      />

      {loading && <p>טוען מוצרים...</p>}

      {error && <p>{error}</p>}
      {searchText.trim() !== "" && (
        <div className="search-results">
          {filteredProducts.map((product) => (
            <button
              key={product._id || product.idProduct || product.id}
              className="search-result"
              onClick={() => {
                setSearchText("");

                if (!onExistingProduct(product)) {
                  setSelectedProduct(product);
                }
              }}
            >
              <span>{product.productName || product.Name}</span>

              <small>{product.category}</small>
            </button>
          ))}
          <button
            className="add-new-product-button"
            onClick={() => setShowAddProductPopup(true)}
          >
            + הוספת מוצר חדש למערכת
          </button>
        </div>
      )}

      {searchText.trim() !== "" &&
        !loading &&
        filteredProducts.length === 0 && <p>לא נמצאו מוצרים</p>}
      {selectedProduct && (
        <AddProductPopup
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onConfirm={handleConfirm}
        />
      )}
      {showAddProductPopup && (
        <AddProductToDB onClose={() => setShowAddProductPopup(false)} />
      )}
    </div>
  );
};

export default AddProductAndSearch;
