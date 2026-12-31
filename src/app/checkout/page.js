"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "../CartContext";

export default function Checkout() {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      alert("Please login to proceed to checkout.");
      window.location.href = "/login";
    }
  }, []);

  const { cart, clearCart } = useCart();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });

  const totalPrice = cart.reduce(
    (total, item) =>
      total + Number(item.price) * (item.quantity || 1),
    0
  );

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/orders/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
          body: JSON.stringify({
            full_name: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            city: formData.city,
            pincode: formData.pincode,
            total_price: totalPrice,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(JSON.stringify(data));
      }

      clearCart();

      window.location.href = `/order-success?id=${data.id}`;
    } catch (error) {
      console.error("Order Error:", error);
      alert("Failed to place order. Check the console.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="kc-page">
      <div className="kc-container max-w-3xl">
        <p className="kc-label kc-muted mb-3">Order</p>
        <h1 className="kc-title mb-8">Checkout</h1>

        <form onSubmit={handleSubmit} className="kc-panel space-y-6">
          <h2 className="kc-label pb-3" style={{ borderBottom: "1px solid var(--kc-line)" }}>
            Delivery Information
          </h2>

          {[
            ["fullName", "Full Name", "text"],
            ["email", "Email", "email"],
            ["phone", "Phone Number", "text"],
            ["address", "Delivery Address", "text"],
            ["city", "City", "text"],
            ["pincode", "PIN Code", "text"],
          ].map(([name, label, type]) => (
            <div key={name} className="kc-field">
              <label htmlFor={name} className="kc-label kc-muted">
                {label}
              </label>
              <input
                id={name}
                name={name}
                type={type}
                value={formData[name]}
                onChange={handleChange}
                required
                className="kc-input"
              />
            </div>
          ))}

          <hr className="kc-divider" />

          <div className="flex items-baseline justify-between">
            <span className="kc-label kc-muted">Order Total</span>
            <span className="kc-card__price text-2xl">
              ₹{totalPrice.toLocaleString("en-IN")}
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="kc-btn kc-btn--block"
          >
            {loading ? "Placing Order..." : "Place Order"}
          </button>

          <Link
            href="/cart"
            className="kc-label kc-link block text-center"
          >
            ← Back to Cart
          </Link>
        </form>
      </div>
    </main>
  );
}
