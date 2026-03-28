import { KeyboardEvent } from "react";
import { motion } from "framer-motion";
import { ProductListItem } from "../api/client";

type Props = {
  items: ProductListItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  layout?: "grid" | "bento";
};

const money = new Intl.NumberFormat("en-NZ", { style: "currency", currency: "NZD" });

const cardVariant = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.2, 0.7, 0.2, 1] } },
};

export default function DataGrid({ items, selectedId, onSelect, layout = "grid" }: Props) {
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">&#x1F50D;</span>
        <p>No products match your filters.</p>
      </div>
    );
  }

  const handleCardKeyDown = (event: KeyboardEvent<HTMLElement>, id: string) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onSelect(id);
  };

  return (
    <div className={layout === "bento" ? "bento-card-grid" : "card-grid"}>
      {items.map((item, i) => {
        const offer = item.best_offer;
        const effective = offer?.promo_price_nzd ?? offer?.price_nzd ?? null;
        const hasPromo = !!offer?.promo_price_nzd;
        const isBento = layout === "bento";
        const isFeature = isBento && i === 0;

        return (
          <motion.article
            key={item.id}
            className={`product-card ${selectedId === item.id ? "product-card--selected" : ""} ${isFeature ? "product-card--feature" : ""}`}
            onClick={() => onSelect(item.id)}
            onKeyDown={(event) => handleCardKeyDown(event, item.id)}
            role="button"
            tabIndex={0}
            aria-pressed={selectedId === item.id}
            variants={cardVariant}
            initial="hidden"
            animate="show"
            transition={{ delay: i * 0.04 }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
          >
            <div className="card-media">
              {item.image_url ? (
                <img src={item.image_url} alt={item.canonical_name} loading="lazy" />
              ) : (
                <div className="card-media-empty">
                  <span>{item.vertical.replace("-", " ").toUpperCase()}</span>
                </div>
              )}
              {hasPromo && <span className="card-badge">Sale</span>}
            </div>

            <div className="card-body">
              <span className="card-brand">{item.brand}</span>
              <h3 className="card-title">{item.canonical_name}</h3>
              <span className="card-category">{item.category}</span>
            </div>

            <div className="card-foot">
              <div className="card-pricing">
                <strong className="card-price">
                  {effective ? money.format(effective) : "Price unavailable"}
                </strong>
                {hasPromo && (
                  <span className="card-was-price">
                    {money.format(offer!.price_nzd)}
                  </span>
                )}
              </div>
              <div className="card-meta">
                <span className="card-retailer">{offer?.retailer ?? "No offer"}</span>
                {item.value_score !== null && (
                  <span className="card-score">{item.value_score.toFixed(1)}</span>
                )}
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
