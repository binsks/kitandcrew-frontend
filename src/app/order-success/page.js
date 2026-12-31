"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");

  return (
    <main className="kc-page">
      <div className="kc-container flex justify-center">
        <div className="kc-panel w-full max-w-lg space-y-6 py-12 text-center">
          <p className="kc-script">Confirmed!</p>

          <h1 className="kc-title">
            Order Placed
            <br />
            Successfully
          </h1>

          <p className="kc-body-sm kc-muted mx-auto">
            Thank you for shopping with Kit&amp;Crew. Your order has been
            received and is being prepared.
          </p>

          <div
            className="p-5"
            style={{
              background: "var(--kc-mist)",
              border: "1px solid var(--kc-line)",
            }}
          >
            <p className="kc-label kc-muted">Your Order ID</p>
            <p className="kc-stat__value">#{orderId || "Not available"}</p>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Link href="/products" className="kc-btn flex-1">
              Continue Shopping
            </Link>
            <Link href="/my-orders" className="kc-btn kc-btn--ghost flex-1">
              My Orders
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function OrderSuccess() {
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
      <OrderSuccessContent />
    </Suspense>
  );
}
