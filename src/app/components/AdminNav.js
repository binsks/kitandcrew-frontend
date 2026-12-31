"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ADMIN_LINKS = [
  { href: "/admin-dashboard", label: "Overview" },
  { href: "/admin-dashboard/products", label: "Products" },
  { href: "/admin-dashboard/categories", label: "Categories" },
  { href: "/admin-dashboard/orders", label: "Orders" },
  { href: "/admin-dashboard/stock", label: "Stock" },
  { href: "/admin-dashboard/users", label: "Users" },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="kc-admin-nav" aria-label="Admin navigation">
      {ADMIN_LINKS.map((link) => {
        const isActive =
          link.href === "/admin-dashboard"
            ? pathname === link.href
            : pathname?.startsWith(link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
