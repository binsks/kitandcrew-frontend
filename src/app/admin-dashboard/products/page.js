"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AdminNav from "../../components/AdminNav";

function getApiUrl() {
  return (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
}

function getProductImageSrc(product) {
  const rawImage = product.image_url || product.image;
  if (!rawImage) return null;
  if (/^https?:\/\//i.test(rawImage)) {
    return rawImage;
  }
  return `${getApiUrl()}${rawImage}`;
}

export default function AdminProducts() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [imageUrls, setImageUrls] = useState({});
  const [savingImageId, setSavingImageId] = useState(null);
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

        const apiUrl = getApiUrl();
        const [productResponse, categoryResponse] = await Promise.all([
          fetch(`${apiUrl}/api/products/`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${apiUrl}/api/categories/`, {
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

        const productList = Array.isArray(productData)
          ? productData
          : productData.results || [];

        setProducts(productList);
        setImageUrls(
          Object.fromEntries(
            productList.map((product) => [product.id, product.image_url || ""])
          )
        );
        setCategories(
          Array.isArray(categoryData)
            ? categoryData
            : categoryData.results || []
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  async function handleSaveImageUrl(e, id) {
    e.preventDefault();

    const token = localStorage.getItem("access_token");
    if (!token) {
      router.push("/login");
      return;
    }

    const trimmedUrl = (imageUrls[id] || "").trim();

    if (trimmedUrl) {
      try {
        const parsed = new URL(trimmedUrl);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          throw new Error("invalid_protocol");
        }
      } catch {
        alert("Please enter a valid URL starting with http:// or https://");
        return;
      }

      if (trimmedUrl.length > 200) {
        alert("Image URL must be 200 characters or fewer.");
        return;
      }
    }

    setSavingImageId(id);

    try {
      const response = await fetch(`${getApiUrl()}/api/products/${id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          image_url: trimmedUrl || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const message =
          (Array.isArray(data.image_url) && data.image_url[0]) ||
          data.error ||
          data.detail ||
          JSON.stringify(data);
        throw new Error(message || "Failed to save image URL.");
      }

      setProducts((previous) =>
        previous.map((product) => (product.id === id ? data : product))
      );
      setImageUrls((previous) => ({
        ...previous,
        [id]: data.image_url || "",
      }));

      alert("Image URL saved successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingImageId(null);
    }
  }

  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("access_token");

      const response = await fetch(`${getApiUrl()}/api/products/${id}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete product.");
      }

      setProducts((previous) =>
        previous.filter((product) => product.id !== id)
      );
      setImageUrls((previous) => {
        const next = { ...previous };
        delete next[id];
        return next;
      });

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
                  <th>Image URL</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => {
                  const imageSrc = getProductImageSrc(product);

                  return (
                    <tr key={product.id}>
                      <td>
                        {imageSrc ? (
                          <img
                            src={imageSrc}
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

                      <td>
                        <form
                          onSubmit={(e) => handleSaveImageUrl(e, product.id)}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="url"
                            aria-label={`Image URL for ${product.name}`}
                            placeholder="https://example.com/image.jpg"
                            value={imageUrls[product.id] ?? ""}
                            onChange={(e) =>
                              setImageUrls((previous) => ({
                                ...previous,
                                [product.id]: e.target.value,
                              }))
                            }
                            maxLength={200}
                            className="kc-input min-w-[200px] py-1.5 text-xs"
                          />
                          <button
                            type="submit"
                            disabled={savingImageId === product.id}
                            className="kc-btn kc-btn--sm whitespace-nowrap"
                          >
                            {savingImageId === product.id ? "Saving..." : "Save"}
                          </button>
                        </form>
                      </td>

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
                  );
                })}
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
