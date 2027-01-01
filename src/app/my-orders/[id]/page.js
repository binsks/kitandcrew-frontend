"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

function OrderDetailsContent() {
  const { id } = useParams();
  const router = useRouter();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrder() {
      try {
        let accessToken = localStorage.getItem("access_token");
        const refreshToken = localStorage.getItem("refresh_token");

        if (!accessToken || !refreshToken) {
          router.replace("/login");
          return;
        }

        async function getOrder(token) {
          return fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/orders/${id}/`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
        }

        let response = await getOrder(accessToken);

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
          response = await getOrder(accessToken);
        }

        if (!response.ok) {
          throw new Error("Unable to load order details.");
        }

        const data = await response.json();
        setOrder(data);
      } catch (err) {
        if (err.message === "session_expired") {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          router.replace("/login");
          return;
        }
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchOrder();
  }, [id, router]);

  if (loading) {
    return (
      <main className="kc-page">
        <div className="kc-container">
          <p className="kc-label kc-muted">Loading order details...</p>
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

  if (!order) {
    return (
      <main className="kc-page">
        <div className="kc-container">
          <p className="kc-label kc-muted">Order not found.</p>
        </div>
      </main>
    );
  }

  const statusOrder = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
  ];

  const currentIndex = statusOrder.findIndex(
    (item) => item.toLowerCase() === order.status?.toLowerCase()
  );

  const isCancelled = order.status?.toLowerCase() === "cancelled";

  return (
    <main className="kc-page">
      <div className="kc-container max-w-3xl">
        <Link href="/my-orders" className="kc-label kc-link">
          ← Back to My Orders
        </Link>

        <div className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kc-label kc-muted mb-2">Order Details</p>
            <h1 className="kc-title">#KC-{order.id}</h1>
          </div>
          <span
            className={
              isCancelled ? "kc-tag kc-tag--danger" : "kc-tag kc-tag--accent"
            }
          >
            {order.status}
          </span>
        </div>

        <div className="kc-panel space-y-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="kc-label kc-muted">Customer</p>
              <p className="mt-1 font-medium">{order.full_name}</p>
            </div>
            <div>
              <p className="kc-label kc-muted">Email</p>
              <p className="mt-1 font-medium">{order.email}</p>
            </div>
            <div>
              <p className="kc-label kc-muted">Phone</p>
              <p className="mt-1 font-medium">{order.phone}</p>
            </div>
            <div>
              <p className="kc-label kc-muted">Order Date</p>
              <p className="mt-1 font-medium">
                {new Date(order.created_at).toLocaleDateString()}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="kc-label kc-muted">Delivery Address</p>
              <p className="mt-1 font-medium">
                {order.address}, {order.city} - {order.pincode}
              </p>
            </div>
            <div>
              <p className="kc-label kc-muted">Total</p>
              <p className="kc-card__price mt-1 text-xl">
                ₹{order.total_price}
              </p>
            </div>
          </div>

          <hr className="kc-divider" />

          <div>
            <h2 className="kc-label kc-muted mb-6">Order Tracking</h2>

            {isCancelled ? (
              <div className="kc-alert flex items-center gap-4">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center font-bold"
                  style={{
                    background: "var(--kc-error)",
                    color: "var(--kc-paper)",
                  }}
                >
                  ×
                </span>
                <div>
                  <p className="font-bold">Order Cancelled</p>
                  <p className="text-xs">This order has been cancelled.</p>
                </div>
              </div>
            ) : (
              <div>
                {statusOrder.map((step, index) => {
                  const completed = index <= currentIndex;
                  const current = index === currentIndex;

                  return (
                    <div key={step} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className="flex h-9 w-9 items-center justify-center text-xs font-bold"
                          style={{
                            background: current
                              ? "var(--kc-accent)"
                              : completed
                              ? "var(--kc-ink)"
                              : "var(--kc-mist)",
                            color: current
                              ? "var(--kc-ink)"
                              : completed
                              ? "var(--kc-paper)"
                              : "var(--kc-muted)",
                            border: "1px solid var(--kc-ink)",
                          }}
                        >
                          {completed ? "✓" : index + 1}
                        </div>

                        {index !== statusOrder.length - 1 && (
                          <div
                            className="h-10 w-px"
                            style={{
                              background:
                                index < currentIndex
                                  ? "var(--kc-ink)"
                                  : "var(--kc-line)",
                            }}
                          />
                        )}
                      </div>

                      <div className="pt-1 pb-6">
                        <p className="kc-label font-semibold">{step}</p>
                        {current && (
                          <p
                            className="mt-1 text-xs font-medium"
                            style={{ color: "var(--kc-accent-ink)" }}
                          >
                            Current Status
                          </p>
                        )}
                        {completed && !current && (
                          <p className="kc-muted mt-1 text-xs">Completed</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function OrderDetails() {
  return (
    <Suspense
      fallback={
        <main className="kc-page">
          <div className="kc-container">
            <p className="kc-label kc-muted">Loading order details...</p>
          </div>
        </main>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}
