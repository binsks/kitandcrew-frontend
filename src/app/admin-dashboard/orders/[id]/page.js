"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import AdminNav from "../../../components/AdminNav";

function AdminOrderDetailsContent() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrder() {
      try {
        const token = localStorage.getItem("access_token");

        if (!token) {
          throw new Error("Please login as admin.");
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/orders/admin-detail/${id}/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load order details");
        }

        const data = await response.json();
        setOrder(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <main className="kc-page">
        <div className="kc-container">
          <p className="kc-label kc-muted">
            Loading order details...
          </p>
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

  return (
    <main className="kc-page">
      <div className="kc-container max-w-3xl">
        <AdminNav />

        <Link
          href="/admin-dashboard/orders"
          className="kc-label kc-link"
        >
          ← Back to Orders
        </Link>

        <div className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kc-label kc-muted mb-2">
              Admin / Order
            </p>
            <h1 className="kc-title">Order #{order.id}</h1>
          </div>

          <span className="kc-tag kc-tag--info">
            {order.status}
          </span>
        </div>

        <div className="kc-panel space-y-6">
          <div>
            <h2 className="kc-label kc-muted mb-4">
              Customer Information
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="kc-label kc-muted">Name</p>
                <p className="mt-1 font-medium">
                  {order.full_name}
                </p>
              </div>

              <div>
                <p className="kc-label kc-muted">Email</p>
                <p className="mt-1 font-medium">
                  {order.email}
                </p>
              </div>

              <div>
                <p className="kc-label kc-muted">Phone</p>
                <p className="mt-1 font-medium">
                  {order.phone}
                </p>
              </div>
            </div>
          </div>

          <hr className="kc-divider" />

          <div>
            <h2 className="kc-label kc-muted mb-4">
              Delivery Information
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <p className="kc-label kc-muted">Address</p>
                <p className="mt-1 font-medium">
                  {order.address}
                </p>
              </div>

              <div>
                <p className="kc-label kc-muted">City</p>
                <p className="mt-1 font-medium">
                  {order.city}
                </p>
              </div>

              <div>
                <p className="kc-label kc-muted">Pincode</p>
                <p className="mt-1 font-medium">
                  {order.pincode}
                </p>
              </div>
            </div>
          </div>

          <hr className="kc-divider" />

          <div>
            <h2 className="kc-label kc-muted mb-4">
              Order Information
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="kc-label kc-muted">Total Amount</p>
                <p className="kc-card__price mt-1 text-xl">
                  ₹{Number(order.total_price).toFixed(2)}
                </p>
              </div>

              <div>
                <p className="kc-label kc-muted">Status</p>
                <p className="mt-1 font-medium">
                  {order.status}
                </p>
              </div>

              <div>
                <p className="kc-label kc-muted">Order Date</p>
                <p className="mt-1 font-medium">
                  {new Date(order.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function AdminOrderDetails() {
  return (
    <Suspense
      fallback={
        <main className="kc-page">
          <div className="kc-container">
            <p className="kc-label kc-muted">
              Loading order details...
            </p>
          </div>
        </main>
      }
    >
      <AdminOrderDetailsContent />
    </Suspense>
  );
}