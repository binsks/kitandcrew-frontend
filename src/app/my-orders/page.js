"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

function getStatusTagClass(status) {
  switch (status) {
    case "Pending":
      return "kc-tag kc-tag--warn";
    case "Processing":
      return "kc-tag kc-tag--info";
    case "Shipped":
      return "kc-tag kc-tag--accent";
    case "Delivered":
      return "kc-tag kc-tag--ok";
    default:
      return "kc-tag kc-tag--danger";
  }
}

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrders() {
      try {
        let accessToken = localStorage.getItem("access_token");
        const refreshToken = localStorage.getItem("refresh_token");

        if (!accessToken || !refreshToken) {
          window.location.href = "/login";
          return;
        }

        async function getOrders(token) {
          return fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/orders/list/`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
        }

        let response = await getOrders(accessToken);

        // If access token expired, refresh it
        if (response.status === 401) {
          const refreshResponse = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/accounts/token/refresh/`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ refresh: refreshToken }),
            }
          );

          if (!refreshResponse.ok) {
            throw new Error("session_expired");
          }

          const refreshData = await refreshResponse.json();

          accessToken = refreshData.access;
          localStorage.setItem("access_token", accessToken);

          response = await getOrders(accessToken);
        }

        if (!response.ok) {
          throw new Error("Failed to fetch orders");
        }

        const data = await response.json();
        setOrders(data);
      } catch (err) {
        if (err.message === "session_expired") {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          window.location.href = "/login";
          return;
        }

        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  return (
    <main className="kc-page">
      <div className="kc-container max-w-4xl">
        <p className="kc-label kc-muted mb-3">Account</p>
        <h1 className="kc-title mb-10">My Orders</h1>

        {loading && <p className="kc-label kc-muted">Loading orders...</p>}

        {error && <p className="kc-alert mb-6">{error}</p>}

        {!loading && !error && orders.length === 0 && (
          <div className="kc-panel space-y-4 py-14 text-center">
            <p className="kc-label kc-muted">No orders found.</p>
            <Link href="/products" className="kc-btn">
              Shop Jerseys
            </Link>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="space-y-6">
            {orders.map((order) => (
              <article key={order.id} className="kc-panel p-0">
                <div
                  className="flex flex-wrap items-center justify-between gap-4 p-6"
                  style={{ borderBottom: "1px solid var(--kc-line)" }}
                >
                  <div>
                    <p className="kc-label kc-muted">Order Number</p>
                    <h2 className="mt-1 text-xl font-bold tabular-nums">
                      #KC-{order.id}
                    </h2>
                  </div>

                  <span className={getStatusTagClass(order.status)}>
                    {order.status}
                  </span>
                </div>

                <div className="grid gap-5 p-6 sm:grid-cols-2">
                  <div>
                    <p className="kc-label kc-muted">Customer</p>
                    <p className="mt-1 font-medium">{order.full_name}</p>
                  </div>

                  <div>
                    <p className="kc-label kc-muted">Email</p>
                    <p className="mt-1 font-medium">{order.email}</p>
                  </div>

                  <div>
                    <p className="kc-label kc-muted">Delivery Address</p>
                    <p className="mt-1 font-medium">
                      {order.address}, {order.city} - {order.pincode}
                    </p>
                  </div>

                  <div>
                    <p className="kc-label kc-muted">Order Date</p>
                    <p className="mt-1 font-medium">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
                  style={{
                    background: "var(--kc-mist)",
                    borderTop: "1px solid var(--kc-line)",
                  }}
                >
                  <div className="flex items-baseline gap-3">
                    <span className="kc-label kc-muted">Total Amount</span>
                    <span className="kc-card__price text-lg">
                      ₹{order.total_price}
                    </span>
                  </div>

                  <Link
                    href={`/my-orders/${order.id}`}
                    className="kc-label kc-link"
                  >
                    View Details →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-10">
          <Link href="/products" className="kc-btn kc-btn--ghost">
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
