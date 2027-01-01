"use client";

import { useState } from "react";
import Link from "next/link";

export default function Login() {
  const [formData, setFormData] = useState({
    username: "",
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
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;

      if (!apiUrl) {
        throw new Error("Backend API URL is not configured.");
      }

      const response = await fetch(
        `${apiUrl.replace(/\/+$/, "")}/api/accounts/login/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          `Backend returned an invalid response (HTTP ${response.status}). Check your API URL and backend logs.`
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error || data.detail || "Invalid username or password."
        );
      }

      if (!data.access || !data.refresh) {
        throw new Error("Login response is missing authentication tokens.");
      }

      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);

      alert("Login successful!");

      window.location.href = "/";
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
            <h1 className="kc-title">Welcome Back</h1>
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
                placeholder="Enter username"
                value={formData.username}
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
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
                required
                className="kc-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="kc-btn kc-btn--block mt-2"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="kc-label kc-muted text-center">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="kc-link text-black">
              Register
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}