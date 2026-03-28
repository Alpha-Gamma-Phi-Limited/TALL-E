import { useNavigate } from "react-router-dom";
import { Vertical } from "../hooks/useProductSearchParams";
import SearchBar from "../components/SearchBar";
import DataGrid from "../components/DataGrid";
import { useEffect, useState } from "react";
import { fetchProducts, ProductListItem } from "../api/client";
import { motion } from "framer-motion";

const verticalTabs = [
  { key: "tech", label: "Technology", icon: "\u2318" },
  { key: "home-appliances", label: "Home", icon: "\u2302" },
  { key: "pharmaceuticals", label: "Pharma", icon: "\u2695" },
  { key: "supplements", label: "Supplements", icon: "\u2661" },
  { key: "beauty", label: "Beauty", icon: "\u2728" },
  { key: "pet-goods", label: "Pets", icon: "\u2767" },
] as const;

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.2, 0.7, 0.2, 1] } },
};

const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.6 } },
};

export default function LandingPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [vertical, setVertical] = useState<Vertical>("tech");
  const [featured, setFeatured] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchProducts({
      vertical,
      page_size: 8,
      sort:
        vertical === "pet-goods" || vertical === "pharmaceuticals" || vertical === "beauty"
          ? "price_asc"
          : "value_desc",
    })
      .then((res) => setFeatured(res.items))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [vertical]);

  const handleType = (newQ: string) => {
    setQ(newQ);
    if (newQ.trim().length > 0) {
      navigate(`/search?vertical=${vertical}&q=${encodeURIComponent(newQ)}`);
    }
  };

  return (
    <div className="landing">
      {/* ── Asymmetric Hero ── */}
      <section className="hero-asymmetric">
        <motion.div
          className="hero-left"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          <motion.span className="hero-badge" variants={fadeUp}>
            NZ Price Intelligence
          </motion.span>

          <motion.h1 variants={fadeUp}>
            Compare prices<br />
            <span className="hero-accent">across every</span><br />
            major retailer.
          </motion.h1>

          <motion.p className="hero-subtitle" variants={fadeUp}>
            Real-time pricing from 22+ New Zealand retailers across 6 product verticals.
            Find the best deals, track discounts, and make smarter purchases.
          </motion.p>

          <motion.div className="hero-search-wrap" variants={fadeUp}>
            <SearchBar
              filters={{ q, vertical } as any}
              setFilters={(patch) => {
                if (patch.q !== undefined) handleType(patch.q);
              }}
              onSearch={(query) => {
                if (query.trim().length > 0) {
                  navigate(`/search?vertical=${vertical}&q=${encodeURIComponent(query)}`);
                }
              }}
            />
          </motion.div>

          <motion.div className="hero-stats" variants={fadeUp}>
            <div className="stat-item">
              <strong>22+</strong>
              <span>Retailers</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <strong>6</strong>
              <span>Verticals</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <strong>Live</strong>
              <span>Pricing</span>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          className="hero-right"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <div className="hero-visual">
            <div className="hero-card-stack">
              {featured.slice(0, 3).map((item, i) => {
                const offer = item.best_offer;
                const price = offer?.promo_price_nzd ?? offer?.price_nzd;
                return (
                  <motion.div
                    key={item.id}
                    className={`hero-float-card hero-float-card--${i}`}
                    initial={{ opacity: 0, y: 30, rotate: i === 0 ? -3 : i === 2 ? 3 : 0 }}
                    animate={{ opacity: 1, y: 0, rotate: i === 0 ? -3 : i === 2 ? 3 : 0 }}
                    transition={{ delay: 0.4 + i * 0.12, duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
                  >
                    <div className="float-card-img">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.canonical_name} loading="lazy" />
                      ) : (
                        <span className="float-card-placeholder">{item.brand}</span>
                      )}
                    </div>
                    <div className="float-card-info">
                      <span className="float-card-brand">{item.brand}</span>
                      <span className="float-card-name">{item.canonical_name}</span>
                      {price && (
                        <span className="float-card-price">
                          ${price.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Vertical Selector ── */}
      <motion.section
        className="vertical-selector"
        variants={fadeIn}
        initial="hidden"
        animate="show"
      >
        <div className="vertical-pills" role="tablist" aria-label="Vertical selector">
          {verticalTabs.map((tab) => {
            const isActive = vertical === tab.key;
            return (
              <button
                key={tab.key}
                className={`v-pill ${isActive ? "v-pill--active" : ""}`}
                role="tab"
                aria-selected={isActive}
                onClick={() => setVertical(tab.key as Vertical)}
              >
                <span className="v-pill-icon">{tab.icon}</span>
                {tab.label}
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* ── Bento Featured Grid ── */}
      <section className="bento-section">
        <div className="bento-header">
          <h2>
            Trending in <span className="bento-vertical-label">{verticalTabs.find((v) => v.key === vertical)?.label}</span>
          </h2>
          <button
            className="browse-all-btn"
            onClick={() => navigate(`/search?vertical=${vertical}`)}
          >
            Browse all &rarr;
          </button>
        </div>

        {loading ? (
          <div className="bento-loading">
            <div className="bento-skeleton-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton-card" />
              ))}
            </div>
          </div>
        ) : (
          <motion.div
            className="bento-grid"
            variants={stagger}
            initial="hidden"
            animate="show"
            key={vertical}
          >
            <DataGrid
              items={featured}
              selectedId={null}
              onSelect={(id) => navigate(`/search?vertical=${vertical}&selected=${id}`)}
              layout="bento"
            />
          </motion.div>
        )}
      </section>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <span className="footer-brand">TALL-E</span>
        <span className="footer-copy">Price intelligence for New Zealand</span>
      </footer>
    </div>
  );
}
