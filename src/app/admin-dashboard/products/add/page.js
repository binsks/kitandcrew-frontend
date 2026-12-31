"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminNav from "../../../components/AdminNav";

export default function AddProduct() {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    stock: "",
  });

  const [categories, setCategories] = useState([]);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(true);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/categories/`
        );

        if (!response.ok) {
          throw new Error("Failed to load categories");
        }

        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error(error);
        alert("Unable to load categories.");
      } finally {
        setCategoryLoading(false);
      }
    }

    fetchCategories();
  }, []);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const token = localStorage.getItem("access_token");

    if (!token) {
      alert("Please login first.");
      window.location.href = "/login";
      return;
    }

    const data = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      data.append(key, value);
    });

    if (image) {
      data.append("image", image);
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/products/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: data,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(JSON.stringify(result));
      }

      alert("Product added successfully!");

      setFormData({
        name: "",
        category: "",
        description: "",
        price: "",
        stock: "",
      });

      setImage(null);
    } catch (error) {
      console.error(error);
      alert("Failed to add product: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="kc-page">
      <div className="kc-container max-w-2xl">
        <AdminNav />

        <p className="kc-label kc-muted mb-2">Admin / Products</p>
        <h1 className="kc-title mb-8">Add New Product</h1>

        <form onSubmit={handleSubmit} className="kc-panel space-y-6">
          <div className="kc-field">
            <label htmlFor="name" className="kc-label kc-muted">
              Product Name
            </label>
            <input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="kc-input"
              required
            />
          </div>

          <div className="kc-field">
            <label htmlFor="category" className="kc-label kc-muted">
              Category
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="kc-select"
              required
              disabled={categoryLoading}
            >
              <option value="">
                {categoryLoading
                  ? "Loading categories..."
                  : "Select a category"}
              </option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {!categoryLoading && categories.length === 0 && (
              <p className="kc-error mt-1">
                No categories found. Please add a category first.
              </p>
            )}
          </div>

          <div className="kc-field">
            <label htmlFor="description" className="kc-label kc-muted">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="kc-textarea"
              rows={4}
              required
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="kc-field">
              <label htmlFor="price" className="kc-label kc-muted">
                Price (₹)
              </label>
              <input
                id="price"
                name="price"
                type="number"
                step="0.01"
                min="0.01"
                value={formData.price}
                onChange={handleChange}
                className="kc-input"
                required
              />
            </div>

            <div className="kc-field">
              <label htmlFor="stock" className="kc-label kc-muted">
                Stock
              </label>
              <input
                id="stock"
                name="stock"
                type="number"
                min="0"
                value={formData.stock}
                onChange={handleChange}
                className="kc-input"
                required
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
            disabled={loading || categoryLoading || categories.length === 0}
            className="kc-btn kc-btn--block"
          >
            {loading ? "Adding Product..." : "Add Product"}
          </button>

          <Link
            href="/admin-dashboard"
            className="kc-label kc-link block text-center"
          >
            ← Back to Dashboard
          </Link>
        </form>
      </div>
    </main>
  );
}
