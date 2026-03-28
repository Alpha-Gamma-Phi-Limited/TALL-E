import { Cross2Icon } from "@radix-ui/react-icons";
import { motion, AnimatePresence } from "framer-motion";
import { ProductDetail } from "../api/client";

type Props = {
  product: ProductDetail | null;
  loading: boolean;
  onClose: () => void;
};

const money = new Intl.NumberFormat("en-NZ", { style: "currency", currency: "NZD" });

export default function InspectorPanel({ product, loading, onClose }: Props) {
  const isOpen = !!product || loading;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="inspector-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            className="inspector-drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="inspector-header">
              <button className="inspector-close" onClick={onClose} aria-label="Close">
                <Cross2Icon />
              </button>
            </div>

            {loading ? (
              <div className="inspector-loading">
                <div className="inspector-skeleton" />
                <div className="inspector-skeleton inspector-skeleton--short" />
                <div className="inspector-skeleton inspector-skeleton--medium" />
              </div>
            ) : product ? (
              <div className="inspector-body">
                <div className="inspector-media">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.canonical_name} />
                  ) : (
                    <div className="inspector-media-empty">No Image</div>
                  )}
                </div>

                <div className="inspector-info">
                  <span className="inspector-brand">{product.brand}</span>
                  <h2 className="inspector-title">{product.canonical_name}</h2>
                  <div className="inspector-tags">
                    <span className="inspector-tag">{product.category}</span>
                    {product.value_score !== null && (
                      <span className="inspector-tag inspector-tag--score">
                        Score: {product.value_score.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Offers */}
                <div className="inspector-section">
                  <h3 className="inspector-section-title">Current Offers</h3>
                  <div className="inspector-offers">
                    {(product.offers ?? []).map((offer) => (
                      <div key={offer.retailer_product_id} className="offer-row">
                        <div className="offer-row-left">
                          <span className="offer-row-retailer">{offer.retailer}</span>
                          <span className="offer-row-status">
                            {offer.availability || "Availability unknown"}
                          </span>
                        </div>
                        <div className="offer-row-right">
                          <strong className="offer-row-price">
                            {money.format(offer.promo_price_nzd ?? offer.price_nzd)}
                          </strong>
                          {offer.promo_price_nzd && (
                            <span className="offer-row-was">
                              {money.format(offer.price_nzd)}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Specs */}
                {Object.keys(product.attributes ?? {}).length > 0 && (
                  <div className="inspector-section">
                    <h3 className="inspector-section-title">Specifications</h3>
                    <dl className="inspector-specs">
                      {Object.entries(product.attributes ?? {}).map(([key, value]) => (
                        <div key={key} className="spec-row">
                          <dt>{key}</dt>
                          <dd>{String(value)}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
