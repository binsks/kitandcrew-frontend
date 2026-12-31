"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "../CartContext";

export default function SiteHeader() {
  const { cart } = useCart();
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("access_token"));
  }, [pathname]);

  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setIsLoggedIn(false);
    window.location.href = "/";
  }

  const cartCount = cart.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  return (
    <header className="kc-header">
      <div className="kc-container kc-header__inner">
        <Link href="/" className="kc-logo">
          KIT<span className="kc-logo__amp">&amp;</span>CREW
        </Link>

        <nav className="kc-nav" aria-label="Main navigation">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
            Home
          </Link>
          <Link
            href="/products"
            aria-current={pathname === "/products" ? "page" : undefined}
          >
            Products
          </Link>
          <Link
            href="/cart"
            aria-current={pathname === "/cart" ? "page" : undefined}
          >
            Cart ({cartCount})
          </Link>
          <Link
            href="/my-orders"
            aria-current={
              pathname?.startsWith("/my-orders") ? "page" : undefined
            }
          >
            My Orders
          </Link>
          {isLoggedIn ? (
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <Link
                href="/login"
                aria-current={pathname === "/login" ? "page" : undefined}
              >
                Login
              </Link>
              <Link
                href="/register"
                aria-current={pathname === "/register" ? "page" : undefined}
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
