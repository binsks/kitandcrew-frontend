import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="kc-footer">
      <div className="kc-container">
        <hr className="kc-divider" />
        <div className="kc-footer__top">
          <div>
            <p className="kc-label kc-muted">Say Hello</p>
            <a href="mailto:hello@kitandcrew.com" className="kc-footer__mail">
              hello@kitandcrew.com
            </a>
          </div>

          <div className="kc-footer__col">
            <p className="kc-label kc-muted">Shop</p>
            <Link href="/">Home</Link>
            <Link href="/products">Products</Link>
            <Link href="/cart">Cart</Link>
            <Link href="/my-orders">My Orders</Link>
          </div>

          <div className="kc-footer__col">
            <p className="kc-label kc-muted">Account</p>
            <Link href="/login">Login</Link>
            <Link href="/register">Register</Link>
            <Link href="/admin-dashboard">Admin</Link>
          </div>
        </div>

        <p className="kc-label kc-muted pb-6">
          © 2026 Kit&amp;Crew. All rights reserved.
        </p>

        <div className="kc-footer__wordmark" aria-hidden="true">
          KIT&amp;CREW
        </div>
      </div>
    </footer>
  );
}
