import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/products";

function App() {
  const [showForm, setShowForm] = useState(false);
  const [products, setProducts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const [productName, setProductName] = useState("");
  const [brand, setBrand] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [warrantyPeriod, setWarrantyPeriod] = useState("");

  // Convert MongoDB dates into YYYY-MM-DD format
  const formatDate = (date) => {
    return new Date(date).toISOString().split("T")[0];
  };

  // Load products from MongoDB
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        setProducts(
          data.map((product) => ({
            ...product,
            purchaseDate: formatDate(product.purchaseDate),
            expiryDate: formatDate(product.expiryDate)
          }))
        );
      } catch (error) {
        console.error("Error loading products:", error);
        alert("Unable to load products. Please check the backend.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Calculate warranty expiry date
  // Handles leap-year dates correctly
  const calculateExpiryDate = (date, years) => {
    const [year, month, day] = date.split("-").map(Number);

    const expiryYear = year + Number(years);

    const lastDayOfMonth = new Date(
      expiryYear,
      month,
      0
    ).getDate();

    const expiryDay = Math.min(day, lastDayOfMonth);

    const expiryMonth = String(month).padStart(2, "0");
    const formattedDay = String(expiryDay).padStart(2, "0");

    return `${expiryYear}-${expiryMonth}-${formattedDay}`;
  };

  // Check warranty status
  const getWarrantyStatus = (expiryDate) => {
    const [year, month, day] = expiryDate.split("-").map(Number);

    const today = new Date();

    const todayDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    const expiry = new Date(year, month - 1, day);

    const daysLeft = Math.round(
      (expiry - todayDate) / (1000 * 60 * 60 * 24)
    );

    if (daysLeft < 0) {
      return "Expired";
    } else if (daysLeft <= 30) {
      return "Expiring Soon";
    } else {
      return "Active";
    }
  };

  // Reset form
  const resetForm = () => {
    setProductName("");
    setBrand("");
    setPurchaseDate("");
    setWarrantyPeriod("");
    setEditingId(null);
    setShowForm(false);
  };

  // Add or update product in MongoDB
  const handleSaveProduct = async () => {
    if (
      !productName.trim() ||
      !brand.trim() ||
      !purchaseDate ||
      !warrantyPeriod
    ) {
      alert("Please fill all fields");
      return;
    }

    if (
      !Number.isFinite(Number(warrantyPeriod)) ||
      Number(warrantyPeriod) <= 0
    ) {
      alert("Warranty period must be greater than zero");
      return;
    }

    const expiryDate = calculateExpiryDate(
      purchaseDate,
      warrantyPeriod
    );

    const productData = {
      productName: productName.trim(),
      brand: brand.trim(),
      purchaseDate,
      warrantyPeriod: Number(warrantyPeriod),
      expiryDate
    };

    try {
      let response;

      if (editingId !== null) {
        response = await fetch(`${API_URL}/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(productData)
        });
      } else {
        response = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(productData)
        });
      }

      const savedProduct = await response.json();

      if (!response.ok) {
        throw new Error(savedProduct.message || "Unable to save product");
      }

      const formattedProduct = {
        ...savedProduct,
        purchaseDate: formatDate(savedProduct.purchaseDate),
        expiryDate: formatDate(savedProduct.expiryDate)
      };

      if (editingId !== null) {
        setProducts((previousProducts) =>
          previousProducts.map((product) =>
            product._id === editingId
              ? formattedProduct
              : product
          )
        );

        alert("Product updated successfully!");
      } else {
        setProducts((previousProducts) => [
          formattedProduct,
          ...previousProducts
        ]);

        alert("Product added successfully!");
      }

      resetForm();
    } catch (error) {
      console.error("Save error:", error);
      alert(error.message);
    }
  };

  // Edit product
  const handleEditProduct = (product) => {
    setProductName(product.productName);
    setBrand(product.brand);
    setPurchaseDate(product.purchaseDate);
    setWarrantyPeriod(product.warrantyPeriod);
    setEditingId(product._id);
    setShowForm(true);
  };

  // Delete product from MongoDB
  const handleDeleteProduct = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete product");
      }

      setProducts((previousProducts) =>
        previousProducts.filter((product) => product._id !== id)
      );

      if (editingId === id) {
        resetForm();
      }

      alert("Product deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);
      alert(error.message);
    }
  };

  // Search products by name or brand
  const filteredProducts = products.filter((product) => {
    const search = searchTerm.toLowerCase();

    return (
      product.productName.toLowerCase().includes(search) ||
      product.brand.toLowerCase().includes(search)
    );
  });

  // Dashboard calculations
  const activeCount = products.filter(
    (product) => getWarrantyStatus(product.expiryDate) === "Active"
  ).length;

  const expiringSoonCount = products.filter(
    (product) => getWarrantyStatus(product.expiryDate) === "Expiring Soon"
  ).length;

  const expiredCount = products.filter(
    (product) => getWarrantyStatus(product.expiryDate) === "Expired"
  ).length;

  return (
    <div className="app">
      <h1>WarrantyWise</h1>
      <p>Manage your product warranties in one place.</p>

      <h2>Dashboard Overview</h2>

      <div className="cards">
        <div className="card">
          <h3>Total Products</h3>
          <h2>{products.length}</h2>
        </div>

        <div className="card">
          <h3>Active Warranties</h3>
          <h2>{activeCount}</h2>
        </div>

        <div className="card">
          <h3>Expiring Soon</h3>
          <h2>{expiringSoonCount}</h2>
        </div>

        <div className="card">
          <h3>Expired Warranties</h3>
          <h2>{expiredCount}</h2>
        </div>
      </div>

      <h2>My Products</h2>

      <input
        type="text"
        placeholder="Search by product name or brand..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <br />
      <br />

      <button
        type="button"
        onClick={() => {
          if (showForm) {
            resetForm();
          } else {
            setEditingId(null);
            setProductName("");
            setBrand("");
            setPurchaseDate("");
            setWarrantyPeriod("");
            setShowForm(true);
          }
        }}
      >
        {showForm ? "Cancel" : "Add Product"}
      </button>

      {showForm && (
        <div className="card">
          <h2>
            {editingId !== null ? "Edit Product" : "Add New Product"}
          </h2>

          <input
            type="text"
            placeholder="Product Name"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
          />

          <br />
          <br />

          <input
            type="text"
            placeholder="Brand"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
          />

          <br />
          <br />

          <input
            type="date"
            value={purchaseDate}
            onChange={(e) => setPurchaseDate(e.target.value)}
          />

          <br />
          <br />

          <input
            type="number"
            min="1"
            placeholder="Warranty Period (Years)"
            value={warrantyPeriod}
            onChange={(e) => setWarrantyPeriod(e.target.value)}
          />

          <br />
          <br />

          <button type="button" onClick={handleSaveProduct}>
            {editingId !== null ? "Update Product" : "Save Product"}
          </button>

          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        </div>
      )}

      <div className="product-list">
        {loading ? (
          <p>Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <p>
            {products.length === 0
              ? "No products added yet."
              : "No matching products found."}
          </p>
        ) : (
          filteredProducts.map((product) => {
            const status = getWarrantyStatus(product.expiryDate);

            return (
              <div className="card" key={product._id}>
                <h3>{product.productName}</h3>

                <p>Brand: {product.brand}</p>
                <p>Purchase Date: {product.purchaseDate}</p>
                <p>Warranty: {product.warrantyPeriod} years</p>
                <p>Expiry Date: {product.expiryDate}</p>

                <p>
                  Status:{" "}
                  <span
                    className={`status-badge ${status
                      .toLowerCase()
                      .replace(" ", "-")}`}
                  >
                    {status}
                  </span>
                </p>

                <button
                  type="button"
                  onClick={() => handleEditProduct(product)}
                >
                  Edit Product
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteProduct(product._id)}
                >
                  Delete Product
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default App;