"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminNav from "../../components/AdminNav";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const token = localStorage.getItem("access_token");

        if (!token) {
          window.location.href = "/login";
          return;
        }

        const [productResponse, categoryResponse] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        if (!productResponse.ok || !categoryResponse.ok) {
          throw new Error("Failed to load products or categories.");
        }

        const productData = await productResponse.json();
        const categoryData = await categoryResponse.json();

        setProducts(
          Array.isArray(productData)
            ? productData
            : productData.results || []
        );

        setCategories(categoryData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("access_token");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/products/${id}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete product.");
      }

      setProducts((previous) =>
        previous.filter((product) => product.id !== id)
      );

      alert("Product deleted successfully!");
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) {
    return (
      <main className="kc-page">
        <div className="kc-container">
          <p className="kc-label kc-muted">Loading products...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="kc-page">
        <div className="kc-container">
          <p className="kc-alert">{error}</p>
        </div>
      </main>
    );
  }

  function getCategoryName(categoryId) {
    const category = categories.find(
      (item) => item.id === Number(categoryId)
    );

    return category ? category.name : "Unknown";
  }

  return (
    <main className="kc-page">
      <div className="kc-container">
        <AdminNav />

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kc-label kc-muted mb-2">Admin</p>
            <h1 className="kc-title">Products</h1>
            <p className="kc-body-sm kc-muted mt-2">
              View and manage your store products.
            </p>
          </div>

          <Link href="/admin-dashboard/products/add" className="kc-btn">
            + Add Product
          </Link>
        </div>

        <div className="kc-table-wrap">
          {products.length === 0 ? (
            <p className="kc-label kc-muted p-6">No products available.</p>
          ) : (
            <table className="kc-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product ID</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      {product.image ? (
                        <img
                          src={
                            product.image.startsWith("http")
                              ? product.image
                              : `${process.env.NEXT_PUBLIC_API_URL}${product.image}`
                          }
                          alt={product.name}
                          className="h-16 w-14 object-cover"
                          style={{ background: "var(--kc-mist)" }}
                        />
                      ) : (
                        <div
                          className="kc-label kc-muted flex h-16 w-14 items-center justify-center"
                          style={{ background: "var(--kc-mist)" }}
                        >
                          N/A
                        </div>
                      )}
                    </td>

                    <td className="tabular-nums">#{product.id}</td>
                    <td className="font-semibold">{product.name}</td>
                    <td>{getCategoryName(product.category)}</td>
                    <td className="tabular-nums">₹{product.price}</td>
                    <td className="tabular-nums">{product.stock}</td>

                    <td className="whitespace-nowrap">
                      <div className="flex gap-2">
                        <Link
                          href={`/admin-dashboard/products/${product.id}/edit`}
                          className="kc-btn kc-btn--ghost kc-btn--sm"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(product.id)}
                          className="kc-btn kc-btn--danger kc-btn--sm"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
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
