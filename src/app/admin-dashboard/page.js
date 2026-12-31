"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminNav from "../components/AdminNav";

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const token = localStorage.getItem("access_token");

        if (!token) {
          window.location.href = "/login";
          return;
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/orders/admin-dashboard/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 403) {
          throw new Error("Access denied. Admin permission required.");
        }

        if (!response.ok) {
          throw new Error("Failed to load dashboard.");
        }

        const data = await response.json();
        setDashboard(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <main className="kc-page">
        <div className="kc-container">
          <p className="kc-label kc-muted">Loading dashboard...</p>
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

  if (!dashboard) return null;

  const stats = [
    {
      title: "Total Orders",
      value: dashboard.total_orders,
      tag: "Orders",
      tagClass: "kc-tag kc-tag--info",
    },
    {
      title: "Total Revenue",
      value: `₹${Number(dashboard.total_revenue).toLocaleString("en-IN")}`,
      tag: "Revenue",
      tagClass: "kc-tag kc-tag--ok",
    },
    {
      title: "Pending Orders",
      value: dashboard.pending_orders,
      tag: "Action",
      tagClass: "kc-tag kc-tag--warn",
    },
    {
      title: "Total Products",
      value: dashboard.total_products,
      tag: "Catalog",
      tagClass: "kc-tag kc-tag--accent",
    },
  ];

  return (
    <main className="kc-page">
      <div className="kc-container">
        <AdminNav />

        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="kc-label kc-muted mb-2">Admin</p>
            <h1 className="kc-title">Dashboard</h1>
            <p className="kc-body-sm kc-muted mt-2">
              Store overview and order management.
            </p>
          </div>

          <Link href="/admin-dashboard/products/add" className="kc-btn">
            + Add New Product
          </Link>
        </div>

        {/* Statistics */}
        <div className="kc-stat-grid mb-12">
          {stats.map((stat) => (
            <div key={stat.title} className="kc-stat">
              <p className="kc-label kc-muted">{stat.title}</p>
              <h2 className="kc-stat__value">{stat.value}</h2>
              <span className={`${stat.tagClass} mt-4`}>{stat.tag}</span>
            </div>
          ))}
        </div>

        {/* Recent Orders */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="kc-label">Recent Orders</h2>
            <Link href="/admin-dashboard/orders" className="kc-label kc-link">
              View All Orders →
            </Link>
          </div>

          <div className="kc-table-wrap">
            {dashboard.recent_orders.length === 0 ? (
              <p className="kc-label kc-muted p-6">No orders available.</p>
            ) : (
              <table className="kc-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {dashboard.recent_orders.map((order) => (
                    <tr key={order.id}>
                      <td className="font-semibold tabular-nums">
                        #KC-{order.id}
                      </td>
                      <td>{order.full_name}</td>
                      <td className="tabular-nums">₹{order.total_price}</td>
                      <td>
                        <span className="kc-tag kc-tag--info">
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
