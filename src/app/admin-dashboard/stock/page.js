"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminNav from "../../components/AdminNav";

export default function StockManagement() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  async function fetchStock() {
    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/products/stock/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401 || response.status === 403) {
        setError("Admin access required.");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to load stock.");
      }

      const data = await response.json();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStock();
  }, []);

  async function updateStock(id, currentStock) {
    const newStock = window.prompt(
      "Enter new stock quantity:",
      currentStock
    );

    if (newStock === null) return;

    if (!/^\d+$/.test(newStock.trim())) {
      alert("Please enter a valid non-negative number.");
      return;
    }

    try {
      setUpdatingId(id);

      const token = localStorage.getItem("access_token");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/products/stock/${id}/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            stock: Number(newStock),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Stock update failed.");
      }

      await fetchStock();
      alert("Stock updated successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  const totalProducts = products.length;
  const inStock = products.filter((p) => p.stock > 5).length;
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;

  if (loading) {
    return (
      <main className="kc-page">
        <div className="kc-container">
          <p className="kc-label kc-muted">Loading stock...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="kc-page">
      <div className="kc-container">
        <AdminNav />

        <div className="mb-8">
          <p className="kc-label kc-muted mb-2">Admin</p>
          <h1 className="kc-title">Stock Management</h1>
        </div>

        {error && <p className="kc-alert mb-6">{error}</p>}

        {/* Stock Summary */}
        <div className="kc-stat-grid mb-8">
          <div className="kc-stat">
            <p className="kc-label kc-muted">Total Products</p>
            <h2 className="kc-stat__value">{totalProducts}</h2>
          </div>

          <div className="kc-stat">
            <p className="kc-label kc-muted">In Stock</p>
            <h2 className="kc-stat__value">{inStock}</h2>
          </div>

          <div className="kc-stat">
            <p className="kc-label kc-muted">Low Stock</p>
            <h2 className="kc-stat__value">{lowStock}</h2>
          </div>

          <div className="kc-stat">
            <p className="kc-label kc-muted">Out of Stock</p>
            <h2 className="kc-stat__value">{outOfStock}</h2>
          </div>
        </div>

        {/* Stock Table */}
        <div className="kc-table-wrap">
          <table className="kc-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Product Name</th>
                <th>Stock Quantity</th>
                <th>Stock Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="tabular-nums">#{product.id}</td>
                  <td className="font-semibold">{product.name}</td>
                  <td className="tabular-nums">{product.stock}</td>
                  <td>
                    {product.stock_status === "In Stock" && (
                      <span className="kc-tag kc-tag--ok">In Stock</span>
                    )}
                    {product.stock_status === "Low Stock" && (
                      <span className="kc-tag kc-tag--accent">Low Stock</span>
                    )}
                    {product.stock_status === "Out of Stock" && (
                      <span className="kc-tag kc-tag--danger">
                        Out of Stock
                      </span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => updateStock(product.id, product.stock)}
                      disabled={updatingId === product.id}
                      className="kc-btn kc-btn--sm"
                    >
                      {updatingId === product.id
                        ? "Updating..."
                        : "Update Stock"}
                    </button>
                  </td>
                </tr>
              ))}

              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="kc-label kc-muted p-6 text-center">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-8">
          <Link href="/admin-dashboard" className="kc-label kc-link">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
