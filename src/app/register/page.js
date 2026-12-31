"use client";

import { useState } from "react";
import Link from "next/link";

export default function Register() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/accounts/register/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(JSON.stringify(data));
      }

      alert("Registration successful! Please login.");
      window.location.href = "/login";
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="kc-page">
      <div className="kc-container flex justify-center">
        <div className="kc-panel w-full max-w-md space-y-6 py-10">
          <div className="text-center">
            <p className="kc-label kc-muted mb-2">Account</p>
            <h1 className="kc-title">Join The Crew</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="kc-field">
              <label htmlFor="username" className="kc-label kc-muted">
                Username
              </label>
              <input
                id="username"
                type="text"
                name="username"
                placeholder="Choose username"
                value={formData.username}
                onChange={handleChange}
                required
                className="kc-input"
              />
            </div>

            <div className="kc-field">
              <label htmlFor="email" className="kc-label kc-muted">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                className="kc-input"
              />
            </div>

            <div className="kc-field">
              <label htmlFor="password" className="kc-label kc-muted">
                Password
              </label>
              <input
                id="password"
                type="password"
                name="password"
                placeholder="Minimum 8 characters"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={8}
                className="kc-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="kc-btn kc-btn--block mt-2"
            >
              {loading ? "Creating Account..." : "Register"}
            </button>
          </form>

          <p className="kc-label kc-muted text-center">
            Already have an account?{" "}
            <Link href="/login" className="kc-link text-black">
              Login
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
