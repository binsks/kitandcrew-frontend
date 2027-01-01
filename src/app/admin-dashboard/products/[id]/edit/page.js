"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AdminNav from "../../../../components/AdminNav";

function EditProductContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    stock: "",
  });

  const [categories, setCategories] = useState([]);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/${id}/`, {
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

        if (!productResponse.ok) {
          throw new Error("Failed to load product.");
        }

        if (!categoryResponse.ok) {
          throw new Error("Failed to load categories.");
        }

        const productData = await productResponse.json();
        const categoryData = await categoryResponse.json();

        setCategories(categoryData);

        setForm({
          name: productData.name || "",
          category: String(productData.category || ""),
          description: productData.description || "",
          price: productData.price || "",
          stock: productData.stock ?? "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchData();
  }, [id]);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (image) {
        formData.append("image", image);
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/products/${id}/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(JSON.stringify(data));
      }

      alert("Product updated successfully!");

      router.push("/admin-dashboard/products");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="kc-page">
        <div className="kc-container">
          <p className="kc-label kc-muted">Loading product...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="kc-page">
      <div className="kc-container max-w-2xl">
        <AdminNav />

        <p className="kc-label kc-muted mb-2">Admin / Products</p>
        <h1 className="kc-title mb-8">Edit Product</h1>

        {error && <p className="kc-alert mb-6">{error}</p>}

        <form onSubmit={handleSubmit} className="kc-panel space-y-6">
          <div className="kc-field">
            <label htmlFor="name" className="kc-label kc-muted">
              Product Name
            </label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="kc-input"
            />
          </div>

          <div className="kc-field">
            <label htmlFor="category" className="kc-label kc-muted">
              Category
            </label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="kc-select"
            >
              <option value="">Select Category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="kc-field">
            <label htmlFor="description" className="kc-label kc-muted">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={4}
              className="kc-textarea"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="kc-field">
              <label htmlFor="price" className="kc-label kc-muted">
                Price (₹)
              </label>
              <input
                id="price"
                type="number"
                step="0.01"
                min="0.01"
                name="price"
                value={form.price}
                onChange={handleChange}
                required
                className="kc-input"
              />
            </div>

            <div className="kc-field">
              <label htmlFor="stock" className="kc-label kc-muted">
                Stock
              </label>
              <input
                id="stock"
                type="number"
                min="0"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                required
                className="kc-input"
              />
            </div>
          </div>

          <div className="kc-field">
            <label htmlFor="image" className="kc-label kc-muted">
              Product Image
            </label>
            <input
              id="image"
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0] || null)}
              className="kc-input"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="kc-btn kc-btn--block"
          >
            {saving ? "Updating..." : "Update Product"}
          </button>

          <Link
            href="/admin-dashboard/products"
            className="kc-label kc-link block text-center"
          >
            ← Back to Products
          </Link>
        </form>
      </div>
    </main>
  );
}

export default function EditProduct() {
  return (
    <Suspense fallback={<p className="kc-page kc-label kc-muted">Loading...</p>}>
      <EditProductContent />
    </Suspense>
  );
}