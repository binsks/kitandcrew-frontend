"use client";

import { useEffect, useMemo, useState } from "react";
import { useCart } from "../CartContext";

const PRICE_RANGES = [
  { value: "all", label: "All Prices" },
  { value: "under-1000", label: "Under ₹1,000" },
  { value: "1000-2000", label: "₹1,000 - ₹2,000" },
  { value: "2000-3500", label: "₹2,000 - ₹3,500" },
  { value: "above-3500", label: "Above ₹3,500" },
];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [inStockOnly, setInStockOnly] = useState(false);

  const { addToCart } = useCart();

  useEffect(() => {
    async function fetchData() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;
        const [productsResult, categoriesResult] = await Promise.allSettled([
          fetch(`${apiUrl}/api/products/`),
          fetch(`${apiUrl}/api/categories/`),
        ]);

        if (
          productsResult.status !== "fulfilled" ||
          !productsResult.value.ok
        ) {
          throw new Error("Failed to fetch products");
        }

        const productData = await productsResult.value.json();
        setProducts(
          Array.isArray(productData)
            ? productData
            : productData.results || []
        );

        if (
          categoriesResult.status === "fulfilled" &&
          categoriesResult.value.ok
        ) {
          const categoryData = await categoriesResult.value.json();
          setCategories(
            Array.isArray(categoryData)
              ? categoryData
              : categoryData.results || []
          );
        }
      } catch (err) {
        console.error("API Error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const getCategoryName = useMemo(() => {
    return (categoryValue) => {
      if (
        categoryValue === null ||
        categoryValue === undefined ||
        categoryValue === ""
      ) {
        return "Uncategorized";
      }

      const matched = categories.find(
        (item) =>
          String(item.id) === String(categoryValue) ||
          item.name?.toLowerCase() === String(categoryValue).toLowerCase()
      );

      if (matched) {
        return matched.name;
      }

      return typeof categoryValue === "string" &&
        Number.isNaN(Number(categoryValue))
        ? categoryValue
        : `Category #${categoryValue}`;
    };
  }, [categories]);

  const categoryOptions = useMemo(() => {
    if (categories.length > 0) {
      return categories.map((category) => ({
        value: String(category.id),
        label: category.name,
      }));
    }

    const seen = new Map();
    products.forEach((product) => {
      if (
        product.category !== null &&
        product.category !== undefined &&
        product.category !== ""
      ) {
        const key = String(product.category);
        if (!seen.has(key)) {
          seen.set(key, getCategoryName(product.category));
        }
      }
    });

    return Array.from(seen.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [categories, products, getCategoryName]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const categoryLabel = getCategoryName(product.category);
      const price = Number(product.price) || 0;

      if (query) {
        const matchesName = product.name?.toLowerCase().includes(query);
        const matchesDescription = product.description
          ?.toLowerCase()
          .includes(query);
        const matchesCategory = categoryLabel.toLowerCase().includes(query);

        if (!matchesName && !matchesDescription && !matchesCategory) {
          return false;
        }
      }

      if (selectedCategory !== "all") {
        const matchedCategory = categories.find(
          (item) => String(item.id) === selectedCategory
        );
        const matchesId = String(product.category) === selectedCategory;
        const matchesName =
          matchedCategory &&
          String(product.category).toLowerCase() ===
            matchedCategory.name?.toLowerCase();

        if (!matchesId && !matchesName) {
          return false;
        }
      }

      if (priceRange === "under-1000" && price >= 1000) return false;
      if (priceRange === "1000-2000" && (price < 1000 || price > 2000)) {
        return false;
      }
      if (priceRange === "2000-3500" && (price < 2000 || price > 3500)) {
        return false;
      }
      if (priceRange === "above-3500" && price <= 3500) return false;

      if (
        inStockOnly &&
        product.stock !== undefined &&
        product.stock !== null &&
        Number(product.stock) <= 0
      ) {
        return false;
      }

      return true;
    });

    const sorted = [...filtered];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    } else if (sortBy === "name-asc") {
      sorted.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }

    return sorted;
  }, [
    products,
    categories,
    searchQuery,
    selectedCategory,
    priceRange,
    sortBy,
    inStockOnly,
    getCategoryName,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    priceRange !== "all" ||
    sortBy !== "default" ||
    inStockOnly;

  function clearFilters() {
    setSearchQuery("");
    setSelectedCategory("all");
    setPriceRange("all");
    setSortBy("default");
    setInStockOnly(false);
  }

  if (loading) {
    return (
      <main className="kc-page">
        <div className="kc-container">
          <p className="kc-label kc-muted">Loading products...</p>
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

  return (
    <main className="kc-page">
      <div className="kc-container">
        {/* Heading */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="kc-label kc-muted mb-3">Catalog</p>
            <h1 className="kc-display">Jerseys</h1>
          </div>

          <p className="kc-body-sm kc-muted">
            Find your favourite team&apos;s jersey. Search by club, filter by
            category or price, and sort the grid your way.
          </p>
        </div>

        {/* Search and Filter Controls */}
        <section className="kc-panel mb-12">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Search */}
            <div className="kc-field">
              <label htmlFor="product-search" className="kc-label kc-muted">
                Search
              </label>
              <div className="relative">
                <input
                  id="product-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Club, player, or style..."
                  className="kc-input pr-7"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-0 -translate-y-1/2 text-lg leading-none"
                    style={{ color: "var(--kc-muted)" }}
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter */}
            <div className="kc-field">
              <label htmlFor="category-filter" className="kc-label kc-muted">
                Category
              </label>
              <select
                id="category-filter"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="kc-select"
              >
                <option value="all">All Categories</option>
                {categoryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Filter */}
            <div className="kc-field">
              <label htmlFor="price-filter" className="kc-label kc-muted">
                Price
              </label>
              <select
                id="price-filter"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="kc-select"
              >
                {PRICE_RANGES.map((range) => (
                  <option key={range.value} value={range.value}>
                    {range.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="kc-field">
              <label htmlFor="sort-products" className="kc-label kc-muted">
                Sort
              </label>
              <select
                id="sort-products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="kc-select"
              >
                <option value="default">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          <div
            className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4"
            style={{ borderTop: "1px solid var(--kc-line)" }}
          >
            <div className="flex flex-wrap items-center gap-6">
              <p className="kc-label kc-muted">
                Showing {filteredProducts.length} of {products.length}{" "}
                {products.length === 1 ? "jersey" : "jerseys"}
              </p>

              <label className="kc-label flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  style={{ accentColor: "var(--kc-accent-ink)" }}
                />
                In stock only
              </label>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="kc-label kc-link"
              >
                Clear Filters
              </button>
            )}
          </div>
        </section>

        {/* Grid */}
        {products.length === 0 ? (
          <div className="kc-panel text-center">
            <p className="kc-label kc-muted">No products available.</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="kc-panel space-y-4 py-14 text-center">
            <h2 className="kc-title">No Matches Found</h2>
            <p className="kc-label kc-muted">
              Try adjusting your search term or resetting the filters.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={clearFilters}
                className="kc-btn"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          <div className="kc-grid">
            {filteredProducts.map((product) => (
              <article key={product.id} className="kc-card">
                <div className="kc-card__media flex items-center justify-center">
                  {product.image ? (
                    <img
                      src={`${process.env.NEXT_PUBLIC_API_URL}${product.image}`}
                      alt={product.name}
                    />
                  ) : (
                    <span className="text-4xl" aria-hidden="true">
                      ⚽
                    </span>
                  )}
                </div>

                <div className="kc-card__row">
                  <div className="min-w-0">
                    <p className="kc-label kc-muted">
                      {getCategoryName(product.category)}
                    </p>
                    <h2 className="kc-card__name mt-1 font-semibold">
                      {product.name}
                    </h2>
                  </div>

                  <p className="kc-card__price whitespace-nowrap">
                    ₹{product.price}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addToCart(product);
                    alert("Product added to cart!");
                  }}
                  className="kc-btn kc-btn--block mt-auto"
                >
                  Add to Cart
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
