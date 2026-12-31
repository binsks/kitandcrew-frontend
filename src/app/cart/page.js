"use client";

import { useCart } from "../CartContext";
import Link from "next/link";

export default function Cart() {
  const {
    cart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
  } = useCart();

  // Calculate total items
  const totalItems = cart.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  // Calculate total price
  const totalPrice = cart.reduce(
    (total, item) =>
      total + Number(item.price) * (item.quantity || 1),
    0
  );

  return (
    <main className="kc-page">
      <div className="kc-container">
        <p className="kc-label kc-muted mb-3">Bag</p>
        <h1 className="kc-display mb-10">Cart</h1>

        {cart.length === 0 ? (
          <div className="kc-panel space-y-5 py-16 text-center">
            <h2 className="kc-title">Your Cart Is Empty</h2>
            <p className="kc-label kc-muted">
              Add a jersey from the collection to get started.
            </p>
            <div className="pt-2">
              <Link href="/products" className="kc-btn">
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-3">
            {/* Cart Products */}
            <div className="lg:col-span-2">
              {cart.map((item, index) => (
                <div
                  key={`${item.id}-${index}`}
                  className="flex flex-col gap-6 py-6 sm:flex-row sm:items-center"
                  style={{ borderTop: "1px solid var(--kc-line)" }}
                >
                  <div
                    className="flex h-32 w-28 shrink-0 items-center justify-center overflow-hidden"
                    style={{ background: "var(--kc-mist)" }}
                  >
                    {item.image ? (
                      <img
                        src={`${process.env.NEXT_PUBLIC_API_URL}${item.image}`}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl" aria-hidden="true">
                        ⚽
                      </span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <h2 className="kc-card__name font-semibold">
                      {item.name}
                    </h2>
                    <p className="kc-card__price">₹{item.price}</p>

                    <div className="flex flex-wrap items-center gap-5 pt-2">
                      <div className="kc-qty">
                        <button
                          type="button"
                          onClick={() => decreaseQuantity(index)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span>{item.quantity || 1}</span>
                        <button
                          type="button"
                          onClick={() => increaseQuantity(index)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <p className="kc-label kc-muted">
                        Subtotal: ₹
                        {(
                          Number(item.price) * (item.quantity || 1)
                        ).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(index)}
                    className="kc-btn kc-btn--danger kc-btn--sm self-start sm:self-center"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <hr className="kc-divider" />
            </div>

            {/* Order Summary */}
            <aside className="kc-panel h-fit space-y-4">
              <h2 className="kc-label pb-3" style={{ borderBottom: "1px solid var(--kc-line)" }}>
                Order Summary
              </h2>

              <div className="flex justify-between py-1 text-sm">
                <span className="kc-muted">Total Items</span>
                <span className="font-semibold tabular-nums">{totalItems}</span>
              </div>

              <div className="flex justify-between py-1 text-sm">
                <span className="kc-muted">Subtotal</span>
                <span className="font-semibold tabular-nums">
                  ₹{totalPrice.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between py-1 text-sm">
                <span className="kc-muted">Shipping</span>
                <span className="kc-label">Calculated at checkout</span>
              </div>

              <hr className="kc-divider" />

              <div className="flex items-baseline justify-between py-1">
                <span className="kc-label">Total</span>
                <span className="kc-card__price text-xl">
                  ₹{totalPrice.toLocaleString("en-IN")}
                </span>
              </div>

              <Link href="/checkout" className="kc-btn kc-btn--block mt-4">
                Proceed to Checkout
              </Link>

              <Link
                href="/products"
                className="kc-label kc-link block pt-2 text-center"
              >
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
