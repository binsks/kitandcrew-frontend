"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminNav from "../../components/AdminNav";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchUsers() {
      try {
        const token = localStorage.getItem("access_token");

        if (!token) {
          window.location.href = "/login";
          return;
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/accounts/users/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load users. Admin access required.");
        }

        const data = await response.json();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, []);

  async function handleToggleStatus(user) {
    const newStatus = !user.is_active;

    const confirmChange = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } ${user.username}?`
    );

    if (!confirmChange) return;

    setUpdatingId(user.id);
    setError("");

    try {
      const token = localStorage.getItem("access_token");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/accounts/users/${user.id}/status/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            is_active: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update user status.");
      }

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item.id === user.id
            ? { ...item, is_active: data.is_active }
            : item
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredUsers = users.filter((user) => {
    const searchText = search.toLowerCase();

    return (
      user.username?.toLowerCase().includes(searchText) ||
      user.email?.toLowerCase().includes(searchText) ||
      user.first_name?.toLowerCase().includes(searchText) ||
      user.last_name?.toLowerCase().includes(searchText)
    );
  });

  if (loading) {
    return (
      <main className="kc-page">
        <div className="kc-container">
          <p className="kc-label kc-muted">Loading users...</p>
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
          <h1 className="kc-title">Users</h1>
          <p className="kc-body-sm kc-muted mt-2">
            View and manage Kit&amp;Crew registered users.
          </p>
        </div>

        {error && <p className="kc-alert mb-6">{error}</p>}

        {/* Statistics */}
        <div className="kc-stat-grid mb-8">
          <div className="kc-stat">
            <p className="kc-label kc-muted">Total Users</p>
            <h2 className="kc-stat__value">{users.length}</h2>
          </div>

          <div className="kc-stat">
            <p className="kc-label kc-muted">Active Users</p>
            <h2 className="kc-stat__value">
              {users.filter((user) => user.is_active).length}
            </h2>
          </div>

          <div className="kc-stat">
            <p className="kc-label kc-muted">Inactive Users</p>
            <h2 className="kc-stat__value">
              {users.filter((user) => !user.is_active).length}
            </h2>
          </div>
        </div>

        {/* Search */}
        <div className="kc-panel mb-6">
          <div className="kc-field">
            <label htmlFor="user-search" className="kc-label kc-muted">
              Search Users
            </label>
            <input
              id="user-search"
              type="text"
              placeholder="Search by username, name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="kc-input"
            />
          </div>
        </div>

        {/* User Table */}
        <div className="mb-3 flex items-center justify-between">
          <h2 className="kc-label">
            Registered Users ({filteredUsers.length})
          </h2>
        </div>

        <div className="kc-table-wrap">
          {filteredUsers.length === 0 ? (
            <p className="kc-label kc-muted p-6">No users found.</p>
          ) : (
            <table className="kc-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Joined Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td className="tabular-nums">#{user.id}</td>
                    <td className="font-semibold">{user.username}</td>
                    <td>
                      {`${user.first_name || ""} ${user.last_name || ""}`.trim() ||
                        "-"}
                    </td>
                    <td>{user.email || "-"}</td>
                    <td className="whitespace-nowrap">
                      {user.date_joined
                        ? new Date(user.date_joined).toLocaleDateString()
                        : "-"}
                    </td>
                    <td>
                      <span
                        className={
                          user.is_active
                            ? "kc-tag kc-tag--ok"
                            : "kc-tag kc-tag--danger"
                        }
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(user)}
                        disabled={updatingId === user.id}
                        className={
                          user.is_active
                            ? "kc-btn kc-btn--danger kc-btn--sm whitespace-nowrap"
                            : "kc-btn kc-btn--sm whitespace-nowrap"
                        }
                      >
                        {updatingId === user.id
                          ? "Updating..."
                          : user.is_active
                          ? "Deactivate"
                          : "Activate"}
                      </button>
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
