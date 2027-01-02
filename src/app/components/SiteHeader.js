"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "../CartContext";

export default function SiteHeader() {
  const { cart } = useCart();
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [menuOpenPath, setMenuOpenPath] = useState(null);
  const menuOpen = menuOpenPath === pathname;

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("access_token"));
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setMenuOpenPath(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setIsLoggedIn(false);
    setMenuOpenPath(null);
    window.location.href = "/";
  }

  function closeMenu() {
    setMenuOpenPath(null);
  }

  const cartCount = cart.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  const navLinks = (
    <>
      <Link
        href="/"
        aria-current={pathname === "/" ? "page" : undefined}
        onClick={closeMenu}
      >
        Home
      </Link>
      <Link
        href="/products"
        aria-current={pathname === "/products" ? "page" : undefined}
        onClick={closeMenu}
      >
        Products
      </Link>
      <Link
        href="/cart"
        aria-current={pathname === "/cart" ? "page" : undefined}
        onClick={closeMenu}
      >
        Cart ({cartCount})
      </Link>
      <Link
        href="/my-orders"
        aria-current={pathname?.startsWith("/my-orders") ? "page" : undefined}
        onClick={closeMenu}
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
            onClick={closeMenu}
          >
            Login
          </Link>
          <Link
            href="/register"
            aria-current={pathname === "/register" ? "page" : undefined}
            onClick={closeMenu}
          >
            Register
          </Link>
        </>
      )}
    </>
  );

  return (
    <header className="kc-header">
      <div className="kc-container kc-header__inner">
        <Link href="/" className="kc-logo" onClick={closeMenu}>
          KIT<span className="kc-logo__amp">&amp;</span>CREW
        </Link>

        {/* Desktop navigation */}
        <nav className="kc-nav" aria-label="Main navigation">
          {navLinks}
        </nav>

        {/* Mobile cart shortcut + menu toggle */}
        <div className="kc-header__mobile-actions">
          <Link
            href="/cart"
            className="kc-header__cart-mobile"
            aria-current={pathname === "/cart" ? "page" : undefined}
            onClick={closeMenu}
          >
            Cart ({cartCount})
          </Link>

          <button
            type="button"
            className="kc-menu-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() =>
              setMenuOpenPath((current) =>
                current === pathname ? null : pathname
              )
            }
          >
            {menuOpen ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 4L14 14M14 4L4 14"
                  stroke="currentColor"
                  strokeWidth="1.75"
                />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2.5 5H15.5M2.5 9H15.5M2.5 13H15.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          className="kc-nav--mobile"
          aria-label="Mobile navigation"
        >
          {navLinks}
        </nav>
      )}
    </header>
  );
}
