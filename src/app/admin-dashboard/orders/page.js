"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminNav from "../../components/AdminNav";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const statuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  async function fetchOrders() {
    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/orders/admin-list/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          response.status === 403
            ? "Admin access required."
            : "Failed to load orders."
        );
      }

      const data = await response.json();
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  async function updateStatus(orderId, newStatus) {
    try {
      setUpdatingId(orderId);
      setError("");

      const token = localStorage.getItem("access_token");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/orders/admin-update/${orderId}/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update order.");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );

      alert("Order status updated successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase();

    return (
      String(order.id).includes(searchText) ||
      order.full_name?.toLowerCase().includes(searchText) ||
      order.email?.toLowerCase().includes(searchText)
    );
  });

  const getStatusClass = (status) => {
    switch (status) {
      case "Pending":
        return "kc-tag kc-tag--warn";
      case "Processing":
        return "kc-tag kc-tag--info";
      case "Shipped":
        return "kc-tag kc-tag--accent";
      case "Delivered":
        return "kc-tag kc-tag--ok";
      case "Cancelled":
        return "kc-tag kc-tag--danger";
      default:
        return "kc-tag";
    }
  };

  if (loading) {
    return (
      <main className="kc-page">
        <div className="kc-container">
          <p className="kc-label kc-muted">Loading orders...</p>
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
          <h1 className="kc-title">Orders</h1>
        </div>

        {error && <p className="kc-alert mb-6">{error}</p>}

        {/* Summary Cards */}
        <div className="kc-stat-grid mb-8">
          <div className="kc-stat">
            <p className="kc-label kc-muted">Total Orders</p>
            <h2 className="kc-stat__value">{orders.length}</h2>
          </div>

          <div className="kc-stat">
            <p className="kc-label kc-muted">Pending</p>
            <h2 className="kc-stat__value">
              {orders.filter((o) => o.status === "Pending").length}
            </h2>
          </div>

          <div className="kc-stat">
            <p className="kc-label kc-muted">Processing</p>
            <h2 className="kc-stat__value">
              {orders.filter((o) => o.status === "Processing").length}
            </h2>
          </div>

          <div className="kc-stat">
            <p className="kc-label kc-muted">Delivered</p>
            <h2 className="kc-stat__value">
              {orders.filter((o) => o.status === "Delivered").length}
            </h2>
          </div>
        </div>

        {/* Search */}
        <div className="kc-panel mb-6">
          <div className="kc-field">
            <label htmlFor="admin-order-search" className="kc-label kc-muted">
              Search Orders
            </label>
            <input
              id="admin-order-search"
              type="text"
              placeholder="Search by order ID, customer name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="kc-input"
            />
          </div>
        </div>

        {/* Orders Table */}
        <div className="kc-table-wrap">
          <table className="kc-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Email</th>
                <th>Total</th>
                <th>Date</th>
                <th>Status</th>
                <th>Update Status</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td className="font-semibold tabular-nums">#{order.id}</td>
                  <td>{order.full_name}</td>
                  <td>{order.email}</td>
                  <td className="font-medium tabular-nums">
                    ₹{Number(order.total_price).toFixed(2)}
                  </td>
                  <td className="whitespace-nowrap">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td>
                    <span className={getStatusClass(order.status)}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        updateStatus(order.id, e.target.value)
                      }
                      className="kc-select min-w-[130px] py-1.5 text-xs disabled:opacity-50"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    {updatingId === order.id && (
                      <p className="kc-label kc-muted mt-1">Updating...</p>
                    )}
                  </td>
                  <td>
                    <Link
                      href={`/admin-dashboard/orders/${order.id}`}
                      className="kc-label kc-link whitespace-nowrap"
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={8} className="kc-label kc-muted p-8 text-center">
                    No orders found.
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
