
import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  writeBatch,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebase";
import "./App.css";

const menu = [
  "Overview",
  "Products",
  "Orders",
  "Dealers",
  "Service Requests",
];

// PRODUCTS PAGE
function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
const [selectedProduct, setSelectedProduct] = useState(null);
  useEffect(() => {
    async function fetchProducts() {
      try {
        const snapshot = await getDocs(collection(db, "products"));

        setProducts(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }))
        );
      } catch (err) {
        console.error("Products error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  if (loading) return <p>Loading products...</p>;

  if (error) {
    return (
      <section className="content-card">
        <p>Unable to load products: {error}</p>
      </section>
    );
  }

  return (
    <section className="products-section">
      <div className="products-heading">
        <div>
          <h2>Product Management</h2>
          <p>Manage your store inventory and pricing.</p>
        </div>
        <span className="product-count">
          {products.length} Products
        </span>
      </div>

      {products.length === 0 ? (
        <div className="content-card">
          <h3>No products found</h3>
          <p>Add products to Firebase to see them here.</p>
        </div>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <div className="product-card" key={product.id}>
              <div className="product-card-top">
                <span className="product-category">
                  {product.category || "Uncategorized"}
                </span>
                <span className="product-stock">
                  {Number(product.stock) > 0
                    ? "In Stock"
                    : "Out of Stock"}
                </span>
              </div>

              <div className="product-placeholder">💧</div>

              <h3>{product.name || "Unnamed Product"}</h3>
              <p className="product-id">ID: {product.id}</p>

              <div className="product-prices">
                <div>
                  <small>Selling Price</small>
                  <strong>
                    ₹{Number(product.price || 0).toLocaleString("en-IN")}
                  </strong>
                </div>

                <div>
                  <small>Wholesale</small>
                  <strong>
                    ₹
                    {Number(
                      product.wholesalePrice || 0
                    ).toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>

              <div className="product-card-bottom">
                <span>Stock: {product.stock ?? 0}</span>
                <button
  type="button"
  onClick={() => {
    console.log("BUTTON CLICKED", product);
    setSelectedProduct(product);
  }}
>
  View Details
</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {selectedProduct && (
  <div
    className="product-modal-overlay"
    onClick={() => setSelectedProduct(null)}
  >
    <div
      className="product-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="product-modal-header">
        <div>
          <h2>Product Details</h2>
          <p>Complete product information</p>
        </div>

        <button
          className="modal-close"
          onClick={() => setSelectedProduct(null)}
        >
          ×
        </button>
      </div>

      <div className="product-modal-body">
        <div className="product-modal-icon">💧</div>

        <h3>{selectedProduct.name || "Unnamed Product"}</h3>
        <p className="product-id">ID: {selectedProduct.id}</p>

        <div className="product-modal-info">
          <div>
            <span>Category</span>
            <strong>{selectedProduct.category || "Not provided"}</strong>
          </div>

          <div>
            <span>Selling Price</span>
            <strong>
              ₹{Number(selectedProduct.price || 0).toLocaleString("en-IN")}
            </strong>
          </div>

          <div>
            <span>Wholesale Price</span>
            <strong>
              ₹{Number(selectedProduct.wholesalePrice || 0).toLocaleString("en-IN")}
            </strong>
          </div>

          <div>
            <span>Available Stock</span>
            <strong>{selectedProduct.stock ?? 0}</strong>
          </div>

          <div>
            <span>Availability</span>
            <strong>
              {Number(selectedProduct.stock) > 0 ? "In Stock" : "Out of Stock"}
            </strong>
          </div>
        </div>

        <div className="product-modal-description">
          <h4>Description</h4>
          <p>{selectedProduct.description || "No description available."}</p>
        </div>
      </div>
    </div>
  </div>
)}
    </section>
  );
}

// ORDERS, DEALERS AND SERVICE REQUESTS

function DataManagementPage({ title, collectionName, fields }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    async function loadRecords() {
      try {
        const snapshot = await getDocs(collection(db, collectionName));
        setRecords(snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        })));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadRecords();
  }, [collectionName]);

  const formatValue = (value) => {
    if (value == null || value === "") return "Not provided";
    if (value?.toDate) return value.toDate().toLocaleDateString("en-IN");
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
  };

  const updateStatus = async (record, newStatus) => {
    try {
      setUpdatingId(record.id);
      await updateDoc(doc(db, collectionName, record.id), {
        status: newStatus
      });

      setRecords(previous => previous.map(item =>
        item.id === record.id
          ? { ...item, status: newStatus }
          : item
      ));
    } catch (err) {
      alert("Status update failed: " + err.message);
    } finally {
      setUpdatingId("");
    }
  };

  const statusOptions =
    collectionName === "dealers"
      ? ["Pending", "Approved", "Rejected"]
      : collectionName === "orders"
      ? ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"]
      : ["Pending", "Scheduled", "In Progress", "Completed", "Cancelled"];

  return (
    <section className="management-page">
      <div className="management-header">
        <div>
          <h2>{title}</h2>
          <p>Manage and monitor your store {title.toLowerCase()}.</p>
        </div>
        <span className="management-count">{records.length} Total</span>
      </div>

      {loading && <p>Loading {title.toLowerCase()}...</p>}
      {error && <p>Unable to load data: {error}</p>}

      {!loading && !error && records.length === 0 && (
        <div className="management-empty">
          <div className="empty-icon">📂</div>
          <h3>No {title.toLowerCase()} yet</h3>
          <p>New records will appear here when added to Firebase.</p>
        </div>
      )}

      {!loading && !error && records.length > 0 && (
        <div className="management-grid">
          {records.map(record => (
            <article className="management-card" key={record.id}>
              <div className="management-card-header">
                <span className="management-type">{title}</span>
                <span className="management-status">
                  {record.status || "Pending"}
                </span>
              </div>

              <h3>
                {record.name || record.customerName ||
                 record.fullName || record.businessName || record.id}
              </h3>

              <p className="management-id">ID: {record.id}</p>

              <div className="management-details">
                {fields.map(field => (
                  <div className="management-detail" key={field}>
                    <span>{field.replace(/([A-Z])/g, " $1")}</span>
                    <strong>{formatValue(record[field])}</strong>
                  </div>
                ))}
              </div>

              <label className="status-label">
                Update Status
              </label>
              <select
                className="status-select"
                value={record.status || "Pending"}
                disabled={updatingId === record.id}
                onChange={e => updateStatus(record, e.target.value)}
              >
                {statusOptions.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>

              <button
                type="button"
                className="management-view-button"
                onClick={() => alert(JSON.stringify(record, null, 2))}
              >
                View Details
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

// MAIN ADMIN APP
function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  // UPLOAD 50 PRODUCTS
  const uploadProducts = async () => {
    try {
      setUploading(true);

      const groups = [
        ["RO", "RO Water Purifier", 6999, "Purifiers"],
        ["UV", "UV Water Purifier", 5499, "Purifiers"],
        ["UF", "UF Water Purifier", 3999, "Purifiers"],
        ["DSP", "Water Dispenser", 2499, "Dispensers"],
        ["PMP", "Booster Pump", 1299, "Pumps"],
        ["FLT", "Sediment Filter", 299, "Filters"],
        ["CAR", "Carbon Filter", 399, "Filters"],
        ["MEM", "RO Membrane", 899, "Spares"],
        ["TAP", "Purifier Faucet", 249, "Spares"],
        ["UVL", "UV Lamp", 599, "Spares"],
      ];

      const batch = writeBatch(db);

      for (let i = 0; i < 50; i++) {
        const [prefix, name, base, category] =
          groups[i % 10];

        const n = Math.floor(i / 10) + 1;
        const price = base + (i % 4) * 100;

        const product = {
          name: `${name} ${n > 1 ? `Model ${n}` : "Model"}`,
          category,
          price,
          wholesalePrice: Math.round(price * 0.82),
          description: `Reliable ${name.toLowerCase()} component for clean water.`,
          stock: 20 + (i % 30),
        };

        const productRef = doc(
          db,
          "products",
          `${prefix.toLowerCase()}-${String(i + 1).padStart(3, "0")}`
        );

        batch.set(productRef, product, { merge: true });
      }

      await batch.commit();

      alert("Successfully uploaded 50 products!");
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("Upload failed: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  // FETCH DASHBOARD STATISTICS
  useEffect(() => {
    async function fetchStats() {
      try {
        const collections = [
          {
            title: "Total Products",
            name: "products",
            icon: "📦",
          },
          {
            title: "Total Orders",
            name: "orders",
            icon: "🛒",
          },
          {
            title: "Registered Dealers",
            name: "dealers",
            icon: "🏪",
          },
          {
            title: "Service Requests",
            name: "serviceRequests",
            icon: "🔧",
          },
        ];

        const results = await Promise.all(
          collections.map((item) =>
            getDocs(collection(db, item.name))
          )
        );

        setStats(
          collections.map((item, index) => ({
            title: item.title,
            value: results[index].size,
            icon: item.icon,
          }))
        );
      } catch (err) {
        console.error("Firebase error:", err);
        setError(err.message || "Unable to load Firebase data.");
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <h2>CALIFNCO</h2>
          <p>Water Store Admin</p>
        </div>

        <nav>
          {menu.map((item) => (
            <button
              key={item}
              className={
                activePage === item
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => setActivePage(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          Admin Panel · 2026
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{activePage}</h1>
            <p>Welcome to Califnco Water Store</p>
          </div>

          <div className="admin-profile">
            Administrator
          </div>
        </header>

        {/* OVERVIEW */}
        {activePage === "Overview" && (
          <>
            <section className="welcome">
              <h2>Good day, Admin! 👋</h2>
              <p>Here's what's happening with your store.</p>
            </section>

            <button
              onClick={uploadProducts}
              disabled={uploading}
              className="upload-button"
            >
              {uploading
                ? "Uploading..."
                : "Upload 50 Products to Firebase"}
            </button>

            {loading ? (
              <p>Loading store information...</p>
            ) : error ? (
              <section className="content-card">
                <p>Firebase error: {error}</p>
              </section>
            ) : (
              <section className="stats-grid">
                {stats.map((stat) => (
                  <div className="stat-card" key={stat.title}>
                    <span className="stat-icon">
                      {stat.icon}
                    </span>
                    <p>{stat.title}</p>
                    <h2>{stat.value}</h2>
                  </div>
                ))}
              </section>
            )}

            <section className="content-card">
              <h2>Store Activity</h2>
              <p>
                Your dashboard is connected to your Califnco
                Firebase project. Store activity will appear here
                as orders and customer requests are added.
              </p>
            </section>
          </>
        )}

        {/* PRODUCTS */}
        {activePage === "Products" && <ProductsPage />}

        {/* ORDERS */}
        {activePage === "Orders" && (
          <DataManagementPage
            title="Orders"
            collectionName="orders"
            fields={[
              "customerName",
              "phone",
              "totalAmount",
              "paymentStatus",
              "status",
            ]}
          />
        )}

        {/* DEALERS */}
        {activePage === "Dealers" && (
          <DataManagementPage
            title="Dealers"
            collectionName="dealers"
            fields={[
              "businessName",
              "name",
              "email",
              "phone",
              "status",
            ]}
          />
        )}

        {/* SERVICE REQUESTS */}
        {activePage === "Service Requests" && (
          <DataManagementPage
            title="Service Requests"
            collectionName="serviceRequests"
            fields={[
              "customerName",
              "phone",
              "serviceType",
              "address",
              "status",
            ]}
          />
        )}
      </main>
    </div>
  );
}

export default App;
