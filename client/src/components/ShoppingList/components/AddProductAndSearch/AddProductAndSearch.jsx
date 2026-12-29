import { Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getAllProducts } from "../../../../services/productsService";
import useDisclosure from "../../../../hooks/useDisclosure";
import NotebookLoader from "../../../Notebook/NotebookLoader";
import NotebookFeedback from "../../../Notebook/NotebookFeedback";
import AddProductPopup from "./AddProductPopup/AddProductPopup";
import AddProductToDB from "./AddProductToDB/AddProductToDB";

const AddProductAndSearch = ({
  onAddProduct,
  onExistingProduct
}) => {
  const { token } = useAuth();

  const {
      isOpen: resultsOpen,
      containerRef: searchContainerRef,
      triggerRef: searchInputRef,
      panelId: resultsId,
      onBlur,
      onKeyDown,
      close: closeResults,
      open: openResults,
  } = useDisclosure();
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

  const query = searchText.trim();
  // חיפוש במאגר המוצרים
  const filteredProducts = productsDatabase.filter((product) => {
    if (!query) return false;

    const productName = product.productName || product.Name || "";

    const aliases = product.aliases || [];

    return (
      productName.includes(query) ||
      aliases.some((alias) => alias.includes(query))
    );
  });

  const showResults = resultsOpen && Boolean(query);
  const noResults = showResults && !loading && !error && filteredProducts.length === 0;
  const resultStatus = noResults ? "לא נמצאו מוצרים"
    : showResults && filteredProducts.length ? `נמצאו ${filteredProducts.length} מוצרים` : "";

  return (
    <div className="search-container" ref={searchContainerRef} onBlur={onBlur}
      onKeyDown={onKeyDown}>
      <Search className="shopping-list-search-icon" size={21} aria-hidden="true" />
      <input
        aria-label="חיפוש מוצר להוספה"
        className="notebook-input"
        ref={searchInputRef}
        aria-controls={resultsId}
        type="text"
        placeholder="הוספת מוצר..."
        value={searchText}
        onFocus={openResults}
        onChange={(event) => {
          setSearchText(event.target.value);
          openResults();
        }}
      />

      <NotebookFeedback className="visually-hidden">{resultStatus}</NotebookFeedback>
      <NotebookFeedback error>{error}</NotebookFeedback>
      <div className="search-results" id={resultsId} role="group" aria-label="תוצאות חיפוש מוצרים" hidden={!showResults}>
        {showResults && <>
          {filteredProducts.map((product) => (
            <button
              key={product._id || product.idProduct || product.id}
              type="button"
              className="search-result"
              onClick={() => {
                setSearchText("");
                closeResults();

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
            className="notebook-primary add-new-product-button"
            type="button"
            onClick={() => setShowAddProductPopup(true)}
          >
            <Plus size={19} aria-hidden="true" />
            הוספת מוצר חדש למערכת
          </button>
        </>}
      </div>
      {showResults && loading && <NotebookLoader compact label="טוען מוצרים…" />}
      {noResults && <p>{resultStatus}</p>}
      {selectedProduct && (
        <AddProductPopup
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          returnFocusRef={searchInputRef}
          onConfirm={(draftItem) => onAddProduct(selectedProduct, draftItem)}
        />
      )}
      {showAddProductPopup && (
        <AddProductToDB returnFocusRef={searchInputRef} onClose={() => setShowAddProductPopup(false)} />
      )}
    </div>
  );
};

export default AddProductAndSearch;
