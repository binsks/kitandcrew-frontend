import Link from "next/link";

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="kc-page">
        <div className="kc-container">
          <div className="kc-split">
            <div className="space-y-6">
              <p className="kc-label kc-muted">Season 2026 / Football Kits</p>

              <h1 className="kc-display">
                Your
                <br />
                Game.
                <br />
                Your
                <br />
                Kit.
              </h1>

              <p className="kc-body-sm">
                Discover your favourite club and national football jerseys.
                Built for match days, street wear, and your crew.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/products" className="kc-btn">
                  Shop Now
                </Link>
                <Link href="/my-orders" className="kc-btn kc-btn--ghost">
                  Track Order
                </Link>
              </div>
            </div>

            <div className="kc-hero-photo">
              <img
                src="/hero.jpg"
                alt="Kit&Crew football jersey collection"
              />
              <span className="kc-script" aria-hidden="true">
                S/S 2026
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="kc-container">
        <hr className="kc-divider" />
      </div>

      {/* Editorial Statement */}
      <section className="kc-section">
        <div className="kc-container">
          <div className="kc-split">
            <div>
              <p className="kc-label kc-muted">01 / Collections</p>
              <h2 className="kc-title mt-3">
                Matchday
                <br />
                Essentials
              </h2>
            </div>

            <div className="space-y-5">
              <p className="kc-body-sm">
                Explore authentic-inspired silhouettes across clubs, retro
                classics, and international drops. Filter by team category,
                price range, and availability.
              </p>
              <Link href="/products" className="kc-label kc-link">
                Browse All Jerseys →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
