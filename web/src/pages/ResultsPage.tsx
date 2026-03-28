import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  fetchMeta,
  fetchProductDetail,
  fetchProducts,
  MetaResponse,
  ProductDetail,
  ProductsResponse,
} from "../api/client";
import SearchBar from "../components/SearchBar";
import DataGrid from "../components/DataGrid";
import InspectorPanel from "../components/InspectorPanel";
import { useProductSearchParams, Vertical } from "../hooks/useProductSearchParams";

const verticalTabs = [
  { key: "tech", label: "Technology" },
  { key: "home-appliances", label: "Home" },
  { key: "pharmaceuticals", label: "Pharma" },
  { key: "supplements", label: "Supplements" },
  { key: "beauty", label: "Beauty" },
  { key: "pet-goods", label: "Pets" },
] as const;

export default function ResultsPage() {
  const { filters, setFilters, defaultSortByVertical } = useProductSearchParams();
  const [meta, setMeta] = useState<MetaResponse | null>(null);
  const [products, setProducts] = useState<ProductsResponse>({
    items: [],
    total: 0,
    page: 1,
    page_size: 24,
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<ProductDetail | null>(null);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    setError(null);
    fetchMeta(filters.vertical)
      .then(setMeta)
      .catch((err: Error) => setError(err.message));
  }, [filters.vertical]);

  useEffect(() => {
    const supportsValueSort =
      filters.vertical === "tech" ||
      filters.vertical === "home-appliances" ||
      filters.vertical === "supplements";
    if (!supportsValueSort && filters.sort === "value_desc") {
      setFilters({ sort: defaultSortByVertical[filters.vertical] });
    }
  }, [defaultSortByVertical, filters.sort, filters.vertical, setFilters]);

  useEffect(() => {
    setLoadingProducts(true);
    setError(null);
    const timer = window.setTimeout(() => {
      fetchProducts(filters)
        .then((response) => {
          setProducts(response);
          if (response.items.length === 0) setSelectedId(null);
        })
        .catch((err: Error) => setError(err.message))
        .finally(() => setLoadingProducts(false));
    }, 220);
    return () => window.clearTimeout(timer);
  }, [filters]);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    setLoadingDetail(true);
    fetchProductDetail(selectedId, filters.vertical)
      .then(setDetail)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoadingDetail(false));
  }, [selectedId, filters.vertical]);

  const selectedRetailers = new Set(
    filters.retailers
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  );

  const toggleRetailer = (slug: string) => {
    const next = new Set(selectedRetailers);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    setFilters({ retailers: Array.from(next).join(",") });
  };

  const totalPages = Math.max(1, Math.ceil(products.total / Math.max(filters.page_size, 1)));
  const canGoNext = filters.page < totalPages;
  const supportsValueSort =
    filters.vertical === "tech" ||
    filters.vertical === "home-appliances" ||
    filters.vertical === "supplements";

  return (
    <div className={`results-shell ${sidebarOpen ? "" : "sidebar-collapsed"}`}>
      {/* ── Sidebar ── */}
      <aside className={`results-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <Link to="/" className="sidebar-logo">
            TALL-E
          </Link>
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? "\u2039" : "\u203A"}
          </button>
        </div>

        <nav className="sidebar-nav">
          <h4 className="sidebar-heading">Category</h4>
          <ul className="filter-list">
            <li>
              <button
                className={`filter-item ${!filters.category ? "is-active" : ""}`}
                onClick={() => setFilters({ category: "" })}
              >
                <span className="filter-dot" />
                All
              </button>
            </li>
            {(meta?.categories ?? []).map((cat) => (
              <li key={cat}>
                <button
                  className={`filter-item ${filters.category === cat ? "is-active" : ""}`}
                  onClick={() => setFilters({ category: cat })}
                >
                  <span className="filter-dot" />
                  {cat}
                </button>
              </li>
            ))}
          </ul>

          {(meta?.brands ?? []).length > 0 && (
            <>
              <h4 className="sidebar-heading">Brand</h4>
              <ul className="filter-list">
                <li>
                  <button
                    className={`filter-item ${!filters.brand ? "is-active" : ""}`}
                    onClick={() => setFilters({ brand: "" })}
                  >
                    <span className="filter-dot" />
                    All
                  </button>
                </li>
                {(meta?.brands ?? []).map((brand) => (
                  <li key={brand}>
                    <button
                      className={`filter-item ${filters.brand === brand ? "is-active" : ""}`}
                      onClick={() => setFilters({ brand })}
                    >
                      <span className="filter-dot" />
                      {brand}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}

          {(meta?.retailers ?? []).length > 0 && (
            <>
              <h4 className="sidebar-heading">Retailer</h4>
              <div className="sidebar-chips">
                {(meta?.retailers ?? []).map((retailer) => (
                  <button
                    key={retailer.slug}
                    className={`chip ${selectedRetailers.has(retailer.slug) ? "chip--active" : ""}`}
                    onClick={() => toggleRetailer(retailer.slug)}
                  >
                    {retailer.name}
                  </button>
                ))}
              </div>
            </>
          )}

          <button
            className={`promo-toggle ${filters.promo_only ? "promo-toggle--active" : ""}`}
            onClick={() => setFilters({ promo_only: !filters.promo_only })}
          >
            <span className="promo-toggle-dot" />
            On sale only
          </button>
        </nav>
      </aside>

      {/* ── Main content ── */}
      <div className="results-main">
        <header className="results-topbar">
          <div className="topbar-search">
            <SearchBar filters={filters} setFilters={setFilters} autoFocus={!!filters.q} />
          </div>

          <div className="topbar-verticals" role="tablist" aria-label="Vertical selector">
            {verticalTabs.map((tab) => {
              const isActive = filters.vertical === tab.key;
              return (
                <button
                  key={tab.key}
                  className={`topbar-vtab ${isActive ? "topbar-vtab--active" : ""}`}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    const nextVertical = tab.key as Vertical;
                    setSelectedId(null);
                    setFilters({
                      vertical: nextVertical,
                      category: "",
                      brand: "",
                      retailers: "",
                      sort: defaultSortByVertical[nextVertical],
                      promo_only: false,
                    });
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </header>

        <div className="results-toolbar">
          <span className="result-count">
            {products.total.toLocaleString()} product{products.total !== 1 ? "s" : ""}
          </span>
          <select
            className="sort-select"
            value={filters.sort}
            onChange={(e) => setFilters({ sort: e.target.value })}
          >
            {supportsValueSort && <option value="value_desc">Best Value</option>}
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="discount_desc">Biggest Discount</option>
            <option value="relevance">Relevance</option>
          </select>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              className="error-banner"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <section className="products-area">
          {loadingProducts ? (
            <div className="loading-grid">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="skeleton-card" />
              ))}
            </div>
          ) : (
            <DataGrid items={products.items} selectedId={selectedId} onSelect={setSelectedId} />
          )}
        </section>

        <footer className="pagination">
          <button
            className="pagination-btn"
            disabled={filters.page <= 1}
            onClick={() => setFilters({ page: filters.page - 1 })}
          >
            &larr; Previous
          </button>
          <div className="pagination-info">
            <span className="pagination-current">{filters.page}</span>
            <span className="pagination-sep">/</span>
            <span className="pagination-total">{totalPages}</span>
          </div>
          <button
            className="pagination-btn"
            disabled={!canGoNext}
            onClick={() => setFilters({ page: filters.page + 1 })}
          >
            Next &rarr;
          </button>
        </footer>
      </div>

      <InspectorPanel product={detail} loading={loadingDetail} onClose={() => setSelectedId(null)} />
    </div>
  );
}
