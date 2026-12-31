"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminNav from "../../components/AdminNav";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/categories/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load categories.");
      }

      const data = await response.json();
      setCategories(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    setAdding(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/categories/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name, description }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(JSON.stringify(data));
      }

      const newCategory = await response.json();

      setCategories((previous) => [...previous, newCategory]);
      setName("");
      setDescription("");

      alert("Category added successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  }

  function startEdit(category) {
    setEditingId(category.id);
    setEditName(category.name);
    setEditDescription(category.description || "");
    setError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName("");
    setEditDescription("");
  }

  async function handleUpdateCategory(e) {
    e.preventDefault();
    setUpdating(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/categories/${editingId}/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editName,
            description: editDescription,
          }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(JSON.stringify(data));
      }

      const updatedCategory = await response.json();

      setCategories((previous) =>
        previous.map((category) =>
          category.id === editingId ? updatedCategory : category
        )
      );

      cancelEdit();
      alert("Category updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  }

  async function handleDeleteCategory(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmDelete) return;

    setDeletingId(id);
    setError("");

    try {
      const token = localStorage.getItem("access_token");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/categories/${id}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(
          data.error || "Failed to delete category. It may contain products."
        );
      }

      setCategories((previous) =>
        previous.filter((category) => category.id !== id)
      );

      if (editingId === id) {
        cancelEdit();
      }

      alert("Category deleted successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <main className="kc-page">
        <div className="kc-container">
          <p className="kc-label kc-muted">Loading categories...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="kc-page">
      <div className="kc-container max-w-5xl">
        <AdminNav />

        <div className="mb-8">
          <p className="kc-label kc-muted mb-2">Admin</p>
          <h1 className="kc-title">Categories</h1>
          <p className="kc-body-sm kc-muted mt-2">
            Manage Kit&amp;Crew product categories.
          </p>
        </div>

        {error && <p className="kc-alert mb-6">{error}</p>}

        {/* Add Category */}
        <form onSubmit={handleAddCategory} className="kc-panel mb-8 space-y-5">
          <h2 className="kc-label">Add New Category</h2>

          <div className="kc-field">
            <label htmlFor="cat-name" className="kc-label kc-muted">
              Category Name
            </label>
            <input
              id="cat-name"
              type="text"
              placeholder="e.g. Retro Kits"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="kc-input"
            />
          </div>

          <div className="kc-field">
            <label htmlFor="cat-desc" className="kc-label kc-muted">
              Description
            </label>
            <textarea
              id="cat-desc"
              placeholder="Category description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="kc-textarea"
            />
          </div>

          <button type="submit" disabled={adding} className="kc-btn">
            {adding ? "Adding..." : "Add Category"}
          </button>
        </form>

        {/* Edit Category */}
        {editingId !== null && (
          <form
            onSubmit={handleUpdateCategory}
            className="kc-panel mb-8 space-y-5"
            style={{ borderColor: "var(--kc-ink)" }}
          >
            <h2 className="kc-label">Edit Category #{editingId}</h2>

            <div className="kc-field">
              <label htmlFor="edit-cat-name" className="kc-label kc-muted">
                Category Name
              </label>
              <input
                id="edit-cat-name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="kc-input"
              />
            </div>

            <div className="kc-field">
              <label htmlFor="edit-cat-desc" className="kc-label kc-muted">
                Description
              </label>
              <textarea
                id="edit-cat-desc"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={3}
                className="kc-textarea"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={updating} className="kc-btn">
                {updating ? "Updating..." : "Update Category"}
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                className="kc-btn kc-btn--ghost"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Category Table */}
        <div className="mb-3 flex items-center justify-between">
          <h2 className="kc-label">All Categories ({categories.length})</h2>
        </div>

        <div className="kc-table-wrap">
          {categories.length === 0 ? (
            <p className="kc-label kc-muted p-6">No categories available.</p>
          ) : (
            <table className="kc-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category Name</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td className="tabular-nums">#{category.id}</td>
                    <td className="font-semibold">{category.name}</td>
                    <td className="kc-muted">{category.description || "-"}</td>
                    <td className="whitespace-nowrap">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(category)}
                          className="kc-btn kc-btn--ghost kc-btn--sm"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(category.id)}
                          disabled={deletingId === category.id}
                          className="kc-btn kc-btn--danger kc-btn--sm"
                        >
                          {deletingId === category.id
                            ? "Deleting..."
                            : "Delete"}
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
